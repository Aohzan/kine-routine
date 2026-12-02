import { signal } from '@preact/signals';

/** False when the browser blocks the storage (private mode, quota): data then lives until the tab closes. */
export const storageAvailable = signal(true);

const memory = new Map<string, string>();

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
