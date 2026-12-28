import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, Animated, View } from 'react-native';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';

const LANG_MAP: Record<string, string> = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  en: 'en-US',
};

// The Assistant speaks the text passed to it in the correct language
export default function Assistant({ text, language }: { text: string; language: string }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(1));

  const stopAnimation = () => {
    scaleAnim.stopAnimation(() => scaleAnim.setValue(1));
  };

  const speak = () => {
    if (isSpeaking) {
      // If it is already speaking, tapping it stops it
      Speech.stop();
      setIsSpeaking(false);
      stopAnimation();
      return;
    }

    setIsSpeaking(true);

    // Animate the avatar (pulsing effect)
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    ).start();

    Speech.speak(text, {
      language: LANG_MAP[language] || 'en-US',
      pitch: 1.0,
      rate: 0.85, // Slower for better understanding
      onDone: () => {
        setIsSpeaking(false);
        stopAnimation();
      },
      onStopped: () => {
        setIsSpeaking(false);
        stopAnimation();
      },
      onError: () => {
        setIsSpeaking(false);
        stopAnimation();
      },
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity style={styles.assistantBtn} onPress={speak}>
          <Ionicons name={isSpeaking ? 'volume-high' : 'chatbubbles'} size={32} color="#fff" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    zIndex: 999,
  },
  assistantBtn: {
    backgroundColor: '#2E7D32', // Green to stand out
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 8,
  },
});
