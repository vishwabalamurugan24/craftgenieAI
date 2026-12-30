import Assistant from '../components/Assistant';
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';
import { useAudioRecorder, AudioModule, setAudioModeAsync } from 'expo-audio';
import { useStrings } from '../utils/i18n';
import { getAppLanguage } from '../utils/languageStore';

export default function SpeakScreen({ navigation, route }: any) {
  const lang = getAppLanguage() || 'en';
  const t = useStrings();
  const isPreview = route.params?.preview === true;
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecorded, setHasRecorded] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  
  const { photoUri } = route.params || {};
  const language = lang;
  
  // Record m4a (AAC) on the phone and webm on web. Whisper accepts both.
  const audioRecorder = useAudioRecorder({
    extension: '.m4a',
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 128000,
    android: { outputFormat: 'mpeg4', audioEncoder: 'aac' },
    ios: {
      outputFormat: 'aac ',
      audioQuality: 96,
      linearPCMBitDepth: 16,
      linearPCMIsBigEndian: false,
      linearPCMIsFloat: false,
    },
    web: { mimeType: 'audio/webm', bitsPerSecond: 128000 },
  });

  const startRecording = async () => {
    try {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        alert(t.micPermission);
        return;
      }

      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      alert(t.micStartError);
    }
  };

  const stopRecording = async () => {
    try {
      setIsRecording(false);
      await audioRecorder.stop();
      
      if (audioRecorder.uri) {
        setRecordedUri(audioRecorder.uri);
      }
      setHasRecorded(true);
      
      await setAudioModeAsync({ allowsRecording: false });
    } catch (err) {
      console.error('Failed to stop recording', err);
    }
  };

  const handleNext = () => {
    if (!recordedUri) return;
    // IMPORTANT: We pass 't' forward so the next screen knows the language
    navigation.navigate('Price', { photoUri, audioUri: recordedUri });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* Translated text here */}
        <Text style={styles.headerTitle}>{t.speakTitle}</Text>
        <Text style={styles.headerSubtitle}>{t.speakSubtitle}</Text>
      </View>
      <Assistant text={t.assistantSpeak} language={language || 'en'} />

      {photoUri && <Image source={{ uri: photoUri }} style={styles.thumbnail} />}

      <View style={styles.recordSection}>
        <TouchableOpacity
          style={[styles.recordButton, isRecording && styles.recordButtonActive]}
          onPress={isRecording ? stopRecording : startRecording}
          disabled={isPreview}
        >
          <View style={isRecording ? styles.stopIcon : styles.micIcon} />
        </TouchableOpacity>
        
        <Text style={styles.statusText}>
          {isPreview
            ? t.speakPreviewOff
            : isRecording
              ? t.listening
              : hasRecorded
                ? t.recorded
                : t.tapToSpeak}
        </Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.cta, !hasRecorded && styles.ctaDisabled]}
          onPress={handleNext}
          disabled={!hasRecorded}
        >
          <Text style={styles.ctaText}>{t.nextPricing}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7faf9', justifyContent: 'space-between' },
  header: { padding: 24, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#005454' },
  headerSubtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginTop: 8 },
  thumbnail: { width: 150, height: 150, borderRadius: 16, alignSelf: 'center', borderWidth: 2, borderColor: '#BEC9C8' },
  recordSection: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  recordButton: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#005454', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  recordButtonActive: { backgroundColor: '#BA1A1A', transform: [{ scale: 1.1 }] },
  micIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff' },
  stopIcon: { width: 40, height: 40, backgroundColor: '#fff' },
  statusText: { fontSize: 18, fontWeight: '600', color: '#333' },
  footer: { padding: 24 },
  cta: { backgroundColor: '#005454', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  ctaDisabled: { backgroundColor: '#D7DBDA' },
  ctaText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});