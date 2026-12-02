import { useEffect, useRef } from 'preact/hooks';
import { LIMITS } from '../../domain/schemas';
import type { Exercise } from '../../domain/types';
import { Figure } from '../../figure/Figure';
import { localize, messages } from '../../i18n';
import { ExerciseFilters, useExerciseFilter } from '../library/ExerciseFilters';

/** Library with search and tags, to add exercises to the program; stays open to add several. */
export function AddExerciseDialog({
  counts,
  full,
  onAdd,
  onClose,
}: {
  /** Times each exercise is already in the program. */
  counts: ReadonlyMap<string, number>;
  full: boolean;
  onAdd: (exercise: Exercise) => void;
  onClose: () => void;
}) {
  const m = messages.value;
  const dialog = useRef<HTMLDialogElement>(null);
  const filter = useExerciseFilter();
  useEffect(() => dialog.current?.showModal(), []);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop closes the dialog; Escape already does natively.
    <dialog
      ref={dialog}
      class="modal add-dialog"
      aria-labelledby="add-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current?.close()}
    >
      <div class="modal-box">
        <div class="modal-head">
          <h2 id="add-title">{m.builder.add}</h2>
          <button type="button" class="button primary" onClick={() => dialog.current?.close()}>
            {m.builder.close}
          </button>
        </div>
        <ExerciseFilters filter={filter} />
        {full && <p class="disclaimer">{m.builder.full(LIMITS.items)}</p>}
        <ul class="pick-list">
          {filter.results.map((exercise) => {
            const view = exercise.views[0];
            const count = counts.get(exercise.id) ?? 0;
            return (
              <li key={exercise.id} class="pick">
                {view && <Figure view={view} class="pick-figure" />}
                <div>
                  <h3 id={`pick-${exercise.id}`}>{localize(exercise.name)}</h3>
                  <p class="target">{localize(exercise.target)}</p>
                </div>
                <button
                  type="button"
                  class={`button${count > 0 ? '' : ' primary'}`}
                  disabled={full}
                  aria-describedby={`pick-${exercise.id}`}
                  onClick={() => onAdd(exercise)}
                >
                  {count > 0 ? m.builder.added(count) : m.builder.addThis}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </dialog>
  );
}
