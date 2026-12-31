import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';

import Assistant from '../components/Assistant';
import { useStrings } from '../utils/i18n';
import { getAppLanguage } from '../utils/languageStore';
import { BACKEND_URL } from '../utils/config';
import { buildLocalTitle } from '../utils/listingText';
import { fetchWithTimeout, netErrorMessage } from '../utils/net';
import { saveLocalDraft, type LocalListingPayload } from '../utils/localDrafts';

type Option = {
  style: string;
  title?: string;
  title_local?: string;
  text?: string;
  en: string;
  hi: string;
  tags: string[];
};

// Turn the audio URI into a real file for the web FormData.
function audioFileFromBlob(blob: Blob): File {
  const type = blob.type || 'audio/webm';
  const ext = type.includes('wav')
    ? 'wav'
    : type.includes('ogg')
      ? 'ogg'
      : type.includes('mp4') || type.includes('m4a')
        ? 'm4a'
        : 'webm';
  return new File([blob], `recording.${ext}`, { type });
}

function readableError(data: any, fallback: string): string {
  if (typeof data?.detail === 'string') return data.detail;
  if (Array.isArray(data?.detail) && data.detail.length > 0) {
    return data.detail[0]?.msg || fallback;
  }
  return fallback;
}

export default function ReviewScreen({ navigation, route }: any) {
  const language = getAppLanguage() || 'en';
  const t = useStrings();
  const isPreview = route.params?.preview === true;
  const { photoUri, audioUri, suggestedPrice } = route.params || {};

  const [options, setOptions] = useState<Option[]>(
    isPreview
      ? [{
          style: 'traditional',
          text: t.optionPreview,
          en: 'Handwoven cotton scarf with a soft natural-dyed finish.',
          hi: 'मुलायम प्राकृतिक रंग की फिनिश वाला हाथ से बुना सूती स्कार्फ।',
          tags: ['handwoven', 'cotton'],
        }]
      : []
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [transcript, setTranscript] = useState(
    isPreview ? t.optionPreview : ''
  );
  const [isLoading, setIsLoading] = useState(!isPreview);
  const [isSaving, setIsSaving] = useState(false);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    if (isPreview) {
      setIsLoading(false);
    } else if (audioUri) {
      generateAIDescription();
    } else {
      setIsLoading(false);
    }
  }, [audioUri, isPreview]);

  const generateAIDescription = async () => {
    try {
      setIsLoading(true);
      setAiError('');

      const formData = new FormData();
      if (Platform.OS === 'web') {
        // On web the recorder gives a blob URL. Send the real file, not an object.
        const audioResponse = await fetch(audioUri);
        const audioBlob = await audioResponse.blob();
        formData.append('file', audioFileFromBlob(audioBlob));
      } else {
        // SpeakScreen records m4a (AAC) audio on the phone.
        const ext = String(audioUri).toLowerCase().split('?')[0].split('.').pop();
        const m4a = ext === 'm4a' || ext === 'mp4';
        formData.append('file', {
          uri: audioUri,
          type: m4a ? 'audio/m4a' : 'audio/wav',
          name: m4a ? 'recording.m4a' : 'recording.wav',
        } as any);
      }
      formData.append('language', language || 'auto');
      formData.append('craft_type', 'handloom_saree');

      const response = await fetchWithTimeout(
        `${BACKEND_URL}/api/voice/to-description`,
        { method: 'POST', body: formData },
        60000,
      );

      const responseText = await response.text();
      let data: any;

      try {
        data = JSON.parse(responseText);
      } catch (e) {
        setAiError(t.errServerAnswer);
        return;
      }

      if (!response.ok) {
        setAiError(
          readableError(
            data,
            `${t.errCreateDesc} ${response.status}`
          )
        );
        return;
      }

      setTranscript(data.transcript || '');
      setOptions(Array.isArray(data.options) && data.options.length > 0 ? data.options : []);
      setSelectedIndex(0);
    } catch (error: any) {
      setAiError(netErrorMessage(t, error));
    } finally {
      setIsLoading(false);
    }
  };

  const selected = options[selectedIndex];
  const title = selected ? selected.title || buildLocalTitle(selected.en) : '';
  const localDescription = selected ? selected.text || selected.en : '';
  const localTitle =
    selected?.title_local ||
    (language === 'en' && selected?.title ? selected.title : '') ||
    buildLocalTitle(localDescription);

  const saveListing = async (status: 'draft' | 'active') => {
    if (isPreview) return;

    if (!selected) {
      Alert.alert(t.alertError, t.errChooseDesc);
      return;
    }

    const payload: LocalListingPayload = {
      title,
      title_local: localTitle,
      description_en: selected.en,
      description_hi: selected.hi,
      description_local: localDescription,
      language,
      price: suggestedPrice,
      image_base64: photoUri,
      tags: selected.tags,
      status,
    };

    try {
      setIsSaving(true);

      let response: Response;
      try {
        response = await fetchWithTimeout(
          `${BACKEND_URL}/api/listings/create`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          },
          45000,
        );
      } catch (netError) {
        // No network: keep the draft on the phone so no work is lost.
        try {
          await saveLocalDraft(payload);
          Alert.alert(t.offlineDraftTitle, t.offlineDraftBody, [
            { text: t.ok, onPress: () => navigation.navigate('MyProducts') },
          ]);
        } catch {
          Alert.alert(t.saveFailedTitle, netErrorMessage(t, netError));
        }
        return;
      }

      if (!response.ok) {
        let message = t.errSaveListing;
        try {
          const error = await response.json();
          message = error.detail || message;
        } catch (e) {
          // ignore parse error
        }
        Alert.alert(t.saveFailedTitle, message);
        return;
      }

      if (status === 'draft') {
        Alert.alert(t.draftSavedTitle, t.draftSavedBody, [
          { text: t.ok, onPress: () => navigation.navigate('Home') },
        ]);
        return;
      }

      navigation.navigate('Publish', {
        photoUri,
        title: localTitle,
        title_en: title,
        suggestedPrice,
        priceRange: `₹${suggestedPrice}`,
        description: localDescription,
        description_en: selected.en,
      });
    } catch (error) {
      console.error(error);
      Alert.alert(t.netErrTitle, t.netErrConnect);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Assistant text={t.assistantReview} language={language || 'en'} />

        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t.reviewTitle}</Text>
          <Text style={styles.headerSubtitle}>{t.reviewSubtitle}</Text>
        </View>

        {photoUri && <Image source={{ uri: photoUri }} style={styles.productImage} />}

        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>{t.finalPrice}</Text>
          <Text style={styles.priceValue}>₹ {suggestedPrice}</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#005454" />
            <Text style={styles.loadingText}>{t.loadingAI}</Text>
          </View>
        ) : options.length === 0 ? (
          <View style={styles.loadingContainer}>
            {aiError ? (
              <Text style={styles.errorText}>{aiError}</Text>
            ) : (
              <Text style={styles.loadingText}>{t.reviewNoDesc}</Text>
            )}
            {audioUri ? (
              <TouchableOpacity onPress={generateAIDescription} style={styles.retryButton}>
                <Text style={styles.retryText}>{t.reviewTryAgain}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.helper}>{t.reviewRecordVoice}</Text>
            )}
          </View>
        ) : (
          <View>
            <Text style={styles.pickTitle}>{t.chooseDesc}</Text>

            {options.map((option, index) => {
              const isSelected = index === selectedIndex;
              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                  onPress={() => setSelectedIndex(index)}
                >
                  <View style={styles.optionHeader}>
                    <View style={[styles.radio, isSelected && styles.radioSelected]}>
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                    <Text style={styles.optionStyle}>{`${t.reviewOption} ${index + 1}`}</Text>
                  </View>
                  <Text style={styles.optionText}>{option.text || option.en}</Text>
                </TouchableOpacity>
              );
            })}

            {transcript ? (
              <View style={styles.transcriptBox}>
                <Text style={styles.transcriptLabel}>{t.yourWords}</Text>
                <Text style={styles.transcriptText}>{transcript}</Text>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.draftButton, (isPreview || isSaving || !selected) && styles.ctaDisabled]}
          onPress={() => saveListing('draft')}
          disabled={isPreview || isSaving || !selected}
        >
          <Text style={styles.draftText}>{t.saveDraft}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.cta, (isPreview || isSaving || !selected) && styles.ctaDisabled]}
          onPress={() => saveListing('active')}
          disabled={isPreview || isSaving || !selected}
        >
          {isSaving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.ctaText}>{t.publish}</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7faf9' },
  scrollContent: { padding: 24, paddingBottom: 160 },
  header: { marginBottom: 20, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#005454' },
  headerSubtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginTop: 8 },
  productImage: { width: '100%', height: 250, borderRadius: 16, marginBottom: 20, borderWidth: 2, borderColor: '#BEC9C8' },
  priceContainer: { backgroundColor: '#e8f5e9', padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: '#a5d6a7' },
  priceLabel: { fontSize: 18, fontWeight: '600', color: '#1F6E43' },
  priceValue: { fontSize: 28, fontFamily: 'FiraCode_500Medium', fontWeight: 'bold', color: '#1b5e20' },
  loadingContainer: { alignItems: 'center', marginTop: 40 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#005454', textAlign: 'center', fontWeight: '600' },
  helper: { marginTop: 8, color: '#666', fontSize: 14, textAlign: 'center' },
  errorText: { marginTop: 8, color: '#b3261e', fontSize: 16, fontWeight: '600', textAlign: 'center', lineHeight: 22 },
  retryButton: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 24, backgroundColor: '#005454', borderRadius: 12 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  pickTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 12 },
  optionCard: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#BEC9C8', borderRadius: 16, padding: 16, marginBottom: 14 },
  optionCardSelected: { borderColor: '#1F6E43', backgroundColor: '#f2fbf3' },
  optionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#005454', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  radioSelected: { borderColor: '#1F6E43' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#1F6E43' },
  optionStyle: { fontSize: 13, fontWeight: '700', color: '#005454', letterSpacing: 1 },
  optionText: { fontSize: 16, color: '#333', lineHeight: 23 },
  transcriptBox: { backgroundColor: '#fff8ec', borderRadius: 12, padding: 14, marginTop: 6, borderWidth: 1, borderColor: '#f0dfc0' },
  transcriptLabel: { fontSize: 12, fontWeight: '700', color: '#005454', marginBottom: 6, letterSpacing: 1 },
  transcriptText: { fontSize: 14, color: '#555', lineHeight: 20 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#f7faf9', borderTopWidth: 1, borderTopColor: '#BEC9C8', flexDirection: 'row', gap: 12 },
  draftButton: { flex: 1, paddingVertical: 18, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderColor: '#005454', backgroundColor: '#fff' },
  draftText: { color: '#005454', fontSize: 17, fontWeight: '700' },
  cta: { flex: 1.4, backgroundColor: '#1F6E43', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  ctaDisabled: { opacity: 0.5 },
  ctaText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
