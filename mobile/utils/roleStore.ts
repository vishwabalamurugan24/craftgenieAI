import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Role = 'seller' | 'buyer';

// Same storage key as the web app.
const KEY = 'craftgenie_role_v1';

let cachedRole: Role | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function getRole(): Role | null {
  return cachedRole;
}

export function setRole(role: Role) {
  cachedRole = role;
  AsyncStorage.setItem(KEY, role).catch(() => {
    // Storage is not available. Keep the role in memory only.
  });
  notify();
}

export async function loadRole(): Promise<Role | null> {
  try {
    const value = await AsyncStorage.getItem(KEY);
    if (value === 'seller' || value === 'buyer') {
      cachedRole = value;
      notify();
    }
  } catch {
    // Storage is not available.
  }
  return cachedRole;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useRole(): Role | null {
  return useSyncExternalStore(subscribe, getRole, getRole);
}
