import type { Program, ProgramItem } from '../domain/types';

const stretch = (exercise: string, setup: number): ProgramItem => ({
  exercise,
  effort: { kind: 'hold', seconds: 30 },
  sets: 3,
  sides: { kind: 'alternate', first: 'left', extra: { side: 'left', sets: 1 } },
  rest: 0,
  setup,
  switchSide: 6,
  stages: [{ seconds: 40 }],
});

/** The program of the prototype: 4 stretches, L R L R L R L, 30 s then 40 s from 15/12. */
export const PROTOTYPE: Program = {
  title: 'Étirements genou',
  notes: 'Tension modérée, 4-5 sur 10. Pas d’à-coups.',
  lang: 'fr',
  items: [
    stretch('quadriceps-stretch-standing', 10),
    stretch('hamstring-stretch-strap', 12),
    stretch('gluteus-medius-stretch-supine', 12),
    stretch('piriformis-stretch-figure-four', 12),
  ],
  stages: [{ label: 'Sem. 3-6', start: { kind: 'date', date: '2026-12-15' } }],
  schedule: { days: [0, 1, 2, 3, 4, 5, 6], time: '19:30' },
};

/** Every field of the format at least once. */
export const FULL: Program = {
  title: 'Full',
  notes: 'Notes',
  lang: 'en',
  items: [
    {
      exercise: 'glute-bridge-leg-lift',
      effort: { kind: 'reps', reps: 10, tempo: { up: 2, top: 1, down: 2, bottom: 0 } },
      sets: 2,
      sides: { kind: 'sequential', first: 'right', extra: { side: 'left', sets: 2 } },
      rest: 15,
      setup: 8,
      switchSide: 4,
      note: 'Slowly',
      stages: [null, { reps: 12, sets: 3 }],
    },
    {
      exercise: 'lateral-band-walk',
      effort: { kind: 'reps', reps: 5, tempo: null },
      sets: 1,
      rest: 30,
      setup: 10,
      switchSide: 0,
    },
    {
      exercise: 'hamstring-stretch-strap',
      effort: { kind: 'hold', seconds: 45 },
      sets: 2,
      sides: { kind: 'single', side: 'left' },
      rest: 5,
      setup: 0,
      switchSide: 0,
    },
  ],
  stages: [
    { start: { kind: 'day', day: 14 } },
    { label: 'Last', start: { kind: 'date', date: '2027-01-10' } },
  ],
  schedule: { days: [1, 3, 5] },
};
