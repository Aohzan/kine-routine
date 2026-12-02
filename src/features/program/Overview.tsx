import type { Program } from '../../domain/types';
import { activeStage, effectiveItem } from '../../engine/progression';
import { buildSteps, totalSeconds } from '../../engine/steps';
import { getExercise } from '../../exercises/registry';
import { Figure } from '../../figure/Figure';
import { localize, messages } from '../../i18n';
import { describeSettings, toMinutes } from '../../i18n/format';
import { href } from '../../router';

export const today = () => new Date().toLocaleDateString('en-CA');

export function Overview({ payload, program }: { payload: string; program: Program }) {
  const m = messages.value;
  const stage = activeStage(program, today());
  const steps = buildSteps(program, stage, (id) => getExercise(id) !== undefined);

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
      <p>
        <a class="button primary big" href={`#/p/${payload}/play`}>
          ▶ {m.program.start}
        </a>
      </p>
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
