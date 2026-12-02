import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { LIMITS } from '../../domain/schemas';
import type { Exercise, Program, ProgramItem } from '../../domain/types';
import { getExercise } from '../../exercises/registry';
import { Figure } from '../../figure/Figure';
import { locale, localize, messages } from '../../i18n';
import { describeSettings, toMinutes } from '../../i18n/format';
import { navigation } from '../../router';
import { findSaved, fingerprint, saveProgram } from '../../storage/programs';
import { CloseIcon } from '../../ui/icons';
import { LinkError, Loading, useDecodedProgram } from '../program/ProgramRoute';
import { sessionSeconds } from '../program/session';
import { ShareButton } from '../share/ShareButton';
import { usePayload } from '../share/share';
import { AddExerciseDialog } from './AddExerciseDialog';
import {
  addItem,
  cleanProgram,
  draftIssues,
  moveIndex,
  moveItem,
  removeItem,
  updateItem,
} from './draft';
import { ItemForm } from './ItemForm';
import './builder.css';

/** Delay before the address bar follows the draft: Safari rejects frequent replaceState calls. */
const URL_DELAY_MS = 400;

let lastKey = 0;
const newKey = () => ++lastKey;

interface Draft {
  readonly program: Program;
  /** Stable key of each item, for the list and the open settings. */
  readonly keys: readonly number[];
}

const middle = (element: Element) => {
  const rect = element.getBoundingClientRect();
  return rect.top + rect.height / 2;
};

function Builder({ initial, original }: { initial: Program; original?: string | undefined }) {
  const isNew = original === undefined;
  const m = messages.value;
  const [{ program, keys }, setDraft] = useState<Draft>(() => ({
    program: initial,
    keys: initial.items.map(newKey),
  }));
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const [adding, setAdding] = useState(false);
  const [dragged, setDragged] = useState<number | null>(null);
  const [savedId, setSavedId] = useState(() => findSaved(initial)?.id);
  const [savedPrint, setSavedPrint] = useState(() => (savedId ? fingerprint(initial) : null));
  const list = useRef<HTMLOListElement>(null);

  const clean = useMemo(() => cleanProgram(program), [program]);
  const issues = useMemo(() => draftIssues(program), [program]);
  const payload = usePayload(issues.length === 0 ? clean : null);
  const dirty = savedPrint !== fingerprint(clean);
  const full = program.items.length >= LIMITS.items;

  // The address bar holds the draft: a reload or the back button from the preview keeps it.
  useEffect(() => {
    if (!payload) return;
    const timer = setTimeout(() => {
      try {
        history.replaceState(history.state, '', `#/edit/${payload}`);
      } catch {
        // Throttled by the browser: the next change updates it.
      }
    }, URL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [payload]);

  const edit = (change: (draft: Draft) => Draft) => setDraft(change);
  const setTexts = (patch: Partial<Pick<Program, 'title' | 'notes'>>) =>
    edit((draft) => ({ ...draft, program: { ...draft.program, ...patch } }));
  const add = (exercise: Exercise) => {
    const key = newKey();
    edit((draft) =>
      draft.program.items.length >= LIMITS.items
        ? draft
        : { program: addItem(draft.program, exercise), keys: [...draft.keys, key] },
    );
    // Only the item just added shows its settings: the list stays short.
    setOpen(new Set([key]));
  };
  const move = (from: number, to: number) =>
    edit((draft) => ({
      program: moveItem(draft.program, from, to),
      keys: moveIndex(draft.keys, from, to),
    }));
  const remove = (index: number) =>
    edit((draft) => ({
      program: removeItem(draft.program, index),
      keys: draft.keys.filter((_, i) => i !== index),
    }));
  const update = (index: number, item: ProgramItem) =>
    edit((draft) => ({ ...draft, program: updateItem(draft.program, index, item) }));
  /** Leaves without keeping the changes: back to the previous page of the app, else to the program. */
  const close = () => {
    if (navigation.value > 0) history.back();
    else location.hash = original ? `#/p/${original}` : '#/';
  };
  const save = () => {
    setSavedId(saveProgram(clean, savedId));
    setSavedPrint(fingerprint(clean));
  };

  /** Drag with the handle: the item follows the pointer; the arrow buttons do the same by keyboard. */
  const startDrag = (key: number, event: PointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    setDragged(key);
    const onMove = (moveEvent: PointerEvent) => {
      const rows = [...(list.current?.children ?? [])];
      const from = rows.findIndex((row) => row.getAttribute('data-key') === String(key));
      const to = rows.filter(
        (row) => row.getAttribute('data-key') !== String(key) && middle(row) < moveEvent.clientY,
      ).length;
      if (from !== -1 && to !== from) move(from, to);
    };
    const onEnd = () => {
      setDragged(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  };

  const counts = new Map<string, number>();
  for (const item of program.items) counts.set(item.exercise, (counts.get(item.exercise) ?? 0) + 1);
  const issueTexts = [
    ...new Set(
      issues.map((path) =>
        path === 'title' || path === 'items' ? m.builder.issues[path] : m.builder.issues.other,
      ),
    ),
  ];

  return (
    <main id="main" class="page builder">
      <h1>{isNew ? m.builder.newTitle : m.builder.editTitle}</h1>
      <div class="builder-texts">
        <label class="field">
          <span>{m.builder.title}</span>
          <input
            type="text"
            lang={program.lang}
            maxLength={LIMITS.title}
            value={program.title}
            onInput={(event) => setTexts({ title: event.currentTarget.value })}
          />
        </label>
        <label class="field">
          <span>{m.builder.notes}</span>
          <textarea
            lang={program.lang}
            rows={3}
            maxLength={LIMITS.notes}
            placeholder={m.builder.notesHint}
            value={program.notes ?? ''}
            onInput={(event) => setTexts({ notes: event.currentTarget.value })}
          />
        </label>
      </div>

      <h2 class="builder-heading">
        {m.builder.exercises}{' '}
        {program.items.length > 0 && (
          <span class="muted">
            {m.program.exercises(program.items.length)} ·{' '}
            {m.program.duration(toMinutes(sessionSeconds(clean)))}
          </span>
        )}
      </h2>
      {program.stages && <p class="muted">{m.builder.stagesKept}</p>}
      {program.items.length === 0 ? (
        <p class="muted">{m.builder.empty}</p>
      ) : (
        <ol class="builder-items" ref={list}>
          {program.items.map((item, index) => {
            const key = keys[index] ?? index;
            const exercise = getExercise(item.exercise);
            const name = exercise ? localize(exercise.name) : item.exercise;
            const view = exercise?.views[0];
            return (
              <li
                key={key}
                data-key={key}
                class={`builder-item${dragged === key ? ' dragging' : ''}`}
              >
                <div class="builder-item-head">
                  <span
                    class="drag-handle"
                    aria-hidden="true"
                    title={m.builder.drag(name)}
                    onPointerDown={(event) => startDrag(key, event)}
                  >
                    ⠿
                  </span>
                  {view ? <Figure view={view} class="builder-thumb" /> : <span />}
                  <div>
                    <h3>
                      {index + 1}. {name}
                    </h3>
                    <p class="muted">{describeSettings(item, m)}</p>
                  </div>
                  <div class="builder-item-tools">
                    <button
                      type="button"
                      class="icon-button"
                      aria-label={m.builder.moveUp(name)}
                      title={m.builder.moveUp(name)}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      class="icon-button"
                      aria-label={m.builder.moveDown(name)}
                      title={m.builder.moveDown(name)}
                      disabled={index === program.items.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      class="icon-button"
                      aria-label={m.builder.remove(name)}
                      title={m.builder.remove(name)}
                      onClick={() => remove(index)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <details
                  open={open.has(key)}
                  onToggle={(event) => {
                    const isOpen = event.currentTarget.open;
                    setOpen((keys) => {
                      const next = new Set(keys);
                      if (isOpen) next.add(key);
                      else next.delete(key);
                      return next;
                    });
                  }}
                >
                  <summary>{m.builder.settings}</summary>
                  <ItemForm
                    item={item}
                    exercise={exercise}
                    onChange={(changed) => update(index, changed)}
                  />
                </details>
              </li>
            );
          })}
        </ol>
      )}
      <p>
        <button type="button" class="button" disabled={full} onClick={() => setAdding(true)}>
          + {m.builder.add}
        </button>
        {full && <span class="muted"> {m.builder.full(LIMITS.items)}</span>}
      </p>

      <div class="builder-bar">
        {issueTexts.length > 0 && (
          <ul class="issues" aria-live="polite">
            {issueTexts.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        )}
        <div class="builder-actions">
          {payload ? (
            <a class="button primary" href={`#/p/${payload}`}>
              {m.builder.preview}
            </a>
          ) : (
            <button type="button" class="button primary" disabled>
              {m.builder.preview}
            </button>
          )}
          <button type="button" class="button" disabled={!payload || !dirty} onClick={save}>
            {dirty ? m.builder.save : `✓ ${m.builder.saved}`}
          </button>
          <ShareButton payload={payload} title={clean.title} />
          <button
            type="button"
            class="icon-button close"
            aria-label={m.builder.close}
            title={m.builder.close}
            onClick={close}
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      {adding && (
        <AddExerciseDialog
          counts={counts}
          full={full}
          onAdd={add}
          onClose={() => setAdding(false)}
        />
      )}
    </main>
  );
}

function EditRoute({ payload }: { payload: string }) {
  const result = useDecodedProgram(payload);
  if (!result) return <Loading />;
  if (!result.ok) return <LinkError result={result} />;
  return <Builder initial={result.program} original={payload} />;
}

/** #/new (empty program) and #/edit/<payload>. */
export function BuilderRoute({ payload }: { payload?: string | undefined }) {
  if (payload !== undefined) return <EditRoute payload={payload} />;
  const initial: Program = {
    title: messages.value.builder.defaultTitle,
    lang: locale.value,
    items: [],
  };
  return <Builder initial={initial} />;
}
