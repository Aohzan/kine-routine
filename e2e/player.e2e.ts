import { expect, type Locator, test } from '@playwright/test';

// Frozen v1 links: like those of src/codec/url.test.ts, they decode forever.
/** "Smoke test": quadriceps, left side only, 2 s of setup then one 3 s hold. */
const SHORT =
  '1.i1YKzs3PTlUoSS0uUdKJjlYqLE1MKcpMTi0o1i0uKUotSc4A0ol5KZl56UB5pQwlHeNYHUMdAx0jIIxWMlTSUcpRigUCAA';
/** Glute bridge, 10 alternate sets per side (20 sets), with a long title. */
const LONG =
  '1.JYlBDoMgEEWvMvlrSOrCe3RPXGAZpyQoZgp3knNwMYl9yXub5_DWLOr3nSkwaW-9hfrxJeaDQiXhI1fyp_brR_nsTZ8F4xwk1cJ21RiEbWKxKW5lHHxhptcyNPM_Dh4GCcvgBg';

/** Quadriceps, hamstrings and piriformis: one 5 s hold each. */
const THREE =
  '1.hY2xCsMwDER_pWhWoCn0T7IZDcaRY0GTuOcY-vlVp3ZquOGGd48LNBWoXvSlSNa0EYdAzx5nWNLahnZAj1S84zbbtjinQnwXHvnKN0-gkZgeJPJBcXXDdz8iYj2xqsHyjtW-f9mWDh3y3vFPFnkD';

/** Phone screens, browser bars excluded. */
const PHONES = [
  { width: 360, height: 640 },
  { width: 375, height: 553 }, // iPhone SE in Safari
  { width: 390, height: 664 }, // iPhone 13 in Safari
  { width: 412, height: 790 },
];

async function box(locator: Locator) {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error(`${locator} is not displayed`);
  return rect;
}

for (const screen of PHONES) {
  test(`timer, controls and figure fit a ${screen.width} × ${screen.height} screen`, async ({
    page,
  }) => {
    await page.setViewportSize(screen);
    await page.goto(`#/p/${LONG}/play`);
    await expect(page.locator('.ring')).toBeVisible();
    for (const part of ['.ring', '.controls', '.player-stage .slides']) {
      const rect = await box(page.locator(part));
      expect(rect.y, part).toBeGreaterThanOrEqual(0);
      expect(rect.y + rect.height, part).toBeLessThanOrEqual(screen.height);
    }
    expect((await box(page.locator('.player-stage .slides'))).height).toBeGreaterThanOrEqual(80);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(screen.width);
  });
}

test('the sets stay on one line that follows the current set', async ({ page }) => {
  await page.goto(`#/p/${LONG}/play`);
  const strip = page.getByRole('list', { name: 'Séries de cet exercice' });
  const sets = strip.getByRole('listitem');
  await expect(sets).toHaveCount(20);
  const rows = await sets.evaluateAll(
    (items) => new Set(items.map((item) => Math.round(item.getBoundingClientRect().top))).size,
  );
  expect(rows).toBe(1);
  await expect(strip).toHaveClass(/more-after/);

  const current = strip.locator('[aria-current]');
  const next = page.getByRole('button', { name: 'Étape suivante' });
  while ((await sets.evaluateAll((items) => items.findIndex((i) => i.ariaCurrent))) < 9) {
    await next.click();
  }
  await expect(strip).toHaveClass(/more-before/);
  await expect(strip).toHaveClass(/more-after/);
  // Once the scroll settled, the current set is inside the visible part of the line.
  await expect
    .poll(async () => {
      const [line, dot] = [await box(strip), await box(current)];
      return dot.x >= line.x && dot.x + dot.width <= line.x + line.width;
    })
    .toBe(true);
});

test('the arrows and the list move between exercises', async ({ page }) => {
  await page.goto(`#/p/${THREE}/play`);
  const nav = page.getByRole('navigation', { name: 'Exercices du programme' });
  const previous = nav.getByRole('button', { name: 'Exercice précédent' });
  const next = nav.getByRole('button', { name: 'Exercice suivant' });
  await expect(nav).toContainText('1/3 · Quadriceps');
  await expect(previous).toBeDisabled();

  await next.click();
  await expect(nav).toContainText('2/3 · Ischio-jambiers');
  await next.click();
  await expect(nav).toContainText('3/3 · Piriforme');
  await expect(next).toBeDisabled();

  await nav.getByRole('button', { name: /Piriforme/ }).click();
  const list = page.getByRole('dialog', { name: 'Exercices du programme' });
  await list.getByRole('button', { name: /Quadriceps/ }).click();
  await expect(list).toBeHidden();
  await expect(nav).toContainText('1/3 · Quadriceps');
});

test('a shared link plays to the end and lands in the history', async ({ page }) => {
  await page.clock.install();
  await page.goto(`#/p/${SHORT}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Smoke test' })).toBeVisible();
  await page.getByRole('link', { name: /Démarrer/ }).click();
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await page.clock.runFor(10_000);
  await expect(page.getByRole('heading', { name: 'Bravo !' })).toBeVisible();

  await page.goto('#/history');
  await expect(page.getByText('Smoke test').first()).toBeVisible();
});
