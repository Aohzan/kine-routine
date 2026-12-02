import { effect, type Signal, signal } from '@preact/signals';

/** False when the browser blocks the storage (private mode, quota): data then lives until the tab closes. */
export const storageAvailable = signal(true);

const memory = new Map<string, string>();

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

export function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key) ?? memory.get(key);
    return raw === undefined || raw === null ? undefined : JSON.parse(raw);
  } catch {
    storageAvailable.value = false;
    const raw = memory.get(key);
    return raw === undefined ? undefined : JSON.parse(raw);
  }
}

export function writeJson(key: string, value: unknown) {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    localStorage.setItem(key, raw);
  } catch {
    storageAvailable.value = false;
  }
}

/** Saves the signal on every change, and follows the changes made in other tabs. */
export function persist<T>(key: string, state: Signal<T>, parse: (raw: unknown) => T) {
  let fromOtherTab = false;
  const stop = effect(() => {
    const value = state.value;
    if (!fromOtherTab) writeJson(key, value);
  });
  const onStorage = (event: StorageEvent) => {
    if (event.key !== key) return;
    fromOtherTab = true;
    state.value = parse(readJson(key));
    fromOtherTab = false;
  };
  window.addEventListener('storage', onStorage);
  return () => {
    stop();
    window.removeEventListener('storage', onStorage);
  };
}

/**
 * Asks the browser not to evict the data under storage pressure. Some browsers
 * decide alone (Chrome, from the use of the site), Firefox asks the user.
 */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

export async function isPersisted(): Promise<boolean> {
  try {
    return (await navigator.storage?.persisted?.()) ?? false;
  } catch {
    return false;
  }
}
