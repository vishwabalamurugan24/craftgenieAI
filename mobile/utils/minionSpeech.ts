import * as Speech from 'expo-speech';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { BACKEND_URL } from './config';

// Phone speech codes for the fallback voice.
const LANG_SPEECH: Record<string, string> = {
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  bn: 'bn-IN',
  ml: 'ml-IN',
  en: 'en-IN',
};

let player: AudioPlayer | null = null;

export function stopMinionSpeech() {
  try {
    Speech.stop();
  } catch {
    // Nothing is speaking.
  }
  try {
    if (player) player.pause();
  } catch {
    // Player is not ready.
  }
}

// Speak through the backend voice (Sarvam), then fall back to the phone voice.
export async function speakMinion(text: string, lang: string) {
  const clean = text.replace(/\*\*/g, '').trim();
  if (!clean) return;

  stopMinionSpeech();

  try {
    if (!player) {
      await setAudioModeAsync({ playsInSilentMode: true });
      player = createAudioPlayer(null);
    }
    const url = `${BACKEND_URL}/api/tts?text=${encodeURIComponent(clean)}&lang=${encodeURIComponent(lang)}`;
    player.replace({ uri: url });
    player.play();
    return;
  } catch {
    // Fall back to the phone voice below.
  }

  try {
    Speech.speak(clean, {
      language: LANG_SPEECH[lang] || 'en-IN',
      rate: 0.9,
      pitch: 1.05,
    });
  } catch {
    // No voice is available.
  }
}
