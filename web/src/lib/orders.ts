import { useSyncExternalStore } from 'react'
import type { CartItem } from './cart'

export type Order = {
  id: string
  createdAt: string
  items: CartItem[]
  total: number
  status: 'Placed' | 'Packed' | 'Shipped' | 'Delivered'
  address?: { name?: string; line1?: string; city?: string; phone?: string }
  payment?: string
}

const KEY = 'craftgenie_orders_v1'
const listeners = new Set<() => void>()

let orders: Order[] = read()

function read(): Order[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(next: Order[]) {
  orders = next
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

export function useOrders(): Order[] {
  return useSyncExternalStore(subscribe, () => orders, () => [])
}

export function placeOrder(items: CartItem[], address?: Order['address'], payment?: string): Order {
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const order: Order = {
    id: 'CG-' + Math.floor(1000 + Math.random() * 9000),
    createdAt: new Date().toISOString(),
    items,
    total,
    status: 'Placed',
    address,
    payment,
  }
  write([order, ...orders])
  return order
}
