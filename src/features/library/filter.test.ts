import { describe, expect, it } from 'vitest';
import { exercises } from '../../exercises/registry';
import { en } from '../../i18n/en';
import { fr } from '../../i18n/fr';
import { filterExercises, normalize } from './filter';

const ids = (query: string, selection = {}) =>
  filterExercises(exercises, query, selection, [fr, en]).map((e) => e.id);

describe('filterExercises', () => {
  it('normalizes accents and case', () => {
    expect(normalize('Élastique')).toBe('elastique');
  });

  it('returns everything without criteria', () => {
    expect(ids('')).toHaveLength(exercises.length);
  });

  it('searches names, targets and tag labels in both languages', () => {
    expect(ids('ischio')).toEqual(['hamstring-stretch-strap']);
    expect(ids('hamstrings')).toEqual(['hamstring-stretch-strap']);
    expect(ids('elastique')).toEqual(['clamshell', 'lateral-band-walk']);
    expect(ids('pont fessier')).toEqual(['glute-bridge-leg-lift']);
  });

  it('combines tag families with AND and values with OR', () => {
    expect(ids('', { type: ['strength'] })).toEqual([
      'clamshell',
      'glute-bridge-leg-lift',
      'lateral-band-walk',
      'straight-leg-raise',
    ]);
    expect(ids('', { type: ['strength'], position: ['standing'] })).toEqual(['lateral-band-walk']);
    expect(ids('', { equipment: ['strap', 'band'] })).toEqual([
      'clamshell',
      'hamstring-stretch-strap',
      'lateral-band-walk',
    ]);
  });
});
