import { getExercise } from '../../exercises/registry';
import { Figure } from '../../figure/Figure';
import { Slideshow } from '../../figure/Slideshow';
import { localize, messages } from '../../i18n';
import { describeSettings } from '../../i18n/format';
import { href } from '../../router';
import { NotFound } from '../../ui/NotFound';
import { TagList } from './TagList';

export function ExercisePage({ id }: { id: string }) {
  const m = messages.value;
  const exercise = getExercise(id);
  if (!exercise) return <NotFound message={m.exercise.notFound} />;
  const name = localize(exercise.name);
  const animated = exercise.views.filter((view) => view.start);

  return (
    <main id="main" class="page exercise">
      <p>
        <a href={href('exercises')}>← {m.exercise.back}</a>
      </p>
      <div class="exercise-layout">
        <div class="stage">
          <Slideshow views={exercise.views} name={name} />
          {animated.map((view) => (
            <div key={view.kind} class="start-end">
              <figure>
                <Figure view={view} progress={0} />
                <figcaption>{m.figure.start}</figcaption>
              </figure>
              <figure>
                <Figure view={view} />
                <figcaption>{m.figure.end}</figcaption>
              </figure>
            </div>
          ))}
        </div>
        <div class="howto">
          <h1>{name}</h1>
          <p class="target">{localize(exercise.target)}</p>
          <TagList exercise={exercise} />
          <h2>{m.exercise.steps}</h2>
          <ol class="steps">
            {exercise.steps.map((step) => (
              <li key={step.en}>{localize(step)}</li>
            ))}
          </ol>
          {exercise.variants && (
            <>
              <h2>{m.exercise.variants}</h2>
              <ul class="notes">
                {exercise.variants.map((variant) => (
                  <li key={variant.en}>{localize(variant)}</li>
                ))}
              </ul>
            </>
          )}
          {exercise.cautions && (
            <>
              <h2>{m.exercise.cautions}</h2>
              <ul class="notes cautions">
                {exercise.cautions.map((caution) => (
                  <li key={caution.en}>{localize(caution)}</li>
                ))}
              </ul>
            </>
          )}
          <h2>{m.exercise.defaults}</h2>
          <p>{describeSettings(exercise.defaults, m)}</p>
        </div>
      </div>
    </main>
  );
}
