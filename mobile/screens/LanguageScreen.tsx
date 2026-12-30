import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getAppLanguage, setAppLanguage } from '../utils/languageStore';
import { getStrings } from '../utils/i18n';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  primaryContainer: '#0D6E6E',
  onPrimaryContainer: '#FFFFFF',
  secondaryContainer: '#FD9839',
  onSecondaryContainer: '#693600',
  surface: '#F7FAF9',
  surfaceContainer: '#EBEEEE',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
};

type Language = {
  code: string;
  native: string;
  english: string;
  sample: string;
};

const LANGUAGES: Language[] = [
  { code: 'IN', native: 'हिंदी', english: 'Hindi', sample: 'CraftGenie में आपका स्वागत है' },
  { code: 'TN', native: 'தமிழ்', english: 'Tamil', sample: 'CraftGenie-க்கு நல்வரவு' },
  { code: 'AP', native: 'తెలుగు', english: 'Telugu', sample: 'CraftGenie కి స్వాగతం' },
  { code: 'WB', native: 'বাংলা', english: 'Bengali', sample: 'CraftGenie-তে স্বাগতম' },
  { code: 'KL', native: 'മലയാളം', english: 'Malayalam', sample: 'CraftGenie-ലേക്ക് സ്വാഗതം' },
  { code: 'EN', native: 'English', english: 'English', sample: 'Welcome to CraftGenie' },
];

export default function LanguageScreen({ navigation }: any) {
  const codeToLang = (code: string) =>
    code === 'IN' ? 'hi' : code === 'TN' ? 'ta' : code === 'AP' ? 'te' : code === 'WB' ? 'bn' : code === 'KL' ? 'ml' : 'en';
  const langToCode = (lang: string) =>
    lang === 'hi' ? 'IN' : lang === 'ta' ? 'TN' : lang === 'te' ? 'AP' : lang === 'bn' ? 'WB' : lang === 'ml' ? 'KL' : 'EN';

  const [selected, setSelected] = useState<Language>(() => {
    const code = langToCode(getAppLanguage());
    return LANGUAGES.find((l) => l.code === code) || LANGUAGES[LANGUAGES.length - 1];
  });
  const [sample, setSample] = useState(selected.sample);
  const t = useMemo(() => getStrings(codeToLang(selected.code)), [selected.code]);

  const selectLang = (lang: Language) => {
    setSelected(lang);
    setSample(lang.sample);
    setAppLanguage(codeToLang(lang.code));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Brand header */}
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="CraftGenie logo"
          />
        </View>
        <View style={styles.headlineBlock}>
          <Text style={styles.title}>CraftGenie</Text>
          <Text style={styles.subtitle}>{t.langSubtitle}</Text>
        </View>
      </View>

      {/* Voice sample toast */}
      <View style={styles.toast}>
        <MaterialIcons name="volume-up" size={24} color={COLORS.onSecondaryContainer} />
        <Text style={styles.toastText}>{`${t.langPlaying} "${sample}"`}</Text>
      </View>

      {/* Language list */}
      <ScrollView style={styles.main} contentContainerStyle={styles.listContent}>
        {LANGUAGES.map((lang) => {
          const isSelected = selected.code === lang.code;
          return (
            <TouchableOpacity
              key={lang.code}
              style={[styles.langCard, isSelected && styles.langCardSelected]}
              onPress={() => selectLang(lang)}
              activeOpacity={0.85}
            >
              <View style={styles.langLeft}>
                <View
                  style={[
                    styles.codeBadge,
                    { backgroundColor: isSelected ? COLORS.primaryContainer : COLORS.surfaceContainer },
                  ]}
                >
                  <Text
                    style={[
                      styles.codeText,
                      { color: isSelected ? COLORS.onPrimaryContainer : COLORS.onSurface },
                    ]}
                  >
                    {lang.code}
                  </Text>
                </View>
                <View style={styles.langTextBlock}>
                  <Text style={styles.langNative}>{lang.native}</Text>
                  <Text style={styles.langEnglish}>{lang.english}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Continue button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation?.navigate('Welcome', { language: codeToLang(selected.code) })}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>{`${t.langStart} ${selected.native}`}</Text>
          <MaterialIcons name="arrow-forward" size={24} color={COLORS.onPrimary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    gap: 16,
  },
  header: {
    paddingTop: 24,
    alignItems: 'center',
    gap: 8,
  },
  logoBox: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 64,
    height: 64,
  },
  headlineBlock: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontFamily: 'BricolageGrotesque_700Bold',
    fontWeight: '800',
    color: COLORS.onSurface,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  toast: {
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  toastText: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSecondaryContainer,
    flex: 1,
  },
  main: {
    flex: 1,
  },
  listContent: {
    gap: 8,
    paddingBottom: 8,
  },
  langCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: 12,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  langCardSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  langLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  codeBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeText: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
  },
  langTextBlock: {
    gap: 0,
  },
  langNative: {
    fontSize: 20,
    fontFamily: 'BricolageGrotesque_700Bold',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  langEnglish: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSurfaceVariant,
  },
  footer: {
    paddingBottom: 16,
  },
  primaryButton: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
});
