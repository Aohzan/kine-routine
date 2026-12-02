import { TAG_FAMILIES, type TagFamily } from '../../domain/tags';
import type { Exercise, Locale } from '../../domain/types';
import type { Messages } from '../../i18n';

export type TagSelection = { readonly [F in TagFamily]?: readonly string[] };

/** Lower case, without accents, so that "genou" finds "Genou" and "elastique" finds "Élastique". */
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

function searchText(exercise: Exercise, dictionaries: readonly Messages[]): string {
  const texts: string[] = [exercise.id];
  for (const locale of ['fr', 'en'] as const satisfies readonly Locale[]) {
    texts.push(exercise.name[locale], exercise.target[locale]);
  }
  for (const m of dictionaries) {
    for (const family of TAG_FAMILIES) {
      const labels = m.tags[family] as Readonly<Record<string, string>>;
      for (const value of exercise.tags[family]) texts.push(labels[value] ?? value);
    }
  }
  return normalize(texts.join(' '));
}

/**
 * Exercises matching every word of the query, in both languages, and the tags:
 * all families must match (AND), any value within a family (OR).
 */
export function filterExercises(
  exercises: readonly Exercise[],
  query: string,
  selection: TagSelection,
  dictionaries: readonly Messages[],
): Exercise[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return exercises.filter((exercise) => {
    for (const family of TAG_FAMILIES) {
      const wanted = selection[family];
      if (
        wanted &&
        wanted.length > 0 &&
        !wanted.some((tag) => (exercise.tags[family] as readonly string[]).includes(tag))
      ) {
        return false;
      }
    }
    if (words.length === 0) return true;
    const text = searchText(exercise, dictionaries);
    return words.every((word) => text.includes(word));
  });
}
