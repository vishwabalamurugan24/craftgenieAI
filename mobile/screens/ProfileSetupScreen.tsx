import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { supabase } from '../utils/supabase';
import { TRANSLATIONS } from '../utils/translations';

export default function ProfileSetupScreen({ navigation, route }: any) {
  const { phone } = route.params;
  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [craft, setCraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const saveProfile = async () => {
    if (!name || !village || !craft) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    setIsLoading(true);
    
    // 1. Get the current logged-in user from Supabase
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      // 2. Insert the profile data into the 'profiles' table
      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        phone: phone,
        name: name,
        village: village,
        craft_type: craft,
      });

      if (error) {
        // If Supabase gives an error, show it to us
        Alert.alert("Database Error", error.message);
        setIsLoading(false);
      } else {
        // Success! Move to the Home screen
        navigation.replace('Home'); 
      }
    } else {
      Alert.alert("Error", "User not found. Please login again.");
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

      <TouchableOpacity style={styles.button} onPress={saveProfile} disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save Profile</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf8f0', padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#8B4513', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30, textAlign: 'center' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e8d5b7', borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 16 },
  button: { backgroundColor: '#8B4513', paddingVertical: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});