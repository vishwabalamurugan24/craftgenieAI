import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { supabase } from '../utils/supabase';
import { useStrings } from '../utils/i18n';
import { setProfileName } from '../utils/profileStore';

export default function ProfileSetupScreen({ navigation, route }: any) {
  const phone = route.params?.phone || '';
  const isPreview = route.params?.preview === true;
  const [name, setName] = useState(route.params?.name || '');
  const [village, setVillage] = useState('');
  const [craft, setCraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const t = useStrings();

  const saveProfile = async () => {
    if (isPreview) return;
    setError('');

    if (!name || !village || !craft) {
      setError(t.errFillAll);
      return;
    }

    setIsLoading(true);
    try {
      // 1. Get the current logged-in user from Supabase
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError(t.errUserNotFound);
        setIsLoading(false);
        return;
      }

      // 2. Save the profile (insert for a new user, update for an existing one)
      const { error: dbError } = await supabase.from('profiles').upsert(
        {
          id: user.id,
          phone: phone,
          name: name,
          village: village,
          craft_type: craft,
        },
        { onConflict: 'id' }
      );

      if (dbError) {
        setError(dbError.message);
        setIsLoading(false);
        return;
      }

      setProfileName(name);
      navigation.replace('Home');
    } catch (e: any) {
      setError(t.errNetwork);
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{t.profileTitle}</Text>
      <Text style={styles.subtitle}>{t.profileSub}</Text>

      <TextInput style={styles.input} placeholder={t.yourName} value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder={t.villagePlaceholder} value={village} onChangeText={setVillage} />
      <TextInput style={styles.input} placeholder={t.craftPlaceholder} value={craft} onChangeText={setCraft} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={styles.button}
        onPress={saveProfile}
        disabled={isLoading || isPreview}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {isPreview ? t.savingDisabled : t.saveProfile}
          </Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7faf9', padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontFamily: 'BricolageGrotesque_700Bold', fontWeight: 'bold', color: '#005454', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, fontFamily: 'InstrumentSans_400Regular', color: '#666', marginBottom: 30, textAlign: 'center' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#BEC9C8', borderRadius: 12, padding: 16, fontSize: 16, fontFamily: 'InstrumentSans_400Regular', marginBottom: 16 },
  button: { backgroundColor: '#005454', paddingVertical: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontFamily: 'InstrumentSans_400Regular', fontWeight: 'bold' },
  error: { color: '#BA1A1A', fontSize: 15, fontFamily: 'InstrumentSans_400Regular', fontWeight: '600', marginBottom: 12, textAlign: 'center' },
});