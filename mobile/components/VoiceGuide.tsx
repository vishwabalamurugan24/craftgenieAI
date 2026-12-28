import React from 'react';
import { TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons'; // We will use standard Expo icons

export default function VoiceGuide({ text, language }: { text: string, language: string }) {
  const speak = () => {
    // Stop any currently playing speech
    Speech.stop(); 
    
    // Map our 2-letter code to the correct language region for the phone's voice engine
    const langMap: any = {
      ta: 'ta-IN',
      hi: 'hi-IN',
      te: 'te-IN',
      ml: 'ml-IN',
      bn: 'bn-IN',
      mr: 'mr-IN',
      en: 'en-US'
    };

    Speech.speak(text, {
      language: langMap[language] || 'en-US',
      pitch: 1.0,
      rate: 0.9, // Slightly slower for clarity
    });
  };

  return (
    <TouchableOpacity style={styles.button} onPress={speak}>
      <Ionicons name="volume-high" size={24} color="#fff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: '#8B4513',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },
});