export type DescriptionOption = {
  style: string
  en: string
  hi: string
  tags: string[]
}

export type Draft = {
  photo?: string
  transcript?: string
  language?: string
  options?: DescriptionOption[]
  selectedIndex?: number
  cleanedDescription?: string
  price?: number
  title?: string
}

const KEY = 'craftgenie_draft_v1'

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
    // Photo may be too large for storage; keep in memory is not needed for navigation.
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
