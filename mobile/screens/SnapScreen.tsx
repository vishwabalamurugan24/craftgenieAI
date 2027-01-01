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
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useStrings } from '../utils/i18n';
import { getAppLanguage } from '../utils/languageStore';
import { BACKEND_URL } from '../utils/config';
import { stopMinionSpeech } from '../utils/minionSpeech';
import { compressDataUrl, compressPhotoBase64 } from '../utils/imageCompress';
import { NetError, fetchWithTimeout, isTimeout, netErrorMessage } from '../utils/net';

const VIEWFINDER_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrC-taBSMhLviebtU0kKP_r_9Ia7gezOBANOEwfL3nT-LQQXBvcfLzuHxzaqsyUF9S3WO5jVKqdkMB-dwLhLgE8RAp2TCL6tuYX73tOd5GxHMdDyaEr3zzKWMbHITJCKJt_FkW6y3yl0pYOXMEetLLC2InyP-JKCcLT3dJ9WKXShUaWHQbM3I-q7okBsPitnU1CzBokdeLLtKs6U6N30uYaFwCSFNjFXYMRzmll3EDM8IPcPtVfxJ4QOeg';
const CLEANED_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrCl3cdb3gdjdcU0ozokIUpXg2DLpBUMJsp5jz-foRFaN6mAgMjWlzJ7Dh-BJ2ihX-fA3_6HokI1eP0zTlBVs-_3TQxgXtnAVljFXGkNkyi5su1OZplH6bSVjfR01NsOGsqYjkv-KFE_UWBVUwWlsHw3TtBD1RUnZcSFwE4u_qkQB7bIc_Tnab6fF44jbjR8_145t1_-u8Ds3C_SDGL9aQWy0CMkZW4qQoNso6Z9YtDi_32MqN22CS1nOG6Q';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  primaryContainer: '#0D6E6E',
  onPrimaryContainer: '#FFFFFF',
  secondaryContainer: '#FD9839',
  onSecondaryContainer: '#693600',
  successContainer: '#D3F3DF',
  onSuccessContainer: '#0B3B21',
  surface: '#F7FAF9',
  surfaceContainer: '#EBEEEE',
  surfaceContainerLow: '#F1F4F3',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerHighest: '#E6E9E8',
  inverseSurface: '#181C1C',
  inverseOnSurface: '#F1F4F3',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
};

type BackgroundMode = 'studio' | 'transparent' | 'ai';

// AI Background is the default. If it fails, the screen quietly falls back to studio.
const DEFAULT_BACKGROUND: BackgroundMode = 'ai';

export default function SnapScreen({ navigation, route }: any) {
  const isPreview = route?.params?.preview === true;
  const language = getAppLanguage() || 'en';
  const t = useStrings();

  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [studioUri, setStudioUri] = useState<string | null>(null);
  const [transparentUri, setTransparentUri] = useState<string | null>(null);
  const [aiUri, setAiUri] = useState<string | null>(null);
  const [activeBackground, setActiveBackground] = useState<BackgroundMode>('studio');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cleanError, setCleanError] = useState<string | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isAiListening, setIsAiListening] = useState(true);
  const [aiTipsOn, setAiTipsOn] = useState(true);
  const cameraRef = useRef<any>(null);
  const photoBase64Ref = useRef<string | null>(null);
  const isCapturingRef = useRef(false);
  const cleanedUri =
    activeBackground === 'transparent' ? transparentUri : activeBackground === 'ai' ? aiUri : studioUri;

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
      stopMinionSpeech();
      setAiAdvice('');
    }
  };

  useEffect(() => {
    let interval: any;
    if (!isPreview && aiTipsOn && permission?.granted && !photo && isAiListening && !isCapturingRef.current) {
      interval = setInterval(async () => {
        if (isCapturingRef.current || !cameraRef.current) return;
        try {
          const silentPhoto = await cameraRef.current.takePictureAsync({
            quality: 0.05,
            base64: true,
            skipProcessing: true,
          });
          if (isCapturingRef.current) return;
          const res = await fetchWithTimeout(
            `${BACKEND_URL}/api/vision/check-camera`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image_base64: silentPhoto.base64, language }),
            },
            10000,
          );
          const data = await res.json();
          if (!isCapturingRef.current && data.advice && data.advice !== aiAdvice) {
            setAiAdvice(data.advice);
          }
        } catch (err) {
          console.log('Silent AI check failed', err);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [permission, photo, isAiListening, aiTipsOn, isPreview]);

  const takePicture = async () => {
    isCapturingRef.current = true;
    setIsAiListening(false);
    stopMinionSpeech();
    try {
      if (cameraRef.current) {
        const newPhoto = await cameraRef.current.takePictureAsync({ quality: 0.9, base64: true });
        if (!newPhoto?.uri && !newPhoto?.base64) {
          Alert.alert(t.alertError, t.errPhotoRead);
          setIsAiListening(true);
          return;
        }
        setPhoto(newPhoto.uri);
        setStudioUri(null);
        setTransparentUri(null);
        setAiUri(null);
        setActiveBackground('studio');
        // Shrink the photo before upload so weak networks can send it.
        const uploadBase64 = await compressPhotoBase64(newPhoto.uri, newPhoto.base64 || '');
        if (!uploadBase64) {
          Alert.alert(t.alertError, t.errPhotoRead);
          setIsAiListening(true);
          return;
        }
        photoBase64Ref.current = uploadBase64;
        // Auto-clean with the default background.
        processPhoto(uploadBase64, DEFAULT_BACKGROUND, true);
      }
    } catch (err) {
      console.log('Capture failed', err);
      Alert.alert(t.alertError, t.errPhotoRead);
      setIsAiListening(true);
    }
  };

  const fetchCleanedUri = async (data: string, mode: BackgroundMode) => {
    const runOnce = async () => {
      const res = await fetchWithTimeout(
        `${BACKEND_URL}/api/images/clean`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image_base64: data, background: mode }),
        },
        mode === 'ai' ? 80000 : 65000,
      );
      const result = await res.json();
      if (!res.ok || !result?.cleaned_image) throw new Error(result?.detail || t.errCleanImage);
      const rawDataUrl = `data:image/png;base64,${result.cleaned_image}`;
      // Shrink the cleaned photo before the next screens upload it.
      return compressDataUrl(rawDataUrl);
    };
    try {
      return await runOnce();
    } catch (err: any) {
      if (mode === 'ai' || !isTimeout(err)) throw err;
      return await runOnce(); // retry once on timeout
    }
  };

  const errorMessage = (error: any) =>
    error instanceof NetError ? netErrorMessage(t, error) : error?.message || t.netErrBackend;

  const processPhoto = async (base64Data?: string, mode: BackgroundMode = 'studio', initial = false) => {
    const data = base64Data || photoBase64Ref.current;
    if (!data) {
      Alert.alert(t.alertError, t.errNoPhoto);
      return;
    }
    setCleanError(null);
    try {
      setIsProcessing(true);
      const uri = await fetchCleanedUri(data, mode);
      if (mode === 'studio') setStudioUri(uri);
      else if (mode === 'transparent') setTransparentUri(uri);
      else setAiUri(uri);
      setActiveBackground(mode);
    } catch (error: any) {
      const message = errorMessage(error);
      if (initial && mode === DEFAULT_BACKGROUND && mode === 'ai') {
        // Default AI failed: quietly use the studio background.
        try {
          setIsProcessing(true);
          const uri = await fetchCleanedUri(data, 'studio');
          setStudioUri(uri);
          setActiveBackground('studio');
        } catch (fallbackError: any) {
          const fallbackMessage = errorMessage(fallbackError);
          setStudioUri(null);
          setCleanError(fallbackMessage);
          Alert.alert(t.netErrTitle, fallbackMessage);
        }
      } else if (initial) {
        setStudioUri(null);
        setCleanError(message);
        Alert.alert(t.netErrTitle, message);
      } else {
        Alert.alert(t.netErrTitle, message);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const selectBackground = (mode: BackgroundMode) => {
    if (isProcessing || activeBackground === mode || !cleanedUri) return;
    const cached = mode === 'studio' ? studioUri : mode === 'transparent' ? transparentUri : aiUri;
    if (cached) {
      setActiveBackground(mode);
      return;
    }
    processPhoto(undefined, mode);
  };

  const pickFromGallery = async () => {
    isCapturingRef.current = true;
    try {
      // The browser does not need a photo permission request.
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(t.alertGallery, t.galleryPermission);
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.9,
        base64: true,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      if (!asset.base64 && !asset.uri) {
        Alert.alert(t.alertError, t.errPhotoRead);
        return;
      }

      setIsAiListening(false);
      stopMinionSpeech();
      const uploadBase64 = await compressPhotoBase64(asset.uri, asset.base64 || '');
      if (!uploadBase64) {
        Alert.alert(t.alertError, t.errPhotoRead);
        return;
      }
      photoBase64Ref.current = uploadBase64;
      setPhoto(asset.uri);
      setStudioUri(null);
      setTransparentUri(null);
      setAiUri(null);
      setActiveBackground('studio');
      processPhoto(uploadBase64, DEFAULT_BACKGROUND, true);
    } catch (err) {
      console.log('Gallery pick failed', err);
      Alert.alert(t.alertGallery, t.galleryErr);
    }
  };

  const retakePhoto = () => {
    isCapturingRef.current = false;
    photoBase64Ref.current = null;
    setPhoto(null);
    setStudioUri(null);
    setTransparentUri(null);
    setAiUri(null);
    setActiveBackground('studio');
    setCleanError(null);
    setIsProcessing(false);
    setIsAiListening(true);
    setAiAdvice('');
  };

  const usePhoto = () => {
    if (cleanedUri) {
      navigation.navigate('Speak', { photoUri: cleanedUri });
    }
  };

  const goBack = () => {
    if (navigation?.canGoBack?.()) navigation.goBack();
    else navigation?.navigate('Home');
  };

  if (isPreview) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>{t.snapHeader}</Text>
        <Text style={styles.message}>{t.snapPreviewOff}</Text>
      </SafeAreaView>
    );
  }

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>{t.permissionNeed}</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>{t.grantPermission}</Text>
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
            <Text style={styles.stepLabel}>{t.step1of5}</Text>
            <Text style={styles.headerTitle}>{t.snapHeader}</Text>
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
                    <Text style={styles.hintText}>{t.snapHint}</Text>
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
              <Text style={styles.galleryText}>{t.gallery}</Text>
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
              <Text style={styles.tipsToggleText}>{aiTipsOn ? t.aiTipsOn : t.aiTipsOff}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* Result view */
        <View style={styles.resultState}>
          <View style={styles.statusBanner}>
            <MaterialIcons name="auto-fix-high" size={20} color={COLORS.onSuccessContainer} />
            <Text style={styles.statusText}>{t.cleanDone}</Text>
          </View>

          <View style={styles.resultCards}>
            {/* Cleaned photo */}
            <View style={styles.cleanedCard}>
              <View style={styles.cleanedHeader}>
                <Text style={styles.cleanedLabel}>{t.cleanedPhotoReady}</Text>
                <MaterialIcons name="check-circle" size={20} color={COLORS.primary} />
              </View>
              {isProcessing ? (
                <View style={styles.processingBox}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text style={styles.originalSub}>{t.cleaning}</Text>
                </View>
              ) : cleanError ? (
                <View style={styles.processingBox}>
                  <MaterialIcons name="error-outline" size={40} color="#BA1A1A" />
                  <Text style={styles.originalSub}>{cleanError}</Text>
                  <TouchableOpacity
                    style={styles.retakeButton}
                    onPress={() => processPhoto(undefined, DEFAULT_BACKGROUND, true)}
                    activeOpacity={0.85}
                  >
                    <MaterialIcons name="refresh" size={24} color={COLORS.primary} />
                    <Text style={styles.retakeButtonText}>{t.reviewTryAgain}</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Image
                  source={{ uri: cleanedUri || CLEANED_IMAGE }}
                  style={[styles.cleanedImage, activeBackground === 'transparent' && styles.cleanedImageTransparent]}
                  resizeMode="contain"
                />
              )}
              {(studioUri || transparentUri || aiUri) && !isProcessing && !cleanError && (
                <View style={styles.bgOptionsRow}>
                  {([
                    { mode: 'studio' as BackgroundMode, label: t.bgStudio },
                    { mode: 'ai' as BackgroundMode, label: t.bgAi },
                    { mode: 'transparent' as BackgroundMode, label: t.transparentToggle },
                  ]).map((opt) => {
                    const active = activeBackground === opt.mode;
                    return (
                      <TouchableOpacity
                        key={opt.mode}
                        style={[styles.bgOption, active && styles.bgOptionActive]}
                        onPress={() => selectBackground(opt.mode)}
                        activeOpacity={0.85}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                      >
                        <Text style={[styles.bgOptionText, active && styles.bgOptionTextOn]}>{opt.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Original thumbnail */}
            <View style={styles.originalCard}>
              <Image source={{ uri: photo || VIEWFINDER_IMAGE }} style={styles.originalThumb} />
              <View style={styles.originalText}>
                <Text style={styles.originalLabel}>{t.originalPhoto}</Text>
                <Text style={styles.originalSub}>{t.originalPhotoSub}</Text>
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
              <Text style={styles.useButtonText}>{t.usePhoto}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.retakeButton} onPress={retakePhoto} activeOpacity={0.85}>
              <MaterialIcons name="refresh" size={24} color={COLORS.primary} />
              <Text style={styles.retakeButtonText}>{t.retake}</Text>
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
  hintBar: { margin: 16, backgroundColor: 'rgba(0,84,84,0.9)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, alignSelf: 'center' },
  hintText: { color: COLORS.inverseOnSurface, fontSize: 16, textAlign: 'center' },
  aiBubble: { position: 'absolute', bottom: 16, alignSelf: 'center', backgroundColor: 'rgba(0,84,84,0.9)', padding: 16, borderRadius: 20, maxWidth: '80%' },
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
  cleanedImageTransparent: { backgroundColor: COLORS.surfaceContainerHighest },
  bgOptionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  bgOption: { minHeight: 38, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.primary, backgroundColor: COLORS.surfaceContainerLowest, justifyContent: 'center' },
  bgOptionActive: { backgroundColor: COLORS.primary },
  bgOptionText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  bgOptionTextOn: { color: COLORS.onPrimary },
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