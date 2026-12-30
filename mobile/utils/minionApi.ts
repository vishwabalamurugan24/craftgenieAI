import { Platform } from 'react-native';
import { BACKEND_URL } from './config';

export type GuideProduct = {
  title?: string;
  title_local?: string;
  price?: number;
  description?: string;
  description_en?: string;
  artisan?: string;
  location?: string;
  tags?: string[];
};

export type AskMinionArgs = {
  question: string;
  page?: string;
  language?: string;
  role?: 'seller' | 'buyer';
  user_name?: string;
  product?: GuideProduct;
  catalog?: GuideProduct[];
};

// Ask the backend Minion guide and return its answer text.
export type MinionReply = { answer: string; fallback: boolean };

const REQUEST_TIMEOUT_MS = 90000;

export async function askMinion(args: AskMinionArgs): Promise<MinionReply> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await requestAnswer(args, controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

async function requestAnswer(args: AskMinionArgs, signal: AbortSignal): Promise<MinionReply> {
  const res = await fetch(`${BACKEND_URL}/api/guide/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      question: args.question,
      page: args.page || 'general',
      language: args.language || 'en',
      role: args.role || 'seller',
      user_name: args.user_name || undefined,
      product: args.product,
      catalog: args.catalog,
    }),
  });
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const detail = typeof data?.detail === 'string' ? data.detail : '';
    throw new Error(detail || `Request failed (${res.status})`);
  }
  const answer = typeof data?.answer === 'string' ? data.answer.trim() : '';
  if (!answer) throw new Error('Empty answer');
  return { answer, fallback: data?.fallback === true };
}

// Turn a voice note from the Genie chat into text, in the selected language.
export async function transcribeGenieAudio(uri: string, language: string): Promise<string> {
  const form = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    const ext = blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm';
    form.append('file', blob, `genie.${ext}`);
  } else {
    // Phones record m4a (AAC). Keep the file name and type in line with the audio.
    const ext = uri.toLowerCase().split('?')[0].split('.').pop();
    const m4a = ext === 'm4a' || ext === 'mp4';
    form.append('file', {
      uri,
      type: m4a ? 'audio/m4a' : 'audio/wav',
      name: m4a ? 'genie.m4a' : 'genie.wav',
    } as any);
  }
  form.append('language', language || 'en');
  const res = await fetch(`${BACKEND_URL}/api/vision/transcribe`, { method: 'POST', body: form });
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const detail = typeof data?.detail === 'string' ? data.detail : '';
    throw new Error(detail || `Request failed (${res.status})`);
  }
  return typeof data?.text === 'string' ? data.text.trim() : '';
}
