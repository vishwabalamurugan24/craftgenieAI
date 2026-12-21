import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { TRANSLATIONS } from '../utils/translations';
import { BACKEND_URL } from '../utils/config';

export default function SnapScreen({ navigation, route }: any) {
  const t = route.params?.t || TRANSLATIONS.en;
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isAiListening, setIsAiListening] = useState(true);
  // Camera tips can be switched off. They cost one AI call every 5 seconds.
  const [aiTipsOn, setAiTipsOn] = useState(true);
  const cameraRef = useRef<any>(null);
  // React Native has no window object. Keep the base64 image in a ref.
  const photoBase64Ref = useRef<string | null>(null);

  const language = route.params?.language || 'en';

  useEffect(() => {
    AsyncStorage.getItem('craftgenie:aiTips').then((value) => {
      if (value !== null) setAiTipsOn(value === 'on');
    });
  }, []);

  const toggleAiTips = () => {
    const next = !aiTipsOn;
    setAiTipsOn(next);
    AsyncStorage.setItem('craftgenie:aiTips', next ? 'on' : 'off');
    if (!next) {
      Speech.stop();
      setAiAdvice('');
    }
  };

  // The AI Vision Loop (checks the camera every 5 seconds)
  useEffect(() => {
    let interval: any;
    if (aiTipsOn && permission?.granted && !photo && isAiListening) {
      interval = setInterval(async () => {
        if (cameraRef.current) {
          try {
            // 1. Take a silent, low-res photo
            const silentPhoto = await cameraRef.current.takePictureAsync({
              quality: 0.05,
              base64: true,
              skipProcessing: true,
            });

            // 2. Send to AI
            const res = await fetch(`${BACKEND_URL}/api/vision/check-camera`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                image_base64: silentPhoto.base64,
                language: language,
              }),
            });
            const data = await res.json();

            // 3. If the AI gives advice, speak it
            if (data.advice && data.advice !== aiAdvice) {
              setAiAdvice(data.advice);

              const langMap: any = { ta: 'ta-IN', hi: 'hi-IN', te: 'te-IN', ml: 'ml-IN', bn: 'bn-IN', en: 'en-US' };
              Speech.speak(data.advice, {
                language: langMap[language] || 'en-US',
                rate: 0.9,
              });
            }
          } catch (err) {
            console.log('Silent AI check failed', err);
          }
        }
      }, 5000);
    }

    return () => clearInterval(interval);
  }, [permission, photo, isAiListening, aiTipsOn]);

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need camera permission</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    setIsAiListening(false); // Stop the AI from talking while we take the real photo
    Speech.stop();

    if (cameraRef.current) {
      const newPhoto = await cameraRef.current.takePictureAsync({ quality: 0.5, base64: true });
      if (!newPhoto?.base64) {
        Alert.alert('Error', 'Could not read the photo. Please try again.');
        setIsAiListening(true);
        return;
      }
      photoBase64Ref.current = newPhoto.base64;
      setPhoto(newPhoto.uri);
    }
  };

  const processPhoto = async () => {
    const base64Data = photoBase64Ref.current;
    if (!base64Data) {
      Alert.alert('Error', 'No photo in memory. Please take the photo again.');
      return;
    }

    try {
      setIsProcessing(true);

      const response = await fetch(`${BACKEND_URL}/api/images/clean`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: base64Data }),
      });

      const data = await response.json();

      if (response.ok) {
        const cleanedUri = `data:image/png;base64,${data.cleaned_image}`;
        navigation.navigate('Speak', { photoUri: cleanedUri, language, t });
      } else {
        Alert.alert('Error', data.detail || 'Could not clean the image.');
        setIsProcessing(false);
      }
    } catch (error: any) {
      Alert.alert('Network Error', 'Make sure your backend is running.');
      setIsProcessing(false);
    }
  };

  const retakePhoto = () => {
    photoBase64Ref.current = null;
    setPhoto(null);
    setIsAiListening(true);
    setAiAdvice('');
  };

  if (photo) {
    return (
      <SafeAreaView style={styles.container}>
        <Image source={{ uri: photo }} style={styles.preview} />

        {isProcessing ? (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#8B4513" />
            <Text style={styles.loadingText}>{t.cleaning}</Text>
          </View>
        ) : (
          <View style={styles.bottomBar}>
            <TouchableOpacity style={styles.retakeButton} onPress={retakePhoto}>
              <Text style={styles.buttonText}>{t.retake}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={processPhoto}>
              <Text style={styles.buttonText}>{t.cleanPhoto}</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} facing="back">
        <View style={styles.overlay}>
          <View style={styles.header}>
            <Text style={styles.headerText}>{t.snapTitle}</Text>
            <TouchableOpacity style={styles.tipsToggle} onPress={toggleAiTips}>
              <Text style={styles.tipsToggleText}>
                {aiTipsOn ? '🤖 AI tips: ON' : '🤖 AI tips: OFF'}
              </Text>
            </TouchableOpacity>
          </View>

          {aiAdvice ? (
            <View style={styles.aiBubble}>
              <Text style={styles.aiText}>🤖 {aiAdvice}</Text>
            </View>
          ) : null}

          <View style={styles.footer}>
            <TouchableOpacity style={styles.snapButton} onPress={takePicture}>
              <View style={styles.snapButtonInner} />
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  aiBubble: {
    position: 'absolute',
    bottom: 180,
    alignSelf: 'center',
    backgroundColor: 'rgba(46, 125, 50, 0.9)',
    padding: 16,
    borderRadius: 20,
    maxWidth: '80%',
  },
  aiText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center' },
  camera: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'transparent', justifyContent: 'space-between' },
  header: { marginTop: 60, backgroundColor: 'rgba(0,0,0,0.5)', padding: 16, alignItems: 'center' },
  headerText: { color: '#fff', fontSize: 20, fontWeight: '600' },
  tipsToggle: { marginTop: 10, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)' },
  tipsToggleText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  footer: { height: 150, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', paddingBottom: 30 },
  snapButton: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255, 255, 255, 0.3)', justifyContent: 'center', alignItems: 'center' },
  snapButtonInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff' },
  preview: { flex: 1, resizeMode: 'contain' },
  bottomBar: { flexDirection: 'row', justifyContent: 'space-around', padding: 24, backgroundColor: '#000' },
  retakeButton: { backgroundColor: '#555', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 12 },
  confirmButton: { backgroundColor: '#8B4513', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 12 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  button: { backgroundColor: '#8B4513', padding: 16, borderRadius: 12, marginHorizontal: 24, alignItems: 'center' },
  loadingOverlay: { position: 'absolute', bottom: 0, width: '100%', padding: 40, backgroundColor: '#fdf8f0', alignItems: 'center', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#8B4513', fontWeight: 'bold' },
  message: { textAlign: 'center', paddingBottom: 20, fontSize: 18, color: '#fff' },
});
