# AGENTS.md

Static web app (Vite, TypeScript, Preact) published on GitHub Pages at
`https://aohzan.github.io/kine-routine/`: build a physiotherapy exercise
program, share it by link or QR code, follow it with a guided timer. No server.
The roadmap is in the [README](README.md).

## Layout

| Path | Content |
| --- | --- |
| `src/main.tsx`, `src/app.tsx`, `src/router.ts` | Bootstrap, routes of the fragment (`#/exercises/<id>`, `#/p/<payload>`, `#/p/<payload>/play`, `#/new`, `#/edit/<payload>`, `#/programs`, `#/history`) |
| `src/domain/` | Types, tag values, Valibot schemas (with a compile-time check against the types) |
| `src/exercises/<id>.ts` | One exercise per file, loaded by `registry.ts` with `import.meta.glob`; `_template.ts` is the model |
| `src/exercises/validate.ts` | Checks beyond the types (file name, interpolable poses, viewBox); `registry.test.ts` runs it in the build |
| `src/codec/` | Program links: `v1.ts` (tuple format, frozen), `url.ts` (version, deflate-raw, base64url, validation) |
| `src/engine/` | Pure timer logic: side sequence, steps of a session, stages, player state machine (injected clock) |
| `src/cues/` | Beeps (Web Audio), voice (speechSynthesis), screen wake lock |
| `src/figure/` | SVG figures: geometry, `Figure`, `Slideshow` |
| `src/i18n/` | `fr.ts` (reference), `en.ts` (same keys, checked by tsc), `format.ts` |
| `src/features/` | Pages: home (sample and recent programs), library and exercise sheet, builder, program overview, player (with the session recorder), my programs, history (streak, chart, backup), share and QR code, pose workshop (`#/dev/poses`, dev server only) |
| `src/ui/` | Shell: header (icon navigation), footer (language and theme preferences, install link), icons, toast, confetti |
| `src/test/programs.ts` | Reference programs of the tests, including the prototype session (56 steps, 1030 s) |
| `src/storage/` | `localStorage` with an in-memory fallback and cross-tab sync (`local.ts`): settings, saved programs (`programs.ts`, saved at the first session), sessions (`history.ts`), JSON export and import (`backup.ts`) |
| `e2e/*.e2e.ts`, `playwright.config.ts`, `compose.yaml` | Playwright tests on the built site (Chromium and WebKit phones), run in the official Playwright image at the version of `@playwright/test` |
| `index.html`, `vite.config.ts` | Entry page (with the CSP), base path `/kine-routine/` |
| `public/` | Favicon, web app manifest, icons (PNG rendered by `scripts/icons.sh`) |
| `docs/screenshots/` | README screenshots: phone (390 × 844 at 2×), English, WebP |
| `scripts/release.sh` | Writes the released version in `package.json` |

Add a row here when a directory lands.

## Conventions

- Code, comments, README and commits in English.
- Every user-facing text exists in French and English; exercise texts are
  `{ fr, en }` objects.
- An exercise `id` never changes once published: shared links hold it. Rename
  through `aliases`.
- A shared link holds every value of the program explicitly, never "the default
  of the exercise": changing a default must not alter a program already sent.
- The link format is versioned (`#/p/<version>.<payload>`): a change to the
  format adds a version and a migration, and old links keep decoding. Never
  edit `src/codec/v1.ts` nor the frozen links of `src/codec/url.test.ts`.
- Title and notes of a program come from links anyone can craft: render them as
  text, never as HTML. The QR code is drawn from the module matrix of `uqr`, not
  from an SVG string.
- The builder rewrites its own fragment with `history.replaceState` (debounced:
  Safari throttles it); pages keyed on `navigation` remount on a real
  fragment change.
- Chart colours are the `--chart-*` tokens, checked for colour-blind
  separation and contrast in both themes; check new ones the same way.
- No resource loaded from another origin at runtime (fonts are self-hosted): the
  app must work offline and leak nothing.
- `npm run build` runs `vitest run src/exercises` before `vite build`: an
  invalid exercise fails the build. Adding an exercise is described in
  `CONTRIBUTING.md`.
- Licenses: code under MIT (`LICENSE`), exercise texts and figures under
  CC BY-NC-SA 4.0 (`LICENSE-CONTENT.md`).
- `.npmrc` sets `ignore-scripts=true`: a dependency that needs an install script
  has to be justified.

## Commands

Tools come from `mise.toml` (no version younger than 7 days).

- `mise run install`, then `mise run dev`.
- `mise run lint`: prek hooks (Biome, tsc, Vitest, codespell, yamllint,
  markdownlint, zizmor). `mise run test`: Vitest. `mise run build`: `dist/`.
- `mise run e2e`: Playwright through `docker-compose` (Podman with
  `DOCKER_HOST` works). A layout rule that matters on phones (the player fits
  the screen) gets a test there.

## Releases and deployment

Conventional Commits are required (checked by `committed`). On `main`,
`release.yml` runs semantic-release (`CHANGELOG.md`, version in `package.json`,
tag `vX.Y.Z`), then builds that tag and deploys it to GitHub Pages. Only `feat`
and `fix` release, so only they deploy; run the workflow by hand to redeploy
without a release.
