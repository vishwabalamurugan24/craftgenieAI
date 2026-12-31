// Drafts saved on the phone when the network fails. They upload later.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BACKEND_URL } from './config';
import { NetError, fetchWithTimeout } from './net';

export type LocalListingPayload = {
  title: string;
  title_local: string;
  description_en: string;
  description_hi: string;
  description_local: string;
  language: string;
  price: number;
  image_base64: string;
  tags: string[];
  status: 'draft' | 'active';
};

export type LocalDraft = {
  id: string;
  createdAt: string;
  payload: LocalListingPayload;
};

const KEY = 'craftgenie:localDrafts:v1';

export async function getLocalDrafts(): Promise<LocalDraft[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalDrafts(drafts: LocalDraft[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(drafts));
}

export async function saveLocalDraft(payload: LocalListingPayload): Promise<LocalDraft> {
  const draft: LocalDraft = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    payload,
  };
  const drafts = await getLocalDrafts();
  await writeLocalDrafts([draft, ...drafts]);
  return draft;
}

export async function removeLocalDraft(id: string): Promise<void> {
  const drafts = await getLocalDrafts();
  await writeLocalDrafts(drafts.filter((d) => d.id !== id));
}

export async function uploadLocalDraft(draft: LocalDraft): Promise<void> {
  const response = await fetchWithTimeout(
    `${BACKEND_URL}/api/listings/create`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft.payload),
    },
    45000,
  );
  if (!response.ok) {
    let message = '';
    try {
      const data = await response.json();
      if (typeof data?.detail === 'string') message = data.detail;
    } catch {
      // ignore parse error
    }
    throw new Error(message || `Could not upload (${response.status}).`);
  }
}

// Try to upload every draft on the phone.
// Stop on a network error. Skip a draft the server refuses.
export async function syncLocalDrafts(): Promise<void> {
  const drafts = await getLocalDrafts();
  const remaining: LocalDraft[] = [];
  for (let i = 0; i < drafts.length; i += 1) {
    try {
      await uploadLocalDraft(drafts[i]);
    } catch (error) {
      remaining.push(drafts[i]);
      if (error instanceof NetError) {
        remaining.push(...drafts.slice(i + 1));
        break;
      }
    }
  }
  await writeLocalDrafts(remaining);
}
