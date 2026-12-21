import Assistant from '../components/Assistant';
import { TRANSLATIONS } from '../utils/translations';
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';

const LANGUAGES = [
  { code: 'ta', label: 'தமிழ்', english: 'Tamil' },
  { code: 'hi', label: 'हिन्दी', english: 'Hindi' },
  { code: 'te', label: 'తెలుగు', english: 'Telugu' },
  { code: 'ml', label: 'മലയാളം', english: 'Malayalam' },
  { code: 'bn', label: 'বাংলা', english: 'Bengali' },
  { code: 'en', label: 'English', english: 'English' },
];

export default function HomeScreen({ navigation }: any) {
  const [selectedLang, setSelectedLang] = useState<string | null>(null);

  const handleStart = () => {
    if (!selectedLang) return;
    navigation.navigate('Snap', { 
      language: selectedLang,
      t: TRANSLATIONS[selectedLang as keyof typeof TRANSLATIONS] 
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Text style={styles.title}>CraftGenie</Text>
        <Text style={styles.subtitle}>
          {selectedLang
            ? TRANSLATIONS[selectedLang as keyof typeof TRANSLATIONS].subtitle
            : TRANSLATIONS.en.subtitle}
        </Text>
      </View>

      <View style={styles.langSection}>
        <Text style={styles.prompt}>
          {selectedLang
            ? TRANSLATIONS[selectedLang as keyof typeof TRANSLATIONS].chooseLang
            : TRANSLATIONS.en.chooseLang}
        </Text>
        
        <View style={styles.langGrid}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.langButton,
                selectedLang === lang.code && styles.langButtonActive,
              ]}
              onPress={() => setSelectedLang(lang.code)}
            >
              <Text
                style={[
                  styles.langLabel,
                  selectedLang === lang.code && styles.langLabelActive,
                ]}
              >
                {lang.label}
              </Text>
              
              {lang.code !== 'en' && (
                <Text
                  style={[
                    styles.langEnglish,
                    selectedLang === lang.code && styles.langEnglishActive,
                  ]}
                >
                  {lang.english}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        {/* Marketplace Button */}
        <TouchableOpacity
          style={styles.marketplaceButton}
          onPress={() => navigation.navigate('Marketplace', { t: selectedLang ? TRANSLATIONS[selectedLang as keyof typeof TRANSLATIONS] : TRANSLATIONS.en })}
        >
          <Text style={styles.marketplaceText}>🛍️ Browse Marketplace</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shopButton}
          onPress={() =>
            navigation.navigate('MyProducts', {
              t: selectedLang ? TRANSLATIONS[selectedLang as keyof typeof TRANSLATIONS] : TRANSLATIONS.en,
            })
          }
        >
          <Text style={styles.shopText}>My Shop</Text>
        </TouchableOpacity>

        {/* Get Started Button */}
        <TouchableOpacity
          style={[
            styles.cta,
            !selectedLang && styles.ctaDisabled,
          ]}
          onPress={handleStart}
          disabled={!selectedLang}
        >
          <Text style={styles.ctaText}>
            {selectedLang
              ? TRANSLATIONS[selectedLang as keyof typeof TRANSLATIONS].getStarted
              : TRANSLATIONS.en.getStarted}
          </Text>
        </TouchableOpacity>
      </View>
      <Assistant
        text={
          selectedLang
            ? TRANSLATIONS[selectedLang as keyof typeof TRANSLATIONS].assistantHome
            : TRANSLATIONS.en.assistantHome
        }
        language={selectedLang || 'en'}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf8f0',
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 30,
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#8B4513',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b6b6b',
    marginTop: 8,
    textAlign: 'center',
  },
  langSection: {
    flex: 1,
    justifyContent: 'center',
  },
  prompt: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  promptEnglish: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  langButton: {
    width: '48%',
    aspectRatio: 1.4,
    backgroundColor: '#fff',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e8d5b7',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  langButtonActive: {
    borderColor: '#8B4513',
    backgroundColor: '#8B4513',
  },
  langLabel: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  langLabelActive: {
    color: '#fff',
  },
  langEnglish: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 4,
  },
  langEnglishActive: {
    color: '#f5e6d3',
  },
  footer: {
    paddingBottom: 24,
  },
  marketplaceButton: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  marketplaceText: {
    color: '#8B4513',
    fontSize: 18,
    fontWeight: '700',
  },
  shopButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 12,
  },
  shopText: {
    color: '#8B4513',
    fontSize: 16,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  cta: {
    backgroundColor: '#8B4513',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#8B4513',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  ctaDisabled: {
    backgroundColor: '#d4b896',
    shadowOpacity: 0,
    elevation: 0,
  },
  ctaText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
});