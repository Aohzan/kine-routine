import { effect, signal } from '@preact/signals';
import type { Locale } from '../domain/types';
import { readJson, writeJson } from './local';

export interface Settings {
  readonly locale: Locale | 'auto';
  readonly theme: 'auto' | 'light' | 'dark';
  readonly beeps: boolean;
  readonly voice: boolean;
}

const KEY = 'kine-routine:v1:settings';
const DEFAULTS: Settings = { locale: 'auto', theme: 'auto', beeps: true, voice: true };

function load(): Settings {
  const raw = (readJson(KEY) ?? {}) as Partial<Settings>;
  return {
    locale: raw.locale === 'fr' || raw.locale === 'en' ? raw.locale : DEFAULTS.locale,
    theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : DEFAULTS.theme,
    beeps: typeof raw.beeps === 'boolean' ? raw.beeps : DEFAULTS.beeps,
    voice: typeof raw.voice === 'boolean' ? raw.voice : DEFAULTS.voice,
  };
}

export const settings = signal<Settings>(typeof localStorage === 'undefined' ? DEFAULTS : load());

export function updateSettings(change: Partial<Settings>) {
  settings.value = { ...settings.value, ...change };
}

/** Saves the settings on every change. */
export function persistSettings() {
  return effect(() => writeJson(KEY, settings.value));
}
