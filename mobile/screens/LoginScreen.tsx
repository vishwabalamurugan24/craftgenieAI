import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';

import { supabase } from '../utils/supabase';

// Each account has its own 6-digit PIN. There is no shared password.
const PIN_LENGTH = 6;

export default function LoginScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (phone.length !== 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number.');
      return;
    }
    if (pin.length !== PIN_LENGTH) {
      Alert.alert('Error', `Please enter your ${PIN_LENGTH}-digit PIN.`);
      return;
    }

    setIsLoading(true);

    // Supabase email auth is used with a phone-based address, so that the
    // artisan does not need an email account. The PIN is their password.
    const email = `${phone}@craftgenie.com`;

    try {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: pin,
      });

      if (!signInError && signInData.user) {
        navigation.navigate('ProfileSetup', { phone, userId: signInData.user.id });
        return;
      }

      // The account may not exist yet. Create it, then sign in.
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password: pin,
      });

      if (signUpError) {
        Alert.alert('Login Failed', signUpError.message);
        return;
      }

      if (!signUpData.session) {
        // Email confirmation is switched on in the Supabase project.
        Alert.alert(
          'Account created',
          'Please confirm your account, then log in again. Or turn off email confirmation in Supabase Auth settings.'
        );
        return;
      }

      navigation.navigate('ProfileSetup', { phone, userId: signUpData.user?.id });
    } catch (e: any) {
      Alert.alert('Login Failed', e?.message || 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome to CraftGenie</Text>
        <Text style={styles.subtitle}>Enter your phone number and PIN to start selling</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="9876543210"
          keyboardType="phone-pad"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
        />

        <Text style={styles.label}>PIN (6 digits)</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••"
          keyboardType="number-pad"
          maxLength={PIN_LENGTH}
          secureTextEntry
          value={pin}
          onChangeText={setPin}
        />
        <Text style={styles.hint}>New here? Your PIN creates your account.</Text>

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login / Sign Up</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf8f0', justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#8B4513' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 8, textAlign: 'center' },
  form: { width: '100%' },
  label: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e8d5b7',
    borderRadius: 12,
    padding: 16,
    fontSize: 20,
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: 2,
  },
  hint: { fontSize: 13, color: '#666', textAlign: 'center', marginBottom: 20 },
  button: { backgroundColor: '#8B4513', paddingVertical: 18, borderRadius: 12, alignItems: 'center' },
  buttonDisabled: { backgroundColor: '#d4b896' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
