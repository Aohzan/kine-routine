import { computed } from '@preact/signals';
import type { Locale, Localized } from '../domain/types';
import { settings } from '../storage/settings';
import { en } from './en';
import { fr } from './fr';

/** Same shape as the French dictionary, with any text. */
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => string
    ? (...args: A) => string
    : { readonly [K in keyof T]: Widen<T[K]> };

export type Messages = Widen<typeof fr>;

const dictionaries: Record<Locale, Messages> = { fr, en };

export const LOCALES: readonly Locale[] = ['fr', 'en'];

/** First supported language of the browser, English otherwise. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.toLowerCase().split('-')[0];
    if (base === 'fr' || base === 'en') return base;
  }
  return 'en';
}

export const locale = computed<Locale>(() =>
  settings.value.locale === 'auto'
    ? detectLocale(typeof navigator === 'undefined' ? [] : navigator.languages)
    : settings.value.locale,
);

/** Dictionary of the current language; reading it in a component re-renders it on change. */
export const messages = computed(() => dictionaries[locale.value]);

/** Text of a bilingual field in the current language. */
export const localize = (text: Localized) => text[locale.value];
