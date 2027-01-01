import type { DescriptionOption } from './draft'

export const BACKEND_URL =
  ((import.meta.env.VITE_BACKEND_URL as string | undefined) || 'http://127.0.0.1:8000')
    .trim()
    .replace(/[./]+$/, '')

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

const TIMEOUT_STATUS = 408

function networkError(init?: RequestInit) {
  if (init?.signal?.aborted) {
    return new ApiError('The server took too long to answer.', TIMEOUT_STATUS)
  }
  return new ApiError('Could not reach the server. Check your internet connection.', 0)
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  let text: string
  try {
    res = await fetch(`${BACKEND_URL}${path}`, init)
    text = await res.text()
  } catch {
    throw networkError(init)
  }
  let body: any = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }
  if (!res.ok) {
    const detail =
      (body && typeof body === 'object' && (body.detail || body.message)) ||
      (typeof body === 'string' && body) ||
      `Request failed (${res.status})`
    throw new ApiError(String(detail), res.status)
  }
  return body as T
}

export type Listing = {
  id: string
  title: string
  title_local?: string
  language?: string
  description_en?: string
  description_hi?: string
  description_local?: string
  price: number
  image_url?: string
  status?: 'active' | 'draft'
  tags?: string[]
  created_at?: string
  artisan_name?: string
  artisan?: string
  location?: string
}

export function getListings(): Promise<Listing[]> {
  return request<{ listings: Listing[] }>('/api/listings/all').then((r) => r.listings || [])
}

export function getDrafts(): Promise<Listing[]> {
  return request<{ listings: Listing[] }>('/api/listings/drafts').then((r) => r.listings || [])
}

export function getListing(id: string): Promise<Listing> {
  return request<{ listing: Listing }>(`/api/listings/${id}`).then((r) => r.listing)
}

export function deleteListing(id: string): Promise<void> {
  return request<void>(`/api/listings/${id}`, { method: 'DELETE' }).then(() => undefined)
}

export function updateListing(id: string, payload: {
  title?: string
  title_local?: string
  language?: string
  description_en?: string
  description_hi?: string
  description_local?: string
  price?: number
  image_base64?: string
  tags?: string[]
  status?: 'draft' | 'active'
}) {
  return request<{ status: string; listing: Listing }>(`/api/listings/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function suggestPrice(material_cost: number, hours_worked: number, craft_type = 'other') {
  return request<{ suggested_price?: number; price_range?: string; [k: string]: unknown }>(
    '/api/pricing/suggest',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ material_cost, hours_worked, craft_type }),
    },
  )
}

const CLEAN_TIMEOUT_MS = 45000

export async function cleanImage(
  image_base64: string,
  background: 'studio' | 'transparent' | 'ai' = 'studio',
  timeoutMs = CLEAN_TIMEOUT_MS,
) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await request<{ cleaned_image?: string }>('/api/images/clean', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_base64, background }),
      signal: controller.signal,
    })
  } finally {
    window.clearTimeout(timer)
  }
}

export function isTimeout(e: unknown) {
  return e instanceof ApiError && e.status === TIMEOUT_STATUS
}

export function toDescription(file: Blob, filename = 'recording.webm', language = 'auto', craftType = 'other') {
  const form = new FormData()
  form.append('file', file, filename)
  form.append('language', language)
  form.append('craft_type', craftType)
  return request<{
    transcript: string
    detected_language: string
    title: string
    title_local: string
    description_en: string
    description_hi: string
    tags: string[]
    options: DescriptionOption[]
  }>('/api/voice/to-description', { method: 'POST', body: form })
}

export type GuideProduct = {
  title?: string
  price?: number
  description?: string
  artisan?: string
  location?: string
  tags?: string[]
}

export function toGuideProduct(p: Listing): GuideProduct {
  return {
    title: p.title,
    price: p.price,
    description: p.description_en,
    artisan: p.artisan_name || p.artisan,
    location: p.location,
    tags: p.tags,
  }
}

export function askGuide(
  question: string,
  page = 'general',
  language = 'en',
  role = 'seller',
  product?: GuideProduct,
  userName?: string,
) {
  return request<{ answer: string }>('/api/guide/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, page, language, role, product, user_name: userName || undefined }),
  })
}

export function transcribeGuideVoice(blob: Blob, language: string, filename = 'recording.webm') {
  const form = new FormData()
  form.append('file', blob, filename)
  form.append('language', language)
  return request<{ text: string; language?: string }>('/api/vision/transcribe', { method: 'POST', body: form }).then(
    (r) => (r?.text || '').trim(),
  )
}

export function createListing(payload: {
  title: string
  title_local?: string
  language?: string
  description_en: string
  description_hi?: string
  description_local?: string
  price: number
  image_base64: string
  tags?: string[]
  status?: 'draft' | 'active'
}) {
  return request<{ status: string; listing: Listing }>('/api/listings/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
