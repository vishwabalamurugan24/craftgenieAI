import { useSyncExternalStore } from 'react'
import type { CartItem } from './cart'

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

let sold: SoldCraft[] = read()

function read(): SoldCraft[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(next: SoldCraft[]) {
  sold = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // keep in memory
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useSold(): SoldCraft[] {
  return useSyncExternalStore(subscribe, () => sold, () => [])
}

export function addSold(items: CartItem[]): void {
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
  write(next)
}
