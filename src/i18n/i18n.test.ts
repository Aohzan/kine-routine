import { describe, expect, it } from 'vitest';
import { detectLocale } from './index';

describe('detectLocale', () => {
  it('takes the first supported language', () => {
    expect(detectLocale(['de-DE', 'fr-CA', 'en'])).toBe('fr');
    expect(detectLocale(['EN-gb'])).toBe('en');
  });

  it('falls back to English', () => {
    expect(detectLocale(['de', 'es'])).toBe('en');
    expect(detectLocale([])).toBe('en');
  });
});
