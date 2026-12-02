import type { Locale, Program, ProgramItem } from '../../domain/types';
import { getExercise } from '../../exercises/registry';

const EXERCISES = [
  'quadriceps-stretch-standing',
  'hamstring-stretch-strap',
  'gluteus-medius-stretch-supine',
  'piriformis-stretch-figure-four',
  'glute-bridge-leg-lift',
  'lateral-band-walk',
];

const TEXTS: Record<Locale, Pick<Program, 'title' | 'notes'>> = {
  fr: {
    title: 'Exemple : hanches et cuisses',
    notes: 'Tension modérée, jamais de douleur. Respirer lentement, sans à-coups.',
  },
  en: {
    title: 'Sample: hips and thighs',
    notes: 'Moderate tension, never pain. Breathe slowly, no jerky movements.',
  },
};

/** Sample program: every exercise with its suggested settings. */
export function sampleProgram(locale: Locale): Program {
  const items = EXERCISES.flatMap((id): ProgramItem[] => {
    const exercise = getExercise(id);
    return exercise ? [{ exercise: id, ...exercise.defaults }] : [];
  });
  return { ...TEXTS[locale], lang: locale, items };
}
