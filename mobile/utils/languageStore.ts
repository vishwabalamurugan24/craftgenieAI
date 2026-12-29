type Listener = () => void;

let currentLanguage = 'en';
const listeners = new Set<Listener>();

export function setAppLanguage(code: string) {
  const next = code || 'en';
  if (next === currentLanguage) return;
  currentLanguage = next;
  listeners.forEach((listener) => listener());
}

export function getAppLanguage() {
  return currentLanguage;
}

// Screens subscribe with useStrings() so they re-render when the language changes.
export function subscribeAppLanguage(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
