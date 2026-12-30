import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

// The name the user put in their profile. Used when Genie greets them.
const KEY = 'craftgenie_name_v1';

let currentName = '';
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getProfileName(): string {
  return currentName;
}

export function setProfileName(name: string) {
  const next = (name || '').trim();
  AsyncStorage.setItem(KEY, next).catch(() => {
    // Storage unavailable; keep the name in memory.
  });
  if (next === currentName) return;
  currentName = next;
  emit();
}

// Load the saved name, then refresh it from the signed-in user's profile.
export async function loadProfileName() {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved && saved !== currentName) {
      currentName = saved;
      emit();
    }
  } catch {
    // Storage unavailable.
  }
  try {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return;
    const { data: row } = await supabase.from('profiles').select('name').eq('id', user.id).maybeSingle();
    const meta = (user.user_metadata || {}) as { name?: string };
    const name = ((row as { name?: string } | null)?.name || meta.name || '').trim();
    if (name) setProfileName(name);
  } catch {
    // Offline or profile table not reachable; keep the saved name.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useProfileName(): string {
  return useSyncExternalStore(subscribe, getProfileName, getProfileName);
}
