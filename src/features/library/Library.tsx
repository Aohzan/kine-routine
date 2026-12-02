import { Figure } from '../../figure/Figure';
import { localize, messages } from '../../i18n';
import { href } from '../../router';
import { ExerciseFilters, useExerciseFilter } from './ExerciseFilters';
import { TagList } from './TagList';

export function Library() {
  const m = messages.value;
  const filter = useExerciseFilter();

  return (
    <main id="main" class="page library">
      <h1>{m.library.title}</h1>
      <ExerciseFilters filter={filter} />
      {filter.results.length === 0 ? (
        <p class="muted">{m.library.empty}</p>
      ) : (
        <ul class="cards">
          {filter.results.map((exercise) => {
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
