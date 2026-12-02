import { defineExercise } from './define';
import { far, GROUND, MAT, near, TOP_TORSO } from './shared/figure';

export default defineExercise({
  id: 'hamstring-stretch-strap',
  name: { fr: 'Ischio-jambiers', en: 'Hamstrings' },
  target: { fr: 'Arrière de la cuisse', en: 'Back of the thigh' },
  steps: [
    {
      fr: 'Allongé sur le dos, serviette ou sangle sous le pied.',
      en: 'Lie on your back with a towel or strap under the foot.',
    },
    {
      fr: "Monter la jambe tendue jusqu'à sentir la tension derrière la cuisse.",
      en: 'Raise the straight leg until you feel tension at the back of the thigh.',
    },
    {
      fr: "L'autre jambe reste à plat au sol, le dos collé au sol.",
      en: 'The other leg stays flat on the floor, back pressed to the floor.',
    },
  ],
  variants: [
    {
      fr: "Le genou peut rester très légèrement fléchi s'il tire derrière.",
      en: 'The knee may stay very slightly bent if it pulls behind.',
    },
  ],
  tags: { zone: ['thigh', 'knee'], type: ['stretch'], position: ['lying'], equipment: ['strap'] },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 12,
    switchSide: 6,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND],
      end: {
        head: [42, 134],
        limbs: {
          legFar: far('leg', 120, 141, 160, 142, 198, 142, 202, 131),
          strap: near('strap', 100, 112, 165, 66),
          torso: near('torso', 58, 139, 120, 141),
          legNear: near('leg', 120, 141, 140, 105, 160, 70, 170, 66),
          armNear: near('arm', 60, 138, 82, 122, 100, 112),
        },
      },
      muscles: [{ limb: 'legNear', from: 0.07, to: 0.4, kind: 'stretch' }],
    },
    {
      kind: 'top',
      props: [MAT, TOP_TORSO, { type: 'foot', at: { limb: 'legNear', t: 1 }, r: 6 }],
      end: {
        head: [36, 80],
        limbs: {
          legFar: far('leg', 118, 72, 160, 70, 200, 70),
          strapLeft: near('strap', 100, 64, 150, 92),
          strapRight: near('strap', 100, 96, 150, 92),
          legNear: near('leg', 118, 88, 134, 90, 150, 92),
          armLeft: near('arm', 58, 70, 80, 62, 100, 64),
          armRight: near('arm', 58, 90, 80, 98, 100, 96),
        },
      },
      muscles: [{ limb: 'legNear', from: 0.06, to: 0.43, kind: 'stretch' }],
    },
  ],
});
