import { useSyncExternalStore } from 'react'
import type { Listing } from './api'

export type CartItem = {
  id: string
  title: string
  price: number
  image_url: string
  quantity: number
  artisan?: string
  location?: string
}

const KEY = 'craftgenie_cart_v1'
const listeners = new Set<() => void>()

let items: CartItem[] = read()

function read(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(next: CartItem[]) {
  items = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // storage may be blocked; keep in memory
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, () => items, () => [])
}

export function getCart(): CartItem[] {
  return items
}

export function addToCart(listing: Listing, quantity = 1) {
  const id = String(listing.id)
  const found = items.find((i) => i.id === id)
  if (found) {
    write(items.map((i) => (i.id === id ? { ...i, quantity: i.quantity + quantity } : i)))
  } else {
    write([
      ...items,
      {
        id,
        title: listing.title,
        price: Number(listing.price) || 0,
        image_url: listing.image_url || '',
        quantity,
        artisan: listing.artisan_name || listing.artisan || '',
        location: listing.location || '',
      },
    ])
  }
}

export function setQty(id: string, qty: number) {
  write(items.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, qty) } : i)))
}

export function removeFromCart(id: string) {
  write(items.filter((i) => i.id !== id))
}

export function clearCart() {
  write([])
}

export function formatRupees(amount: number) {
  return '₹' + Math.round(amount).toLocaleString('en-IN')
}
