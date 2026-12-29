// Current product and shop catalog, shared with the Minion guide.
import { useSyncExternalStore } from 'react';

export type MinionStore = {
  product: any | null;
  listings: any[];
};

let snapshot: MinionStore = { product: null, listings: [] };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function setMinionProduct(product: any | null) {
  if (snapshot.product === product) return;
  snapshot = { ...snapshot, product };
  emit();
}

export function setMinionListings(listings: any[]) {
  if (snapshot.listings === listings) return;
  snapshot = { ...snapshot, listings };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMinionStore(): MinionStore {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}
