import { useSyncExternalStore } from 'react'
import type { CartItem } from './cart'
import { BACKEND_URL } from './api'

export type SoldCraft = {
  id: string
  title: string
  price: number
  image_url?: string
  quantity: number
  soldAt: string
}

const KEY = 'craftgenie_sold_v1'
const listeners = new Set<() => void>()

let sold: SoldCraft[] = readLocal()

function readLocal(): SoldCraft[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocal(next: SoldCraft[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
}

function notify() {
  listeners.forEach((l) => l())
}

function fromBackend(row: any): SoldCraft {
  return {
    id: String(row.listing_id || row.id || ''),
    title: row.title || '',
    price: Number(row.price) || 0,
    image_url: row.image_url || '',
    quantity: Number(row.quantity) || 1,
    soldAt: row.sold_at || new Date().toISOString(),
  }
}

async function fetchSold() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/sold`)
    if (!res.ok) return
    const body = await res.json()
    const list = Array.isArray(body?.sold) ? body.sold.map(fromBackend) : []
    sold = list
    writeLocal(list)
    notify()
  } catch {
    // keep local cache
  }
}

void fetchSold()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useSold(): SoldCraft[] {
  return useSyncExternalStore(subscribe, () => sold, () => [])
}

export async function addSold(items: CartItem[]): Promise<void> {
  const now = new Date().toISOString()
  const next = [
    ...items.map((it) => ({
      id: it.id,
      title: it.title,
      price: it.price,
      image_url: it.image_url,
      quantity: it.quantity,
      soldAt: now,
    })),
    ...sold,
  ]
  sold = next
  writeLocal(sold)
  notify()
  // Persist to backend.
  for (const it of items) {
    try {
      await fetch(`${BACKEND_URL}/api/sold`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listing_id: it.id,
          title: it.title,
          price: it.price,
          image_url: it.image_url,
          quantity: it.quantity,
        }),
      })
    } catch {
      // keep local
    }
  }
}