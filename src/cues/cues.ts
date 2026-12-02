import type { Exercise } from '../domain/types';
import type { PlayerEvent } from '../engine/player';
import { locale, localize, messages } from '../i18n';
import { settings } from '../storage/settings';
import { beep } from './audio';
import { say } from './voice';

/** Beeps and voice for the events of the player, following the settings. */
export function playCue(event: PlayerEvent, exerciseOf: (item: number) => Exercise | undefined) {
  const { beeps, voice } = settings.value;
  const m = messages.value;
  const speak = (text: string) => voice && say(text, locale.value);
  const tone = (frequency: number, seconds: number) => beeps && beep(frequency, seconds);

  if (event.type === 'finish') {
    tone(660, 0.2);
    setTimeout(() => tone(880, 0.2), 250);
    setTimeout(() => tone(1100, 0.5), 500);
    speak(m.voice.finish);
    return;
  }
  const { step } = event;
  if (event.type === 'second') {
    const counted = step.kind === 'hold' || step.kind === 'reps';
    if (counted && event.remaining <= 3 && event.remaining > 0) tone(660, 0.12);
    return;
  }
  if (event.late) return;
  switch (step.kind) {
    case 'setup': {
      const exercise = exerciseOf(step.item);
      tone(520, 0.25);
      speak(m.voice.setup(exercise ? localize(exercise.name) : '', step.side));
      return;
    }
    case 'switch':
      tone(520, 0.25);
      speak(m.voice.switch(step.side));
      return;
    case 'rest':
      tone(520, 0.25);
      speak(m.voice.rest);
      return;
    case 'hold':
      tone(880, 0.45);
      speak(m.voice.hold);
      return;
    case 'reps':
      tone(880, 0.45);
      speak(m.voice.reps(step.reps ?? 0));
      return;
    case 'manual':
      tone(880, 0.45);
      speak(m.voice.manual(step.reps ?? 0));
      return;
  }
}
