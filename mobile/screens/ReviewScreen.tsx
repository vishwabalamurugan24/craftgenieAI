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
} from 'react-native';
import * as Clipboard from 'expo-clipboard';

import Assistant from '../components/Assistant';
import { TRANSLATIONS } from '../utils/translations';
import { BACKEND_URL } from '../utils/config';
import { buildListingText } from '../utils/listingText';

type Option = {
  style: string;
  en: string;
  hi: string;
  tags: string[];
};

export default function ReviewScreen({ navigation, route }: any) {
  const t = route.params?.t || TRANSLATIONS.en;
  const { photoUri, audioUri, suggestedPrice, language } = route.params || {};

  const [options, setOptions] = useState<Option[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (audioUri) {
      generateAIDescription();
    } else {
      setIsLoading(false);
    }
  }, []);

  const generateAIDescription = async () => {
    try {
      setIsLoading(true);

      // SpeakScreen records WAV audio.
      const formData = new FormData();
      formData.append('file', {
        uri: audioUri,
        type: 'audio/wav',
        name: 'recording.wav',
      } as any);
      formData.append('language', language || 'auto');
      formData.append('craft_type', 'handloom_saree');

      const response = await fetch(`${BACKEND_URL}/api/voice/to-description`, {
        method: 'POST',
        body: formData,
      });

      const responseText = await response.text();
      let data: any;

      try {
        data = JSON.parse(responseText);
      } catch (e) {
        Alert.alert('Backend Error', 'The server returned an invalid response.');
        return;
      }

      if (!response.ok) {
        Alert.alert('AI Error', data.detail || 'Could not generate description.');
        return;
      }

      setTranscript(data.transcript || '');
      setOptions(Array.isArray(data.options) && data.options.length > 0 ? data.options : []);
      setSelectedIndex(0);
    } catch (error: any) {
      Alert.alert('Network Error', 'Make sure your backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const selected = options[selectedIndex];
  const title = selected ? selected.en.trim().split(/\s+/).slice(0, 6).join(' ') : '';

  const saveListing = async (status: 'draft' | 'active') => {
    if (!selected) {
      Alert.alert('Error', 'Please choose a description first.');
      return;
    }

    try {
      setIsSaving(true);

      const response = await fetch(`${BACKEND_URL}/api/listings/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description_en: selected.en,
          description_hi: selected.hi,
          price: suggestedPrice,
          image_base64: photoUri,
          tags: selected.tags,
          status,
        }),
      });

      if (!response.ok) {
        let message = 'Could not save the listing.';
        try {
          const error = await response.json();
          message = error.detail || message;
        } catch (e) {
          // ignore parse error
        }
        Alert.alert('Save Failed', message);
        return;
      }

      if (status === 'draft') {
        Alert.alert('Draft saved', 'You can finish this listing later from My Shop.', [
          { text: 'OK', onPress: () => navigation.navigate('Home') },
        ]);
        return;
      }

      const listingText = buildListingText({
        title,
        description_en: selected.en,
        description_hi: selected.hi,
        price: suggestedPrice,
        tags: selected.tags,
      });
      await Clipboard.setStringAsync(listingText);

      Alert.alert(
        '✅ Ready to sell',
        'Your listing is saved and the text is copied. Paste it into eSARAS or Indiahandmade to sell there.',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server.');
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
            <ActivityIndicator size="large" color="#8B4513" />
            <Text style={styles.loadingText}>{t.loadingAI}</Text>
          </View>
        ) : options.length === 0 ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>No description yet.</Text>
            {audioUri ? (
              <TouchableOpacity onPress={generateAIDescription} style={styles.retryButton}>
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.helper}>Record your voice in the previous step.</Text>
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
                    <Text style={styles.optionStyle}>{option.style.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.optionText}>{option.en}</Text>
                  <Text style={styles.optionHindi}>{option.hi}</Text>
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
          style={[styles.draftButton, (isSaving || !selected) && styles.ctaDisabled]}
          onPress={() => saveListing('draft')}
          disabled={isSaving || !selected}
        >
          <Text style={styles.draftText}>{t.saveDraft}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.cta, (isSaving || !selected) && styles.ctaDisabled]}
          onPress={() => saveListing('active')}
          disabled={isSaving || !selected}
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
  container: { flex: 1, backgroundColor: '#fdf8f0' },
  scrollContent: { padding: 24, paddingBottom: 160 },
  header: { marginBottom: 20, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#8B4513' },
  headerSubtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginTop: 8 },
  productImage: { width: '100%', height: 250, borderRadius: 16, marginBottom: 20, borderWidth: 2, borderColor: '#e8d5b7' },
  priceContainer: { backgroundColor: '#e8f5e9', padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: '#a5d6a7' },
  priceLabel: { fontSize: 18, fontWeight: '600', color: '#2e7d32' },
  priceValue: { fontSize: 28, fontWeight: 'bold', color: '#1b5e20' },
  loadingContainer: { alignItems: 'center', marginTop: 40 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#8B4513', textAlign: 'center', fontWeight: '600' },
  helper: { marginTop: 8, color: '#666', fontSize: 14, textAlign: 'center' },
  retryButton: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 24, backgroundColor: '#8B4513', borderRadius: 12 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  pickTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 12 },
  optionCard: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#e8d5b7', borderRadius: 16, padding: 16, marginBottom: 14 },
  optionCardSelected: { borderColor: '#2e7d32', backgroundColor: '#f2fbf3' },
  optionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#8B4513', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  radioSelected: { borderColor: '#2e7d32' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2e7d32' },
  optionStyle: { fontSize: 13, fontWeight: '700', color: '#8B4513', letterSpacing: 1 },
  optionText: { fontSize: 16, color: '#333', lineHeight: 23 },
  optionHindi: { fontSize: 14, color: '#777', marginTop: 10, lineHeight: 21 },
  transcriptBox: { backgroundColor: '#fff8ec', borderRadius: 12, padding: 14, marginTop: 6, borderWidth: 1, borderColor: '#f0dfc0' },
  transcriptLabel: { fontSize: 12, fontWeight: '700', color: '#8B4513', marginBottom: 6, letterSpacing: 1 },
  transcriptText: { fontSize: 14, color: '#555', lineHeight: 20 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#fdf8f0', borderTopWidth: 1, borderTopColor: '#e8d5b7', flexDirection: 'row', gap: 12 },
  draftButton: { flex: 1, paddingVertical: 18, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderColor: '#8B4513', backgroundColor: '#fff' },
  draftText: { color: '#8B4513', fontSize: 17, fontWeight: '700' },
  cta: { flex: 1.4, backgroundColor: '#2e7d32', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  ctaDisabled: { opacity: 0.5 },
  ctaText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
