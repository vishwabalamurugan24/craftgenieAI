let currentLanguage = 'en';

export function setAppLanguage(code: string) {
  currentLanguage = code || 'en';
}

export function getAppLanguage() {
  return currentLanguage;
}