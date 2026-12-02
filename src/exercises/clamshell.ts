import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

const lying = {
  head: [36, 124],
  arm: far('arm', 50, 134, 36, 140, 24, 132),
  torso: near('torso', 52, 134, 112, 136),
} as const;

export default defineExercise({
  id: 'clamshell',
  name: { fr: 'Coquillage', en: 'Clamshell' },
  target: { fr: 'Côté de la fesse', en: 'Side of the buttock' },
  steps: [
    {
      fr: 'Allongé sur le côté, genoux pliés, talons alignés avec les fesses.',
      en: 'Lie on your side, knees bent, heels in line with the buttocks.',
    },
    {
      fr: 'Pieds collés, ouvrir le genou du dessus vers le plafond.',
      en: 'Feet together, open the top knee towards the ceiling.',
    },
    {
      fr: 'Redescendre lentement, sans laisser le bassin basculer en arrière.',
      en: 'Lower it slowly, without letting the pelvis roll back.',
    },
  ],
  variants: [
    {
      fr: 'Plus difficile : élastique autour des cuisses, au-dessus des genoux.',
      en: 'Harder: band around the thighs, above the knees.',
    },
  ],
  cautions: [
    {
      fr: 'Le mouvement vient de la hanche : le bassin et le dos ne bougent pas.',
      en: 'The movement comes from the hip: the pelvis and the back stay still.',
    },
  ],
  tags: {
    zone: ['glute', 'hip'],
    type: ['strength'],
    position: ['side-lying'],
    equipment: ['none', 'band'],
  },
  unilateral: true,
  defaults: {
    effort: { kind: 'reps', reps: 15, tempo: { up: 2, top: 1, down: 2, bottom: 0 } },
    sets: 3,
    sides: { kind: 'sequential', first: 'left' },
    rest: 30,
    setup: 10,
    switchSide: 10,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND],
      start: {
        head: lying.head,
        limbs: {
          armBelow: lying.arm,
          legBelow: far('leg', 112, 140, 144, 144, 118, 148),
          torso: lying.torso,
          legTop: near('leg', 112, 133, 144, 138, 119, 143),
        },
      },
      end: {
        head: lying.head,
        limbs: {
          armBelow: lying.arm,
          legBelow: far('leg', 112, 140, 144, 144, 118, 148),
          torso: lying.torso,
          legTop: near('leg', 112, 133, 136, 112, 119, 143),
        },
      },
      muscles: [{ limb: 'legTop', from: 0, to: 0.3, offset: -4, kind: 'effort' }],
    },
  ],
});
