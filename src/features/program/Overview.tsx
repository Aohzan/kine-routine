import type { Program } from '../../domain/types';
import { effectiveItem } from '../../engine/progression';
import { totalSeconds } from '../../engine/steps';
import { getExercise } from '../../exercises/registry';
import { Figure } from '../../figure/Figure';
import { localize, messages } from '../../i18n';
import { describeSettings, toMinutes } from '../../i18n/format';
import { href } from '../../router';
import { findSaved, saveProgram } from '../../storage/programs';
import { EditIcon, SaveIcon } from '../../ui/icons';
import { StorageWarning } from '../programs/Programs';
import { ShareButton } from '../share/ShareButton';
import { currentStage, sessionSteps } from './session';

export function Overview({ payload, program }: { payload: string; program: Program }) {
  const m = messages.value;
  const stage = currentStage(program);
  const steps = sessionSteps(program);
  const saved = findSaved(program) !== undefined;

  return (
    <main id="main" class="page overview">
      <h1 lang={program.lang}>{program.title}</h1>
      <p class="lead">
        {m.program.exercises(program.items.length)} ·{' '}
        {m.program.duration(toMinutes(totalSeconds(steps)))}
      </p>
      {program.notes && (
        <section class="program-notes" lang={program.lang}>
          <h2>{m.program.notes}</h2>
          <p>{program.notes}</p>
        </section>
      )}
      <p class="overview-actions">
        <a class="button primary big" href={`#/p/${payload}/play`}>
          ▶ <span class="long-label">{m.program.start}</span>
          <span class="short-label">{m.player.start}</span>
        </a>
        <ShareButton payload={payload} title={program.title} />
        <a
          class="button with-icon"
          href={`#/edit/${payload}`}
          aria-label={m.programs.edit}
          title={m.programs.edit}
        >
          <EditIcon />
          <span class="button-label">{m.programs.edit}</span>
        </a>
        <button
          type="button"
          class="button with-icon"
          disabled={saved}
          aria-label={saved ? m.programs.saved : m.programs.save}
          title={saved ? m.programs.saved : m.programs.save}
          onClick={() => saveProgram(program)}
        >
          <SaveIcon saved={saved} />
          <span class="button-label">{saved ? m.programs.saved : m.programs.save}</span>
        </button>
      </p>
      <StorageWarning />
      <ol class="program-items">
        {program.items.map((item, index) => {
          const exercise = getExercise(item.exercise);
          if (!exercise) {
            return (
              <li key={index} class="program-item unknown">
                <p>{m.program.unknown(item.exercise)}</p>
              </li>
            );
          }
          const view = exercise.views[0];
          return (
            <li key={index} class="program-item">
              {view && <Figure view={view} class="item-figure" />}
              <div>
                <h2>
                  <a href={href('exercises', exercise.id)}>{localize(exercise.name)}</a>
                </h2>
                <p class="target">{localize(exercise.target)}</p>
                <p>{describeSettings(effectiveItem(item, stage), m)}</p>
                {item.note && (
                  <p class="item-note" lang={program.lang}>
                    {item.note}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p class="disclaimer">{m.disclaimer}</p>
    </main>
  );
}
