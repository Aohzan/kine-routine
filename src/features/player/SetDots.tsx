import { useEffect, useRef, useState } from 'preact/hooks';
import type { Step } from '../../engine/steps';
import { messages } from '../../i18n';
import { useReducedMotion } from '../../ui/useReducedMotion';

/**
 * Sets of the current exercise on one line. When they do not fit, the line
 * scrolls to keep the current set in the middle, and fades on the sides that
 * hold more sets.
 */
export function SetDots({
  slots,
  current,
  finished,
  labelOf,
}: {
  slots: readonly Step[];
  current: number;
  finished: boolean;
  labelOf: (step: Step) => string;
}) {
  const m = messages.value.player;
  const list = useRef<HTMLOListElement>(null);
  const reducedMotion = useReducedMotion();
  const [more, setMore] = useState({ before: false, after: false });

  const measure = () => {
    const el = list.current;
    if (!el) return;
    const before = el.scrollLeft > 1;
    const after = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setMore((prev) => (prev.before === before && prev.after === after ? prev : { before, after }));
  };

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = list.current;
    const dot = el?.querySelector<HTMLElement>('[aria-current]');
    if (!el || !dot) return;
    el.scrollTo({
      left: dot.offsetLeft - (el.clientWidth - dot.offsetWidth) / 2,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [current, slots, reducedMotion]);

  const fade = `${more.before ? ' more-before' : ''}${more.after ? ' more-after' : ''}`;
  return (
    <ol ref={list} class={`set-dots${fade}`} aria-label={m.sets} onScroll={measure}>
      {slots.map((s) => {
        const done = finished || s.slot < current;
        const isCurrent = s.slot === current && !finished;
        return (
          <li
            key={s.slot}
            class={`${s.side ?? ''}${done ? ' done' : ''}`}
            aria-current={isCurrent ? 'step' : undefined}
            title={labelOf(s)}
          >
            {s.side ? m.sideShort[s.side] : String(s.set)}
          </li>
        );
      })}
    </ol>
  );
}
