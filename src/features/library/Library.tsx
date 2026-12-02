import { useMemo, useState } from 'preact/hooks';
import { TAG_FAMILIES, type TagFamily } from '../../domain/tags';
import { exercises } from '../../exercises/registry';
import { Figure } from '../../figure/Figure';
import { locale, localize, messages } from '../../i18n';
import { en } from '../../i18n/en';
import { fr } from '../../i18n/fr';
import { href } from '../../router';
import { filterExercises, type TagSelection } from './filter';
import { TagList } from './TagList';

/** Tag values used by at least one exercise, per family: no filter that finds nothing. */
const usedTags = Object.fromEntries(
  TAG_FAMILIES.map((family) => [
    family,
    [...new Set(exercises.flatMap((e) => e.tags[family] as readonly string[]))],
  ]),
) as Record<TagFamily, string[]>;

export function Library() {
  const m = messages.value;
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
  const hasFilters = query !== '' || Object.values(selection).some((tags) => tags.length > 0);

  const toggle = (family: TagFamily, value: string) => {
    const current = selection[family] ?? [];
    setSelection({
      ...selection,
      [family]: current.includes(value)
        ? current.filter((tag) => tag !== value)
        : [...current, value],
    });
  };

  return (
    <main id="main" class="page library">
      <h1>{m.library.title}</h1>
      <div class="library-tools">
        <label class="search">
          <span class="sr-only">{m.library.search}</span>
          <input
            type="search"
            value={query}
            placeholder={m.library.searchPlaceholder}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
        {TAG_FAMILIES.map((family) => (
          <fieldset key={family} class="filter">
            <legend>{m.tags.families[family]}</legend>
            {usedTags[family].map((value) => (
              <button
                key={value}
                type="button"
                class="chip"
                aria-pressed={selection[family]?.includes(value) ?? false}
                onClick={() => toggle(family, value)}
              >
                {(m.tags[family] as Readonly<Record<string, string>>)[value] ?? value}
              </button>
            ))}
          </fieldset>
        ))}
        <p class="library-count" aria-live="polite">
          {m.library.count(results.length)}
          {hasFilters && (
            <button
              type="button"
              class="link-button"
              onClick={() => {
                setQuery('');
                setSelection({});
              }}
            >
              {m.library.clear}
            </button>
          )}
        </p>
      </div>
      {results.length === 0 ? (
        <p class="muted">{m.library.empty}</p>
      ) : (
        <ul class="cards">
          {results.map((exercise) => {
            const view = exercise.views[0];
            return (
              <li key={exercise.id} class="card">
                <a href={href('exercises', exercise.id)}>
                  {view && <Figure view={view} class="card-figure" />}
                  <h2>{localize(exercise.name)}</h2>
                  <p class="target">{localize(exercise.target)}</p>
                </a>
                <TagList exercise={exercise} />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
