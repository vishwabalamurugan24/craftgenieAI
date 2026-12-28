import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../utils/supabase';

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  primaryContainer: '#2B2D6E',
  onPrimaryContainer: '#FFFFFF',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  surface: '#FFF8F3',
  surfaceContainerLow: '#FBF2EA',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

type Mode = 'register' | 'login';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export default function BuyerAuthScreen({ navigation, route }: any) {
  const [mode, setMode] = useState<Mode>(route?.params?.mode === 'login' ? 'login' : 'register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isRegister = mode === 'register';
  const product = route?.params?.product;
  const cleanEmail = email.trim().toLowerCase();

  const switchMode = (next: Mode) => {
    setMode(next);
    setPassword('');
    setShowPassword(false);
    setError('');
    setNotice('');
  };

  const goNext = () => {
    if (product) {
      navigation?.replace('Checkout', {
        product,
        total: route?.params?.total,
        t: route?.params?.t,
      });
    } else {
      navigation?.replace('Marketplace', { justCreated: true, t: route?.params?.t });
    }
  };

  const submit = async () => {
    setError('');
    setNotice('');

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (isRegister && password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use a password with at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (!isRegister && password.length === 0) {
      setError('Enter your password.');
      return;
    }
    if (isRegister && !name.trim()) {
      setError('Enter your name.');
      return;
    }

    setIsLoading(true);
    try {
      if (isRegister) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { name: name.trim(), role: 'buyer' },
          },
        });
        if (signUpError) {
          if (/already registered|already exists/i.test(signUpError.message)) {
            setError('This email already has an account. Choose Login.');
          } else {
            setError(signUpError.message);
          }
          return;
        }
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError('This email already has an account. Choose Login.');
          return;
        }
        if (!data.session) {
          setNotice('Check your email to confirm your account, then log in.');
          setMode('login');
          setPassword('');
          return;
        }
        goNext();
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (signInError || !data.session) {
        if (/invalid login credentials/i.test(signInError?.message || '')) {
          setError('Wrong email or password.');
        } else {
          setError(signInError?.message || 'Could not log in.');
        }
        return;
      }
      goNext();
    } catch (e: any) {
      setError('Could not reach the server. Check your internet connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Buyer Account</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.main} keyboardShouldPersistTaps="handled">
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleButton, isRegister ? styles.toggleActive : styles.toggleInactive]}
            onPress={() => switchMode('register')}
            activeOpacity={0.85}
          >
            <Text style={[styles.toggleText, isRegister ? styles.toggleTextActive : styles.toggleTextInactive]}>
              Create Account
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, !isRegister ? styles.toggleActive : styles.toggleInactive]}
            onPress={() => switchMode('login')}
            activeOpacity={0.85}
          >
            <Text style={[styles.toggleText, !isRegister ? styles.toggleTextActive : styles.toggleTextInactive]}>
              Login
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headlineBlock}>
          <Text style={styles.title}>
            {isRegister ? 'Create your buyer account' : 'Welcome back!'}
          </Text>
          <Text style={styles.subtitle}>
            {product
              ? `Sign in to buy ${product.title}.`
              : 'Sign in to buy authentic handmade crafts.'}
          </Text>
        </View>

        <View style={styles.form}>
          {/* Email */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>Email Address</Text>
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
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder={isRegister ? `At least ${MIN_PASSWORD_LENGTH} characters` : 'Enter your password'}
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
              <Text style={styles.helperText}>Your password is never shared with anyone.</Text>
            ) : null}
          </View>

          {isRegister && (
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Your Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Speak or type your name"
                placeholderTextColor={COLORS.onSurfaceVariant}
              />
            </View>
          )}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
        </View>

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
                {isRegister ? 'Create Buyer Account' : 'Login'}
              </Text>
              <MaterialIcons name="check-circle" size={24} color={COLORS.onPrimary} />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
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
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  headerSpacer: {
    width: 48,
  },
  main: {
    gap: 20,
    paddingVertical: 20,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flex: 1,
    minHeight: 56,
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
    fontFamily: 'Lato_400Regular',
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
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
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
    fontFamily: 'Lato_400Regular',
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
    fontFamily: 'Lato_400Regular',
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
    fontFamily: 'Lato_400Regular',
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
    fontFamily: 'Lato_400Regular',
    lineHeight: 18,
    color: COLORS.onSurfaceVariant,
  },
  errorText: {
    fontSize: 14,
    fontFamily: 'Lato_400Regular',
    fontWeight: '600',
    color: '#B4271F',
  },
  noticeText: {
    fontSize: 14,
    fontFamily: 'Lato_400Regular',
    fontWeight: '600',
    color: COLORS.primary,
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
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
