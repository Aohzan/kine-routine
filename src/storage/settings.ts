import { effect, signal } from '@preact/signals';
import type { Locale } from '../domain/types';

export interface Settings {
  readonly locale: Locale | 'auto';
  readonly theme: 'auto' | 'light' | 'dark';
  readonly beeps: boolean;
  readonly voice: boolean;
}

const KEY = 'kine-routine:v1:settings';
const DEFAULTS: Settings = { locale: 'auto', theme: 'auto', beeps: true, voice: true };

function load(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    return {
      locale: raw.locale === 'fr' || raw.locale === 'en' ? raw.locale : DEFAULTS.locale,
      theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : DEFAULTS.theme,
      beeps: typeof raw.beeps === 'boolean' ? raw.beeps : DEFAULTS.beeps,
      voice: typeof raw.voice === 'boolean' ? raw.voice : DEFAULTS.voice,
    };
  } catch {
    // Storage blocked (private mode) or corrupted: use the defaults.
    return DEFAULTS;
  }
}

export const settings = signal<Settings>(typeof localStorage === 'undefined' ? DEFAULTS : load());

export function updateSettings(change: Partial<Settings>) {
  settings.value = { ...settings.value, ...change };
}

/** Saves the settings on every change. */
export function persistSettings() {
  return effect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings.value));
    } catch {
      // Not saved: the settings still apply to this visit.
    }
  });
}
