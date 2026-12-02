import { LIMITS } from '../../domain/schemas';
import type { Exercise, ProgramItem, Side, Tempo } from '../../domain/types';
import { messages } from '../../i18n';
import { type SideMode, sideMode, switchEffort, withSideMode } from './draft';
import { NumberField } from './NumberField';

const SIDE_MODES: readonly SideMode[] = ['alternate', 'sequential', 'left', 'right'];
const SIDES: readonly Side[] = ['left', 'right'];
const TEMPO_PHASES = ['up', 'top', 'down', 'bottom'] as const;
const DEFAULT_TEMPO: Tempo = { up: 2, top: 1, down: 2, bottom: 1 };

/** Settings of one item of the program. */
export function ItemForm({
  item,
  exercise,
  onChange,
}: {
  item: ProgramItem;
  exercise: Exercise | undefined;
  onChange: (item: ProgramItem) => void;
}) {
  const m = messages.value.builder;
  const set = (patch: Partial<ProgramItem>) => onChange({ ...item, ...patch });
  const { effort, sides } = item;
  const tempo = effort.kind === 'reps' ? effort.tempo : null;
  const twoSides = sides !== undefined && sides.kind !== 'single';

  return (
    <div class="item-form">
      <fieldset class="field">
        <legend>{m.effort}</legend>
        <div class="seg">
          {(['hold', 'reps'] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={effort.kind === kind}
              onClick={() =>
                effort.kind !== kind && set({ effort: switchEffort(effort, exercise) })
              }
            >
              {m[kind]}
            </button>
          ))}
        </div>
      </fieldset>
      {effort.kind === 'hold' ? (
        <NumberField
          label={m.seconds}
          value={effort.seconds}
          limits={LIMITS.seconds}
          onChange={(seconds) => set({ effort: { kind: 'hold', seconds } })}
        />
      ) : (
        <>
          <NumberField
            label={m.repsCount}
            value={effort.reps}
            limits={LIMITS.reps}
            onChange={(reps) => set({ effort: { ...effort, reps } })}
          />
          <label class="check">
            <input
              type="checkbox"
              checked={tempo !== null}
              onChange={(event) =>
                set({
                  effort: { ...effort, tempo: event.currentTarget.checked ? DEFAULT_TEMPO : null },
                })
              }
            />{' '}
            {m.tempo}
          </label>
          {tempo ? (
            TEMPO_PHASES.map((phase) => (
              <NumberField
                key={phase}
                label={m.tempoPhases[phase]}
                value={tempo[phase]}
                limits={LIMITS.tempoPhase}
                onChange={(seconds) =>
                  set({ effort: { ...effort, tempo: { ...tempo, [phase]: seconds } } })
                }
              />
            ))
          ) : (
            <p class="muted field-hint">{m.selfPacedHint}</p>
          )}
        </>
      )}
      <NumberField
        label={twoSides ? m.setsPerSide : m.sets}
        value={item.sets}
        limits={LIMITS.sets}
        onChange={(sets) => set({ sets })}
      />
      {sides && (
        <label class="field">
          <span>{m.sides}</span>
          <select
            value={sideMode(sides)}
            onChange={(event) =>
              set({ sides: withSideMode(sides, event.currentTarget.value as SideMode) })
            }
          >
            {SIDE_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {m.sideModes[mode]}
              </option>
            ))}
          </select>
        </label>
      )}
      {sides && sides.kind !== 'single' && (
        <>
          <label class="field">
            <span>{m.firstSide}</span>
            <select
              value={sides.first}
              onChange={(event) =>
                set({ sides: { ...sides, first: event.currentTarget.value as Side } })
              }
            >
              {SIDES.map((side) => (
                <option key={side} value={side}>
                  {m.sideNames[side]}
                </option>
              ))}
            </select>
          </label>
          <NumberField
            label={m.extraSets}
            value={sides.extra?.sets ?? 0}
            limits={{ min: 0, max: LIMITS.sets.max }}
            onChange={(count) => {
              const { extra, ...rest } = sides;
              set({
                sides:
                  count === 0
                    ? rest
                    : { ...rest, extra: { side: extra?.side ?? sides.first, sets: count } },
              });
            }}
          />
          {sides.extra && (
            <label class="field">
              <span>{m.extraSide}</span>
              <select
                value={sides.extra.side}
                onChange={(event) =>
                  sides.extra &&
                  set({
                    sides: {
                      ...sides,
                      extra: { ...sides.extra, side: event.currentTarget.value as Side },
                    },
                  })
                }
              >
                {SIDES.map((side) => (
                  <option key={side} value={side}>
                    {m.sideNames[side]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </>
      )}
      <NumberField
        label={m.setup}
        value={item.setup}
        limits={LIMITS.pause}
        onChange={(setup) => set({ setup })}
      />
      <NumberField
        label={m.rest}
        value={item.rest}
        limits={LIMITS.pause}
        onChange={(rest) => set({ rest })}
      />
      {twoSides && (
        <NumberField
          label={m.switchSide}
          value={item.switchSide}
          limits={LIMITS.pause}
          onChange={(switchSide) => set({ switchSide })}
        />
      )}
      <label class="field wide">
        <span>{m.note}</span>
        <textarea
          rows={2}
          maxLength={LIMITS.itemNote}
          value={item.note ?? ''}
          onInput={(event) => set({ note: event.currentTarget.value })}
        />
      </label>
    </div>
  );
}
