export type DescriptionOption = {
  style: string
  title?: string
  title_local?: string
  text?: string
  en: string
  hi: string
  tags: string[]
}

export type Draft = {
  listingId?: string
  photo?: string
  transcript?: string
  language?: string
  options?: DescriptionOption[]
  selectedIndex?: number
  cleanedDescription?: string
  description_local?: string
  price?: number
  title?: string
  title_local?: string
}

const KEY = 'craftgenie_draft_v1'

// Compress a data-URL photo to a smaller JPEG so it fits in sessionStorage.
export async function compressPhoto(dataUrl: string, maxDim = 1024, quality = 0.72): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return dataUrl
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      try {
        let w = img.naturalWidth || img.width
        let h = img.naturalHeight || img.height
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h)
          w = Math.round(w * scale)
          h = Math.round(h * scale)
        }
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) { resolve(dataUrl); return }
        ctx.drawImage(img, 0, 0, w, h)
        const out = canvas.toDataURL('image/jpeg', quality)
        resolve(out.length < dataUrl.length ? out : dataUrl)
      } catch {
        resolve(dataUrl)
      }
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

export function getDraft(): Draft {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Draft) : {}
  } catch {
    return {}
  }
}

export function setDraft(patch: Partial<Draft>) {
  const next = { ...getDraft(), ...patch }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // If quota exceeded, drop the photo and retry so other fields survive.
    try {
      const withoutPhoto = { ...next, photo: undefined }
      sessionStorage.setItem(KEY, JSON.stringify(withoutPhoto))
    } catch {
      // ignore
    }
  }
  return next
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}