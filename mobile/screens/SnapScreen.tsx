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
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { TRANSLATIONS } from '../utils/translations';
import { getAppLanguage } from '../utils/languageStore';
import { BACKEND_URL } from '../utils/config';

const VIEWFINDER_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrC-taBSMhLviebtU0kKP_r_9Ia7gezOBANOEwfL3nT-LQQXBvcfLzuHxzaqsyUF9S3WO5jVKqdkMB-dwLhLgE8RAp2TCL6tuYX73tOd5GxHMdDyaEr3zzKWMbHITJCKJt_FkW6y3yl0pYOXMEetLLC2InyP-JKCcLT3dJ9WKXShUaWHQbM3I-q7okBsPitnU1CzBokdeLLtKs6U6N30uYaFwCSFNjFXYMRzmll3EDM8IPcPtVfxJ4QOeg';
const CLEANED_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrCl3cdb3gdjdcU0ozokIUpXg2DLpBUMJsp5jz-foRFaN6mAgMjWlzJ7Dh-BJ2ihX-fA3_6HokI1eP0zTlBVs-_3TQxgXtnAVljFXGkNkyi5su1OZplH6bSVjfR01NsOGsqYjkv-KFE_UWBVUwWlsHw3TtBD1RUnZcSFwE4u_qkQB7bIc_Tnab6fF44jbjR8_145t1_-u8Ds3C_SDGL9aQWy0CMkZW4qQoNso6Z9YtDi_32MqN22CS1nOG6Q';

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  primaryContainer: '#2B2D6E',
  onPrimaryContainer: '#FFFFFF',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  successContainer: '#D7F5DD',
  onSuccessContainer: '#0B461C',
  surface: '#FFF8F3',
  surfaceContainer: '#F5ECE5',
  surfaceContainerLow: '#FBF2EA',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerHighest: '#EFE7DF',
  inverseSurface: '#1F1B17',
  inverseOnSurface: '#FBF2EA',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

export default function SnapScreen({ navigation, route }: any) {
  const t = route?.params?.t || TRANSLATIONS.en;
  const isPreview = route?.params?.preview === true;
  const language = route?.params?.language || getAppLanguage() || 'en';

  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [cleanedUri, setCleanedUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isAiListening, setIsAiListening] = useState(true);
  const [aiTipsOn, setAiTipsOn] = useState(true);
  const cameraRef = useRef<any>(null);
  const photoBase64Ref = useRef<string | null>(null);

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

  useEffect(() => {
    let interval: any;
    if (!isPreview && aiTipsOn && permission?.granted && !photo && isAiListening) {
      interval = setInterval(async () => {
        if (cameraRef.current) {
          try {
            const silentPhoto = await cameraRef.current.takePictureAsync({
              quality: 0.05,
              base64: true,
              skipProcessing: true,
            });
            const res = await fetch(`${BACKEND_URL}/api/vision/check-camera`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image_base64: silentPhoto.base64, language }),
            });
            const data = await res.json();
            if (data.advice && data.advice !== aiAdvice) {
              setAiAdvice(data.advice);
              const langMap: any = { ta: 'ta-IN', hi: 'hi-IN', te: 'te-IN', ml: 'ml-IN', bn: 'bn-IN', mr: 'mr-IN', en: 'en-US' };
              Speech.speak(data.advice, { language: langMap[language] || 'en-US', rate: 0.9 });
            }
          } catch (err) {
            console.log('Silent AI check failed', err);
          }
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [permission, photo, isAiListening, aiTipsOn, isPreview]);

  const takePicture = async () => {
    setIsAiListening(false);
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
      setCleanedUri(null);
      // Auto-clean
      processPhoto(newPhoto.base64);
    }
  };

  const processPhoto = async (base64Data?: string) => {
    const data = base64Data || photoBase64Ref.current;
    if (!data) {
      Alert.alert('Error', 'No photo in memory. Please take the photo again.');
      return;
    }
    try {
      setIsProcessing(true);
      const response = await fetch(`${BACKEND_URL}/api/images/clean`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: data }),
      });
      const result = await response.json();
      if (response.ok) {
        setCleanedUri(`data:image/png;base64,${result.cleaned_image}`);
      } else {
        Alert.alert('Error', result.detail || 'Could not clean the image.');
      }
    } catch (error: any) {
      Alert.alert('Network Error', 'Make sure your backend is running.');
    } finally {
      setIsProcessing(false);
    }
  };

  const pickFromGallery = async () => {
    try {
      // The browser does not need a photo permission request.
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Gallery', 'Please allow access to your photos to pick an image.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        base64: true,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      if (!asset.base64) {
        Alert.alert('Error', 'Could not read the photo. Please try again.');
        return;
      }

      setIsAiListening(false);
      Speech.stop();
      photoBase64Ref.current = asset.base64;
      setPhoto(asset.uri);
      setCleanedUri(null);
      processPhoto(asset.base64);
    } catch (err) {
      console.log('Gallery pick failed', err);
      Alert.alert('Gallery', 'Could not open your photos. Please try again.');
    }
  };

  const retakePhoto = () => {
    photoBase64Ref.current = null;
    setPhoto(null);
    setCleanedUri(null);
    setIsProcessing(false);
    setIsAiListening(true);
    setAiAdvice('');
  };

  const usePhoto = () => {
    if (cleanedUri) {
      navigation.navigate('Speak', { photoUri: cleanedUri, language, t });
    }
  };

  const goBack = () => {
    if (navigation?.canGoBack?.()) navigation.goBack();
    else navigation?.navigate('Home');
  };

  if (isPreview) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>{t.snapTitle || 'Take Product Photo'}</Text>
        <Text style={styles.message}>Camera is disabled in this preview.</Text>
      </SafeAreaView>
    );
  }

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

  const showResult = !!photo;

  return (
    <SafeAreaView style={styles.container}>
      {/* Task flow header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={goBack} activeOpacity={0.7}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.stepLabel}>Step 1 of 5</Text>
            <Text style={styles.headerTitle}>Take Product Photo</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.progressRow}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.progressSeg, i === 0 ? styles.progressSegActive : styles.progressSegInactive]} />
          ))}
        </View>
      </View>

      {!showResult ? (
        /* Camera view */
        <View style={styles.cameraState}>
          <View style={styles.viewfinder}>
            {isPreview ? null : (
              <CameraView style={styles.camera} ref={cameraRef} facing="back">
                <View style={styles.overlay}>
                  <View style={styles.hintBar}>
                    <Text style={styles.hintText}>Place your craft in the center with good light</Text>
                  </View>
                  {aiAdvice ? (
                    <View style={styles.aiBubble}>
                      <Text style={styles.aiText}>🤖 {aiAdvice}</Text>
                    </View>
                  ) : null}
                </View>
              </CameraView>
            )}
          </View>

          <View style={styles.cameraFooter}>
            <TouchableOpacity style={styles.galleryButton} activeOpacity={0.85} onPress={pickFromGallery}>
              <MaterialIcons name="photo-library" size={20} color={COLORS.onSurface} />
              <Text style={styles.galleryText}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.captureButton}
              onPress={takePicture}
              activeOpacity={0.85}
              accessibilityLabel="Capture photo"
            >
              <MaterialIcons name="photo-camera" size={32} color={COLORS.onPrimary} />
            </TouchableOpacity>

            <View style={styles.spacer} />

            <TouchableOpacity style={styles.tipsToggle} onPress={toggleAiTips} activeOpacity={0.85}>
              <Text style={styles.tipsToggleText}>{aiTipsOn ? '🤖 AI tips: ON' : '🤖 AI tips: OFF'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* Result view */
        <View style={styles.resultState}>
          <View style={styles.statusBanner}>
            <MaterialIcons name="auto-fix-high" size={20} color={COLORS.onSuccessContainer} />
            <Text style={styles.statusText}>Background removed cleanly!</Text>
          </View>

          <View style={styles.resultCards}>
            {/* Cleaned photo */}
            <View style={styles.cleanedCard}>
              <View style={styles.cleanedHeader}>
                <Text style={styles.cleanedLabel}>Cleaned Photo (Ready)</Text>
                <MaterialIcons name="check-circle" size={20} color={COLORS.primary} />
              </View>
              {isProcessing ? (
                <View style={styles.processingBox}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
              ) : (
                <Image
                  source={{ uri: cleanedUri || CLEANED_IMAGE }}
                  style={styles.cleanedImage}
                  resizeMode="contain"
                />
              )}
            </View>

            {/* Original thumbnail */}
            <View style={styles.originalCard}>
              <Image source={{ uri: photo || VIEWFINDER_IMAGE }} style={styles.originalThumb} />
              <View style={styles.originalText}>
                <Text style={styles.originalLabel}>Original Camera Photo</Text>
                <Text style={styles.originalSub}>Workbench background removed</Text>
              </View>
            </View>
          </View>

          <View style={styles.resultFooter}>
            <TouchableOpacity
              style={[styles.useButton, (!cleanedUri || isProcessing) && styles.useButtonDisabled]}
              onPress={usePhoto}
              disabled={!cleanedUri || isProcessing}
              activeOpacity={0.85}
            >
              <MaterialIcons name="check-circle" size={24} color={COLORS.onPrimary} />
              <Text style={styles.useButtonText}>Use This Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.retakeButton} onPress={retakePhoto} activeOpacity={0.85}>
              <MaterialIcons name="refresh" size={24} color={COLORS.primary} />
              <Text style={styles.retakeButtonText}>Retake</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface, paddingHorizontal: 16, justifyContent: 'space-between' },
  message: { textAlign: 'center', padding: 20, fontSize: 18, color: COLORS.onSurface },
  button: { backgroundColor: COLORS.primary, padding: 16, borderRadius: 12, marginHorizontal: 24, alignItems: 'center' },
  buttonText: { color: COLORS.onPrimary, fontSize: 18, fontWeight: 'bold' },
  header: { paddingTop: 8, gap: 8 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 1, borderColor: COLORS.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { alignItems: 'center', gap: 2 },
  stepLabel: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.onSurface },
  headerSpacer: { width: 48 },
  progressRow: { flexDirection: 'row', gap: 4 },
  progressSeg: { flex: 1, height: 6, borderRadius: 3 },
  progressSegActive: { backgroundColor: COLORS.primary },
  progressSegInactive: { backgroundColor: COLORS.surfaceContainerHighest },
  cameraState: { flex: 1, justifyContent: 'space-between', gap: 16, paddingBottom: 8 },
  viewfinder: { flex: 1, minHeight: 380, borderRadius: 16, overflow: 'hidden', borderWidth: 2, borderColor: COLORS.primary, backgroundColor: COLORS.inverseSurface, position: 'relative' },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'space-between' },
  hintBar: { margin: 16, backgroundColor: 'rgba(46,50,50,0.9)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, alignSelf: 'center' },
  hintText: { color: COLORS.inverseOnSurface, fontSize: 16, textAlign: 'center' },
  aiBubble: { position: 'absolute', bottom: 16, alignSelf: 'center', backgroundColor: 'rgba(46,125,50,0.9)', padding: 16, borderRadius: 20, maxWidth: '80%' },
  aiText: { color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  cameraFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 8 },
  galleryButton: { minHeight: 56, paddingHorizontal: 16, borderRadius: 12, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.outlineVariant, flexDirection: 'row', alignItems: 'center', gap: 4 },
  galleryText: { fontSize: 14, fontWeight: '700', color: COLORS.onSurface },
  captureButton: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary, borderWidth: 4, borderColor: COLORS.secondaryContainer, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: 96 },
  tipsToggle: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.1)' },
  tipsToggleText: { fontSize: 12, fontWeight: '600', color: COLORS.onSurface },
  resultState: { flex: 1, justifyContent: 'space-between', gap: 16, paddingBottom: 8 },
  statusBanner: { backgroundColor: COLORS.successContainer, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusText: { fontSize: 14, fontWeight: '700', color: COLORS.onSuccessContainer },
  resultCards: { gap: 16 },
  cleanedCard: { backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, borderRadius: 16, padding: 8, gap: 4 },
  cleanedHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  cleanedLabel: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  cleanedImage: { width: '100%', height: 224, borderRadius: 8, backgroundColor: COLORS.surfaceContainerLowest },
  processingBox: { height: 224, alignItems: 'center', justifyContent: 'center' },
  originalCard: { backgroundColor: COLORS.surfaceContainerLow, borderWidth: 1, borderColor: COLORS.outlineVariant, borderRadius: 12, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  originalThumb: { width: 80, height: 64, borderRadius: 8, backgroundColor: COLORS.surfaceContainer },
  originalText: { flex: 1, gap: 2 },
  originalLabel: { fontSize: 14, fontWeight: '700', color: COLORS.onSurface },
  originalSub: { fontSize: 16, color: COLORS.onSurfaceVariant },
  resultFooter: { gap: 8, paddingBottom: 8 },
  useButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: COLORS.primary, borderWidth: 2, borderColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  useButtonDisabled: { opacity: 0.5 },
  useButtonText: { fontSize: 18, fontWeight: '700', color: COLORS.onPrimary },
  retakeButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  retakeButtonText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
});