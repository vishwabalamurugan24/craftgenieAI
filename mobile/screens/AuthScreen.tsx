import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../utils/supabase';
import { setRole } from '../utils/roleStore';
import { useStrings } from '../utils/i18n';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  primaryContainer: '#0D6E6E',
  onPrimaryContainer: '#FFFFFF',
  secondaryContainer: '#FD9839',
  onSecondaryContainer: '#693600',
  surface: '#F7FAF9',
  surfaceContainerLow: '#F1F4F3',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
};

type Mode = 'register' | 'login';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export default function AuthScreen({ navigation, route }: any) {
  // This is the seller sign-in flow.
  useEffect(() => {
    setRole('seller');
  }, []);

  const t = useStrings();

  const [mode, setMode] = useState<Mode>(route?.params?.mode === 'login' ? 'login' : 'register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isRegister = mode === 'register';
  const isPreview = route?.params?.preview === true;
  const phoneDigits = phone.replace(/\D/g, '').slice(-10);
  const cleanEmail = email.trim().toLowerCase();

  const switchMode = (next: Mode) => {
    setMode(next);
    setPassword('');
    setShowPassword(false);
    setError('');
    setNotice('');
  };

  const submit = async () => {
    setError('');
    setNotice('');

    if (isPreview) {
      navigation?.navigate('Home');
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError(t.errEmail);
      return;
    }
    if (isRegister && password.length < MIN_PASSWORD_LENGTH) {
      setError(t.errPwLength);
      return;
    }
    if (!isRegister && password.length === 0) {
      setError(t.errPwEmpty);
      return;
    }
    if (isRegister && !name.trim()) {
      setError(t.errName);
      return;
    }
    if (isRegister && phoneDigits.length !== 10) {
      setError(t.errPhone);
      return;
    }

    setIsLoading(true);
    try {
      if (isRegister) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { name: name.trim(), phone: phoneDigits },
          },
        });
        if (signUpError) {
          if (/already registered|already exists/i.test(signUpError.message)) {
            setError(t.errAlreadyRegistered);
          } else {
            setError(signUpError.message);
          }
          return;
        }
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError(t.errAlreadyRegistered);
          return;
        }
        if (!data.session) {
          setNotice(t.noticeConfirm);
          setMode('login');
          setPassword('');
          return;
        }
        navigation?.navigate('ProfileSetup', { phone: phoneDigits, name: name.trim() });
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (signInError || !data.session) {
        if (/invalid login credentials/i.test(signInError?.message || '')) {
          setError(t.errWrongCreds);
        } else {
          setError(signInError?.message || t.errLogin);
        }
        return;
      }
      const userId = data.session.user.id;
      const { data: profile } = await supabase.from('profiles').select('id').eq('id', userId).maybeSingle();
      if (profile) {
        navigation?.navigate('Home');
      } else {
        const meta = data.session.user.user_metadata || {};
        navigation?.navigate('ProfileSetup', {
          phone: meta.phone || '',
          name: meta.name || '',
        });
      }
    } catch (e: any) {
      setError(t.errNetwork);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.accountSetup}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Main form */}
      <View style={styles.main}>
        {/* Mode toggle */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleButton, isRegister ? styles.toggleActive : styles.toggleInactive]}
            onPress={() => switchMode('register')}
            activeOpacity={0.85}
          >
            <Text style={[styles.toggleText, isRegister ? styles.toggleTextActive : styles.toggleTextInactive]}>
              {t.createAccount}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, !isRegister ? styles.toggleActive : styles.toggleInactive]}
            onPress={() => switchMode('login')}
            activeOpacity={0.85}
          >
            <Text style={[styles.toggleText, !isRegister ? styles.toggleTextActive : styles.toggleTextInactive]}>
              {t.login}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headlineBlock}>
          <Text style={styles.title}>
            {isRegister ? t.joinCraftGenie : t.welcomeBack}
          </Text>
          <Text style={styles.subtitle}>
            {isRegister ? t.authRegSub : t.authLoginSub}
          </Text>
        </View>

        <View style={styles.form}>
          {/* Email */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>{t.emailAddress}</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.onSurfaceVariant}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
            />
          </View>

          {/* Password */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>{t.passwordLabel}</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder={isRegister ? t.pwPlaceholderReg : t.pwPlaceholderLogin}
                placeholderTextColor={COLORS.onSurfaceVariant}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                textContentType={isRegister ? 'newPassword' : 'password'}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword((v) => !v)}
                activeOpacity={0.7}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={24}
                  color={COLORS.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>
            {isRegister ? (
              <Text style={styles.helperText}>{t.pwHelper}</Text>
            ) : null}
          </View>

          {/* Registration-only fields */}
          {isRegister && (
            <View style={styles.registerFields}>
              {/* Name */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>{t.yourName}</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder={t.namePlaceholder}
                  placeholderTextColor={COLORS.onSurfaceVariant}
                />
              </View>

              {/* Mobile number for profile contact */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>{t.mobileNumber}</Text>
                <View style={styles.phoneInputWrap}>
                  <Text style={styles.phonePrefix}>+91</Text>
                  <TextInput
                    style={styles.phoneInput}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="98765 43210"
                    placeholderTextColor={COLORS.onSurfaceVariant}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>
              </View>
            </View>
          )}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
        </View>
      </View>

      {/* Bottom actions */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
          onPress={submit}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.onPrimary} />
          ) : (
            <>
              <Text style={styles.primaryButtonText}>
                {isRegister ? t.createAccount : t.login}
              </Text>
              <MaterialIcons name="check-circle" size={24} color={COLORS.onPrimary} />
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.skipButton}
          onPress={() => navigation?.navigate('Home')}
          activeOpacity={0.7}
        >
          <Text style={styles.skipButtonText}>{t.skipForNow}</Text>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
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
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  headerSpacer: {
    width: 48,
  },
  main: {
    flex: 1,
    gap: 20,
    justifyContent: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flex: 1,
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  toggleActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toggleInactive: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderColor: COLORS.outlineVariant,
  },
  toggleText: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
  },
  toggleTextActive: {
    color: COLORS.onPrimary,
  },
  toggleTextInactive: {
    color: COLORS.primary,
  },
  headlineBlock: {
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  form: {
    gap: 16,
  },
  fieldBlock: {
    gap: 4,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  input: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.outlineVariant,
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSurface,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  passwordInput: {
    flex: 1,
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.outlineVariant,
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSurface,
  },
  eyeButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helperText: {
    fontSize: 13,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 18,
    color: COLORS.onSurfaceVariant,
  },
  phoneInputWrap: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
  },
  phonePrefix: {
    position: 'absolute',
    left: 12,
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    zIndex: 1,
  },
  phoneInput: {
    width: '100%',
    minHeight: 56,
    paddingLeft: 48,
    paddingRight: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.outlineVariant,
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  registerFields: {
    gap: 16,
  },
  footer: {
    gap: 8,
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
  buttonDisabled: {
    opacity: 0.6,
  },
  errorText: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '600',
    color: '#BA1A1A',
  },
  noticeText: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '600',
    color: COLORS.primary,
  },
  skipButton: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.primary,
  },
});
