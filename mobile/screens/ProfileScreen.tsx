import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getAppLanguage } from '../utils/languageStore';
import { useStrings } from '../utils/i18n';
import { supabase } from '../utils/supabase';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  success: '#1F6E43',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  surface: '#F7FAF9',
  surfaceContainerLow: '#F1F4F3',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
};

const PROFILE = {
  name: 'Lakshmi Devi',
  phone: '+91 98765 43210',
  location: 'Varanasi, Uttar Pradesh',
  payout: 'lakshmi@oksbi (Verified)',
};

const LANGUAGE_LABELS: Record<string, string> = {
  hi: 'हिंदी (Hindi)',
  ta: 'தமிழ் (Tamil)',
  te: 'తెలుగు (Telugu)',
  bn: 'বাংলা (Bengali)',
  ml: 'മലയാളം (Malayalam)',
  en: 'English',
};

export default function ProfileScreen({ navigation, route }: any) {
  const isPreview = route?.params?.preview === true;
  const language = getAppLanguage() || 'en';
  const languageLabel = LANGUAGE_LABELS[language] || LANGUAGE_LABELS.en;
  const t = useStrings();

  const handleLogout = async () => {
    if (isPreview) {
      navigation?.navigate('Welcome');
      return;
    }
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // clear the session even if the network call fails
    }
    navigation?.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Go back"
          >
            <MaterialIcons name="arrow-back" size={20} color={COLORS.onSurface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t.pfTitle}</Text>
        </View>

        {/* Main Profile Content */}
        <View style={styles.main}>
          {/* Identity Card */}
          <View style={styles.identityCard}>
            <View style={styles.avatar}>
              <MaterialIcons name="person" size={28} color={COLORS.onPrimary} />
            </View>
            <View style={styles.identityText}>
              <Text style={styles.name}>{PROFILE.name}</Text>
              <Text style={styles.phone}>{PROFILE.phone}</Text>
              <Text style={styles.location}>{PROFILE.location}</Text>
            </View>
          </View>

          {/* Settings Rows */}
          <View style={styles.settingsList}>
            <TouchableOpacity
              style={styles.rowCard}
              onPress={() => navigation?.navigate('Language')}
              activeOpacity={0.85}
            >
              <View style={styles.rowLeft}>
                <MaterialIcons name="translate" size={20} color={COLORS.primary} />
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{t.pfLanguage}</Text>
                  <Text style={styles.rowSubtitle}>{languageLabel}</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={COLORS.onSurfaceVariant} />
            </TouchableOpacity>

            <View style={styles.rowCard}>
              <View style={styles.rowLeft}>
                <MaterialIcons name="account-balance" size={20} color={COLORS.primary} />
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{t.pfPayouts}</Text>
                  <Text style={styles.rowSubtitle}>{t.pfPayoutValue}</Text>
                </View>
              </View>
              <MaterialIcons name="verified" size={24} color={COLORS.success} />
            </View>

            <TouchableOpacity
              style={styles.rowCard}
              onPress={() => navigation?.navigate('Marketplace', { preview: isPreview })}
              activeOpacity={0.85}
            >
              <View style={styles.rowLeft}>
                <MaterialIcons name="storefront" size={20} color={COLORS.primary} />
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{t.pfVisitStore}</Text>
                  <Text style={styles.rowSubtitle}>{t.pfVisitStoreSub}</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={COLORS.onSurfaceVariant} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.85}
          >
            <MaterialIcons name="logout" size={20} color={COLORS.onErrorContainer} />
            <Text style={styles.logoutText}>{t.pfLogout}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  main: {
    flex: 1,
    gap: 16,
  },
  identityCard: {
    borderRadius: 16,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  identityText: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 20,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  phone: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  location: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  settingsList: {
    gap: 8,
  },
  rowCard: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  rowSubtitle: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  footer: {
    paddingBottom: 16,
  },
  logoutButton: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.errorContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.onErrorContainer,
  },
});
