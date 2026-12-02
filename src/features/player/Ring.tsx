import type { ComponentChildren } from 'preact';

/** Countdown ring: the arc shows the fraction of the step left. */
export function Ring({
  fraction,
  hold,
  children,
}: {
  fraction: number;
  /** Effort step (red arc) or a pause (slate arc). */
  hold: boolean;
  children: ComponentChildren;
}) {
  return (
    <div class="ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle class="ring-track" cx="50" cy="50" r="45" />
        <circle
          class={hold ? 'ring-arc effort' : 'ring-arc'}
          cx="50"
          cy="50"
          r="45"
          pathLength={100}
          stroke-dasharray="100"
          stroke-dashoffset={100 - 100 * fraction}
        />
      </svg>
      <div class="ring-inner">{children}</div>
    </div>
  );
}
