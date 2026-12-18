import type { Store } from "./types";

/**
 * Demo persistence: the admin saves the edited store in localStorage so the
 * customer menu reflects the changes. Replaced by the database later.
 */
const key = (slug: string) => `store:${slug}`;

export function loadStoreOverride(slug: string): Store | null {
  try {
    const raw = localStorage.getItem(key(slug));
    return raw ? (JSON.parse(raw) as Store) : null;
  } catch {
    return null;
  }
}

export function saveStoreOverride(store: Store) {
  localStorage.setItem(key(store.slug), JSON.stringify(store));
}

export function clearStoreOverride(slug: string) {
  localStorage.removeItem(key(slug));
}
