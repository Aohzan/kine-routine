import { useEffect, useRef, useState } from 'preact/hooks';
import { messages } from '../../i18n';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../../ui/icons';

export interface ExerciseEntry {
  /** Index of the item in the program. */
  readonly item: number;
  readonly name: string;
}

/**
 * Phones: "2/6 · name" between arrows to the previous and next exercise, over
 * the progress of the session. The name opens the list of the exercises.
 */
export function ExerciseNav({
  entries,
  current,
  finished,
  progress,
  onJump,
}: {
  entries: readonly ExerciseEntry[];
  /** Position of the current exercise in the entries. */
  current: number;
  finished: boolean;
  /** Share of the session done, 0 to 1. */
  progress: number;
  onJump: (item: number) => void;
}) {
  const m = messages.value.player;
  const [open, setOpen] = useState(false);
  const entry = entries[current];
  const jumpTo = (position: number) => {
    const target = entries[position];
    if (target) onJump(target.item);
  };

  return (
    <nav class="exercise-nav" aria-label={m.exercises}>
      <button
        type="button"
        class="icon-button"
        aria-label={m.prevExercise}
        title={m.prevExercise}
        disabled={current <= 0}
        onClick={() => jumpTo(current - 1)}
      >
        <ChevronLeftIcon />
      </button>
      <button
        type="button"
        class="exercise-name"
        aria-haspopup="dialog"
        title={m.chooseExercise}
        onClick={() => setOpen(true)}
      >
        <span class="count">
          {current + 1}/{entries.length}
        </span>{' '}
        · {entry?.name}
      </button>
      <button
        type="button"
        class="icon-button"
        aria-label={m.nextExercise}
        title={m.nextExercise}
        disabled={current >= entries.length - 1}
        onClick={() => jumpTo(current + 1)}
      >
        <ChevronRightIcon />
      </button>
      <span class="session-progress" aria-hidden="true">
        <i style={{ width: `${100 * progress}%` }} />
      </span>
      {open && (
        <ExerciseList
          entries={entries}
          current={current}
          finished={finished}
          onPick={(item) => onJump(item)}
          onClose={() => setOpen(false)}
        />
      )}
    </nav>
  );
}

function ExerciseList({
  entries,
  current,
  finished,
  onPick,
  onClose,
}: {
  entries: readonly ExerciseEntry[];
  current: number;
  finished: boolean;
  onPick: (item: number) => void;
  onClose: () => void;
}) {
  const m = messages.value.player;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop closes the dialog; Escape already does natively.
    <dialog
      ref={dialog}
      class="modal exercise-list"
      aria-labelledby="exercise-list-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current?.close()}
    >
      <div class="modal-box">
        <div class="modal-head">
          <h2 id="exercise-list-title">{m.exercises}</h2>
          <button
            type="button"
            class="icon-button"
            aria-label={m.close}
            title={m.close}
            onClick={() => dialog.current?.close()}
          >
            <CloseIcon />
          </button>
        </div>
        <ol>
          {entries.map((entry, position) => {
            const done = finished || position < current;
            return (
              <li key={entry.item}>
                <button
                  type="button"
                  class={done ? 'done' : ''}
                  aria-current={position === current && !finished ? 'step' : undefined}
                  onClick={() => {
                    onPick(entry.item);
                    dialog.current?.close();
                  }}
                >
                  <span class="mark" aria-hidden="true">
                    {done ? '✓' : position + 1}
                  </span>
                  {entry.name}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </dialog>
  );
}
