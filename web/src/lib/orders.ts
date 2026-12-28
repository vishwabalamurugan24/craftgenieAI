import { useSyncExternalStore } from 'react'
import type { CartItem } from './cart'
import { BACKEND_URL } from './api'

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

let orders: Order[] = readLocal()

function readLocal(): Order[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocal(next: Order[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
}

function notify() {
  listeners.forEach((l) => l())
}

function fromBackend(row: any): Order {
  return {
    id: String(row.id),
    createdAt: row.created_at || new Date().toISOString(),
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total) || 0,
    status: (row.status as Order['status']) || 'Placed',
    address: row.address || undefined,
    payment: row.payment || undefined,
  }
}

async function fetchOrders() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/orders`)
    if (!res.ok) return
    const body = await res.json()
    const list = Array.isArray(body?.orders) ? body.orders.map(fromBackend) : []
    orders = list
    writeLocal(list)
    notify()
  } catch {
    // keep local cache
  }
}

// Initial fetch (best effort).
void fetchOrders()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useOrders(): Order[] {
  return useSyncExternalStore(subscribe, () => orders, () => [])
}

export async function placeOrder(
  items: CartItem[],
  address?: Order['address'],
  payment?: string,
): Promise<Order> {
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
  // Optimistic local update.
  orders = [order, ...orders]
  writeLocal(orders)
  notify()
  // Persist to backend.
  try {
    await fetch(`${BACKEND_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: order.id,
        items: order.items,
        total: order.total,
        status: order.status,
        address: order.address,
        payment: order.payment,
      }),
    })
  } catch {
    // keep local
  }
  return order
}