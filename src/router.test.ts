import { describe, expect, it } from 'vitest';
import { href, parseHash } from './router';

describe('router', () => {
  it('parses a fragment into segments', () => {
    expect(parseHash('')).toEqual([]);
    expect(parseHash('#/')).toEqual([]);
    expect(parseHash('#/exercises/hamstring-stretch-strap')).toEqual([
      'exercises',
      'hamstring-stretch-strap',
    ]);
    expect(parseHash('#exercises//')).toEqual(['exercises']);
  });

  it('round-trips encoded segments', () => {
    expect(parseHash(href('a b', 'é'))).toEqual(['a b', 'é']);
    expect(parseHash('#/%E0%A4%A')).toEqual(['%E0%A4%A']);
  });
});
