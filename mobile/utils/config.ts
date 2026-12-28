// One place for the backend address.
// Set EXPO_PUBLIC_BACKEND_URL in mobile/.env to change it without editing code.
// Example: EXPO_PUBLIC_BACKEND_URL=http://192.168.1.20:8000

const FALLBACK_URL = 'http://192.168.137.223:8000';

export const BACKEND_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL?.replace(/\/$/, '') || FALLBACK_URL;
