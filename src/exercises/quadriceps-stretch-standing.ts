import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

export default defineExercise({
  id: 'quadriceps-stretch-standing',
  name: { fr: 'Quadriceps', en: 'Quadriceps' },
  target: { fr: 'Devant de la cuisse', en: 'Front of the thigh' },
  steps: [
    { fr: 'Debout, une main au mur.', en: 'Stand with one hand on a wall.' },
    {
      fr: 'Attraper la cheville, amener le talon vers la fesse, genoux côte à côte.',
      en: 'Hold your ankle and bring the heel towards the buttock, knees side by side.',
    },
    {
      fr: "Rentrer le ventre et serrer la fesse : le bassin bascule vers l'arrière et l'étirement augmente.",
      en: 'Pull your belly in and squeeze the buttock: the pelvis tilts back and the stretch increases.',
    },
  ],
  variants: [
    {
      fr: 'Si le genou tire : version fente, genou arrière posé sur un coussin, avancer le bassin.',
      en: 'If the knee pulls: lunge version, back knee on a cushion, move the pelvis forward.',
    },
  ],
  cautions: [
    {
      fr: 'Tension modérée dans la cuisse, rien dans le genou.',
      en: 'Moderate tension in the thigh, nothing in the knee.',
    },
  ],
  tags: { zone: ['thigh', 'knee'], type: ['stretch'], position: ['standing'], equipment: ['wall'] },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 10,
    switchSide: 6,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND, { type: 'wall', at: [188, 16], size: [10, 134] }],
      end: {
        head: [124, 26],
        limbs: {
          legFar: far('leg', 121, 86, 123, 118, 123, 147, 138, 148),
          armFar: far('arm', 123, 48, 152, 55, 184, 57),
          torso: near('torso', 122, 44, 121, 86),
          legNear: near('leg', 119, 87, 115, 120, 100, 96),
          armNear: near('arm', 121, 48, 108, 72, 101, 95),
        },
      },
      muscles: [{ limb: 'legNear', from: 0.05, to: 0.47, kind: 'stretch' }],
    },
    {
      kind: 'front',
      props: [GROUND, { type: 'wall', at: [34, 16], size: [10, 134] }],
      end: {
        head: [120, 22],
        limbs: {
          armFar: far('arm', 104, 44, 78, 48, 48, 50),
          shinBent: far('leg', 129, 120, 131, 98),
          spine: near('torso', 120, 34, 120, 88),
          shoulders: near('torso', 104, 44, 136, 44),
          hips: near('torso', 110, 88, 130, 88),
          legStanding: near('leg', 112, 88, 112, 118, 112, 148),
          legBent: near('leg', 128, 88, 129, 120),
          armNear: near('arm', 136, 44, 144, 72, 134, 100),
        },
      },
      muscles: [{ limb: 'legBent', from: 0.125, to: 0.875, kind: 'stretch' }],
    },
  ],
});
