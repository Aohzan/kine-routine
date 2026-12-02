import { useMemo, useState } from 'preact/hooks';
import { TAG_FAMILIES, type TagFamily } from '../../domain/tags';
import type { Exercise } from '../../domain/types';
import { exercises } from '../../exercises/registry';
import { locale, messages } from '../../i18n';
import { en } from '../../i18n/en';
import { fr } from '../../i18n/fr';
import { filterExercises, type TagSelection } from './filter';

/** Tag values used by at least one exercise, per family: no filter that finds nothing. */
const usedTags = Object.fromEntries(
  TAG_FAMILIES.map((family) => [
    family,
    [...new Set(exercises.flatMap((e) => e.tags[family] as readonly string[]))],
  ]),
) as Record<TagFamily, string[]>;

export interface ExerciseFilter {
  readonly query: string;
  readonly selection: TagSelection;
  /** Matching exercises, sorted by name in the current language. */
  readonly results: Exercise[];
  readonly active: boolean;
  setQuery(query: string): void;
  toggle(family: TagFamily, value: string): void;
  clear(): void;
}

export function useExerciseFilter(): ExerciseFilter {
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState<TagSelection>({});
  const current = locale.value;
  const results = useMemo(
    () =>
      filterExercises(exercises, query, selection, [fr, en]).sort((a, b) =>
        a.name[current].localeCompare(b.name[current], current),
      ),
    [query, selection, current],
  );
  return {
    query,
    selection,
    results,
    active: query !== '' || Object.values(selection).some((tags) => tags.length > 0),
    setQuery,
    toggle: (family, value) => {
      const tags = selection[family] ?? [];
      setSelection({
        ...selection,
        [family]: tags.includes(value) ? tags.filter((tag) => tag !== value) : [...tags, value],
      });
    },
    clear: () => {
      setQuery('');
      setSelection({});
    },
  };
}

/** Search field, tag chips and result count. */
export function ExerciseFilters({ filter }: { filter: ExerciseFilter }) {
  const m = messages.value;
  return (
    <div class="library-tools">
      <label class="search">
        <span class="sr-only">{m.library.search}</span>
        <input
          type="search"
          value={filter.query}
          placeholder={m.library.searchPlaceholder}
          onInput={(event) => filter.setQuery(event.currentTarget.value)}
        />
      </label>
      {TAG_FAMILIES.map((family) => (
        <fieldset key={family} class="filter">
          <legend>{m.tags.families[family]}</legend>
          <div class="chips">
            {usedTags[family].map((value) => (
              <button
                key={value}
                type="button"
                class="chip"
                aria-pressed={filter.selection[family]?.includes(value) ?? false}
                onClick={() => filter.toggle(family, value)}
              >
                {(m.tags[family] as Readonly<Record<string, string>>)[value] ?? value}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <p class="library-count" aria-live="polite">
        {m.library.count(filter.results.length)}
        {filter.active && (
          <button type="button" class="link-button" onClick={filter.clear}>
            {m.library.clear}
          </button>
        )}
      </p>
    </div>
  );
}
