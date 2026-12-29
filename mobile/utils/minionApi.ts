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
