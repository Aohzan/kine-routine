import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

const arm = near('arm', 60, 139, 84, 146, 108, 147);

export default defineExercise({
  id: 'glute-bridge-leg-lift',
  name: { fr: 'Pont fessier, jambe levée', en: 'Glute bridge with leg lift' },
  target: { fr: 'Fessiers et arrière de la cuisse', en: 'Glutes and back of the thigh' },
  steps: [
    {
      fr: 'Allongé sur le dos, genoux pliés, pieds à plat écartés de la largeur du bassin.',
      en: 'Lie on your back, knees bent, feet flat and hip-width apart.',
    },
    {
      fr: 'Serrer les fesses et lever le bassin au plus haut, sans creuser le dos.',
      en: 'Squeeze the buttocks and lift the pelvis as high as you can, without arching the back.',
    },
    {
      fr: "Bassin en l'air, tendre une jambe dans le prolongement du corps et tenir.",
      en: 'Pelvis up, straighten one leg in line with the body and hold.',
    },
    {
      fr: "Reposer le pied, puis lever l'autre jambe.",
      en: 'Put the foot down, then lift the other leg.',
    },
  ],
  variants: [
    {
      fr: 'Plus facile : garder les deux pieds au sol et tenir le pont.',
      en: 'Easier: keep both feet on the floor and hold the bridge.',
    },
  ],
  cautions: [
    {
      fr: 'Le bassin reste horizontal : il ne penche pas du côté de la jambe levée.',
      en: 'The pelvis stays level: it does not drop on the side of the raised leg.',
    },
    {
      fr: 'Arrêter si le bas du dos fait mal.',
      en: 'Stop if the lower back hurts.',
    },
  ],
  tags: { zone: ['glute', 'hip'], type: ['strength'], position: ['lying'], equipment: ['none'] },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 10 },
    sets: 5,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 10,
    switchSide: 3,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND],
      start: {
        head: [42, 134],
        limbs: {
          legFar: far('leg', 118, 141, 143, 106, 160, 146),
          torso: near('torso', 58, 139, 118, 141),
          legNear: near('leg', 118, 141, 148, 108, 168, 146),
          armNear: arm,
        },
      },
      end: {
        head: [42, 134],
        limbs: {
          legFar: far('leg', 114, 113, 154, 104, 165, 146),
          torso: near('torso', 58, 139, 114, 113),
          legNear: near('leg', 114, 113, 152, 95, 190, 77),
          armNear: arm,
        },
      },
      muscles: [
        { limb: 'torso', from: 0.78, to: 1, offset: 5, kind: 'effort' },
        { limb: 'legFar', from: 0.03, to: 0.4, offset: 4, kind: 'effort' },
      ],
    },
  ],
});
