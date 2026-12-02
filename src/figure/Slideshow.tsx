import { useEffect, useState } from 'preact/hooks';
import type { View } from '../domain/types';
import { messages } from '../i18n';
import { useReducedMotion } from '../ui/useReducedMotion';
import { Figure } from './Figure';

const INTERVAL_MS = 4000;

export interface SlideshowProps {
  views: readonly View[];
  /** Exercise name, for the accessible label. */
  name: string;
  /** Progress of the movement of animated views, 0 = start pose, 1 = end pose. */
  progress?: number;
}

/** Views of an exercise, crossfading every few seconds; a click on a dot stops the rotation. */
export function Slideshow({ views, name, progress = 1 }: SlideshowProps) {
  const m = messages.value;
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);
  const current = views[index] ?? views[0];

  useEffect(() => {
    setIndex(0);
    setManual(false);
  }, [views]);

  useEffect(() => {
    if (manual || reducedMotion || views.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % views.length), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [manual, reducedMotion, views]);

  if (!current) return null;
  const viewLabel = m.figure.views[current.kind];
  const muscleCaption = current.muscles[0]?.kind === 'effort' ? m.figure.effort : m.figure.stretch;

  return (
    <div class="slideshow">
      <div class="slides" role="img" aria-label={`${name}, ${viewLabel}`}>
        {views.map((view, i) => (
          <Figure
            key={view.kind + String(i)}
            view={view}
            progress={progress}
            class={i === index ? 'on' : ''}
          />
        ))}
      </div>
      <div class="slides-caption">
        <span>
          <b>{viewLabel}</b> · {muscleCaption}
        </span>
        {views.length > 1 && (
          <span class="slides-dots">
            {views.map((view, i) => (
              <button
                key={view.kind + String(i)}
                type="button"
                class={i === index ? 'on' : ''}
                aria-label={m.figure.showView(m.figure.views[view.kind])}
                aria-pressed={i === index}
                onClick={() => {
                  setManual(true);
                  setIndex(i);
                }}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
