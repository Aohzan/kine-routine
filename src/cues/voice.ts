import type { Locale } from '../domain/types';

const LANG: Record<Locale, string> = { fr: 'fr-FR', en: 'en-US' };

const supported = () => typeof speechSynthesis !== 'undefined';

/** Speaks a sentence in the language of the interface, cutting the previous one. */
export function say(text: string, locale: Locale) {
  if (!supported()) return;
  try {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANG[locale];
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(locale));
    if (voice) utterance.voice = voice;
    utterance.rate = 1.05;
    speechSynthesis.speak(utterance);
  } catch {
    // Speech is a convenience: never break the timer for it.
  }
}

export function stopVoice() {
  if (supported()) speechSynthesis.cancel();
}
