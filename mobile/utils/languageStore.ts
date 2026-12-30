import AsyncStorage from '@react-native-async-storage/async-storage';

type Listener = () => void;

// Same key as the web app.
const KEY = 'craftgenie_lang_v2';

let currentLanguage = 'en';
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function setAppLanguage(code: string) {
  const next = code || 'en';
  AsyncStorage.setItem(KEY, next).catch(() => {
    // Storage unavailable; keep the language in memory.
  });
  if (next === currentLanguage) return;
  currentLanguage = next;
  emit();
}

export function getAppLanguage() {
  return currentLanguage;
}

// Load the saved language at app start.
export async function loadLanguage() {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved && saved !== currentLanguage) {
      currentLanguage = saved;
      emit();
    }
  } catch {
    // Storage unavailable; use the default.
  }
}

// Screens subscribe with useStrings() so they re-render when the language changes.
export function subscribeAppLanguage(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
