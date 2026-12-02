# Contributing

Thanks for helping! Exercises are the most useful contribution: each one is a
TypeScript file in [`src/exercises/`](src/exercises/), discovered
automatically and checked when the site is built.

## Set up

```sh
mise install
mise run install   # npm dependencies and git hooks
mise run dev       # http://localhost:5173/kine-routine/
```

## Add an exercise

1. Copy [`src/exercises/_template.ts`](src/exercises/_template.ts) to
   `src/exercises/<id>.ts`. The id is in English kebab-case and equals the
   file name, for example `calf-stretch-wall`.
2. Fill the texts in French and English: name, target area, steps, and
   optionally variants and cautions. Keep steps short, one movement each.
3. Pick the tags among the values of
   [`src/domain/tags.ts`](src/domain/tags.ts). A new value also needs its
   labels in [`src/i18n/fr.ts`](src/i18n/fr.ts) and
   [`src/i18n/en.ts`](src/i18n/en.ts).
4. Set the suggested settings (`defaults`): hold or repetitions, sets, sides,
   rest, setup and side change, in seconds.
5. Draw the views (see below) in the pose workshop.
6. Run `mise run test`, then open a pull request titled
   `feat(exercises): add <name>`.

An exercise id never changes once published, because shared links contain it.
To rename one, change the id and keep the former one in `aliases`.

## Draw the figures

A view is a stick figure in a 240 × 160 box, y pointing down, the floor at
y = 151. Open `#/dev/poses` on the dev server: it draws every view over a grid
and shows the coordinates under the pointer.

- `head`: centre of the head (radius 11).
- `limbs`: named polylines, from the body outwards, built with
  `near(part, x1, y1, x2, y2, …)` (full ink) or `far(…)` (grey, behind).
  `part` is `torso`, `leg`, `arm`, `strap` or `band`.
- `muscles`: the red line along a limb, between two fractions of its length
  (`from`, `to`, 0 to 1), shifted sideways with `offset`. `kind` is `stretch`
  for a stretch and `effort` for strengthening.
- `props`: floor (`GROUND`), mat and torso seen from above (`MAT`,
  `TOP_TORSO`), wall, arrow, red dot on a pressure point, foot.
- `start` (optional): starting position of the movement. The app animates
  from `start` to `end`, so both poses need the same limbs with the same
  number of points; the build checks it.

Copy the conventions of the existing exercises: lying figures have the head on
the left, standing ones face right in profile.

## Licenses

By contributing, you agree to publish the code under the [MIT license](LICENSE)
and the exercise texts and figures under
[CC BY-NC-SA 4.0](LICENSE-CONTENT.md).

## Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/),
checked by a git hook: `feat` and `fix` release and deploy the site.
