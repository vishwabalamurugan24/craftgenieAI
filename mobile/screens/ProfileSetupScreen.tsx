import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { supabase } from '../utils/supabase';
import { TRANSLATIONS } from '../utils/translations';

export default function ProfileSetupScreen({ navigation, route }: any) {
  const phone = route.params?.phone || '';
  const isPreview = route.params?.preview === true;
  const [name, setName] = useState(route.params?.name || '');
  const [village, setVillage] = useState('');
  const [craft, setCraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const saveProfile = async () => {
    if (isPreview) return;
    setError('');

    if (!name || !village || !craft) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);
    try {
      // 1. Get the current logged-in user from Supabase
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('User not found. Please login again.');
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

      navigation.replace('Home');
    } catch (e: any) {
      setError('Could not reach the server. Check your internet connection.');
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Create your Profile</Text>
      <Text style={styles.subtitle}>Tell the buyers about yourself</Text>

      <TextInput style={styles.input} placeholder="Your Name (e.g. Ramesh)" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Your Village / City" value={village} onChangeText={setVillage} />
      <TextInput style={styles.input} placeholder="Craft Type (e.g. Weaver, Potter)" value={craft} onChangeText={setCraft} />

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
            {isPreview ? 'Saving disabled in preview' : 'Save Profile'}
          </Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf8f0', padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontFamily: 'Cormorant_700Bold', fontWeight: 'bold', color: '#8B4513', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, fontFamily: 'Lato_400Regular', color: '#666', marginBottom: 30, textAlign: 'center' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e8d5b7', borderRadius: 12, padding: 16, fontSize: 16, fontFamily: 'Lato_400Regular', marginBottom: 16 },
  button: { backgroundColor: '#8B4513', paddingVertical: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontFamily: 'Lato_400Regular', fontWeight: 'bold' },
  error: { color: '#B4271F', fontSize: 15, fontFamily: 'Lato_400Regular', fontWeight: '600', marginBottom: 12, textAlign: 'center' },
});