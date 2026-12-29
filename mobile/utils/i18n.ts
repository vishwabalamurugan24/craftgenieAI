import { useSyncExternalStore } from 'react';
import { TRANSLATIONS, type LangCode } from './translations';
import { getAppLanguage, subscribeAppLanguage } from './languageStore';

export type Strings = Record<string, string>;

// Get the strings for a language code. Falls back to English for unknown codes.
export function getStrings(lang?: string): Strings {
  return TRANSLATIONS[lang as LangCode] || TRANSLATIONS.en;
}

// Use the strings for the current app language. Re-renders when the language changes.
export function useStrings(): Strings {
  const lang = useSyncExternalStore(subscribeAppLanguage, getAppLanguage);
  return getStrings(lang);
}
