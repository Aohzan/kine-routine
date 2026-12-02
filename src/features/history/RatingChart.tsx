import { useEffect, useRef, useState } from 'preact/hooks';
import { locale, messages } from '../../i18n';
import type { DailyRating } from './stats';

const H = 240;
const M = { top: 14, right: 100, bottom: 30, left: 30 };
const PLOT_H = H - M.top - M.bottom;
/** Width before the first measure, and the narrowest drawn. */
const DEFAULT_W = 640;
const MIN_W = 280;

/** Width of an element, followed on resize: the chart is drawn at its real size, text stays legible. */
function useWidth<T extends Element>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(DEFAULT_W);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(MIN_W, Math.round(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}
const SERIES = ['pain', 'difficulty'] as const;
/** Smallest vertical gap between the two end labels. */
const LABEL_GAP = 16;

const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000;

/** Pain and difficulty per day, 0 to 10 on one axis; hover shows the values of a day. */
export function RatingChart({
  ratings,
  from,
  to,
}: {
  ratings: readonly DailyRating[];
  from: string;
  to: string;
}) {
  const m = messages.value.history;
  const [hover, setHover] = useState<DailyRating | null>(null);
  const [plot, W] = useWidth<HTMLDivElement>();
  const PLOT_W = W - M.left - M.right;
  const span = Math.max(1, dayNumber(to) - dayNumber(from));
  const x = (day: string) => M.left + (PLOT_W * (dayNumber(day) - dayNumber(from))) / span;
  const y = (value: number) => M.top + PLOT_H * (1 - value / 10);
  const short = new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short' });
  const label = (day: string) => short.format(new Date(`${day}T12:00:00`));
  const middle = new Date((dayNumber(from) + span / 2) * 86_400_000).toISOString().slice(0, 10);

  const points = Object.fromEntries(
    SERIES.map((key) => [
      key,
      ratings.flatMap((r) => (r[key] === undefined ? [] : [{ day: r.day, value: r[key] }])),
    ]),
  ) as Record<(typeof SERIES)[number], { day: string; value: number }[]>;

  // End labels: at the last point of each line, pushed apart when they would overlap.
  const ends = SERIES.flatMap((key) => {
    const last = points[key].at(-1);
    return last ? [{ key, value: last.value, y: y(last.value) }] : [];
  });
  if (ends.length === 2 && ends[0] && ends[1] && Math.abs(ends[0].y - ends[1].y) < LABEL_GAP) {
    const [upper, lower] = ends[0].y <= ends[1].y ? [ends[0], ends[1]] : [ends[1], ends[0]];
    const mid = (upper.y + lower.y) / 2;
    upper.y = mid - LABEL_GAP / 2;
    lower.y = mid + LABEL_GAP / 2;
  }

  const onMove = (event: PointerEvent) => {
    const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * W;
    let best: DailyRating | null = null;
    for (const rating of ratings) {
      if (!best || Math.abs(x(rating.day) - px) < Math.abs(x(best.day) - px)) best = rating;
    }
    setHover(best);
  };

  return (
    <div class="chart">
      <ul class="chart-legend">
        {SERIES.map((key) => (
          <li key={key}>
            <span class={`swatch ${key}`} aria-hidden="true" />
            {m[key]}
          </li>
        ))}
      </ul>
      <div class="chart-plot" ref={plot}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={m.chartLabel(span + 1)}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {[0, 5, 10].map((value) => (
            <g key={value} class="chart-grid">
              <line x1={M.left} x2={M.left + PLOT_W} y1={y(value)} y2={y(value)} />
              <text x={M.left - 8} y={y(value)} text-anchor="end" dominant-baseline="middle">
                {value}
              </text>
            </g>
          ))}
          {[from, middle, to].map((day, i) => (
            <text
              key={day}
              class="chart-axis"
              x={x(day)}
              y={H - 8}
              text-anchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}
            >
              {label(day)}
            </text>
          ))}
          {hover && (
            <line
              class="chart-crosshair"
              x1={x(hover.day)}
              x2={x(hover.day)}
              y1={M.top}
              y2={M.top + PLOT_H}
            />
          )}
          {SERIES.map((key) => (
            <g key={key} class={`chart-series ${key}`}>
              {points[key].length > 1 && (
                <path
                  d={points[key]
                    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.day)} ${y(p.value)}`)
                    .join('')}
                />
              )}
              {points[key].map((p) => (
                <circle
                  key={p.day}
                  cx={x(p.day)}
                  cy={y(p.value)}
                  r={hover?.day === p.day ? 6 : 4}
                />
              ))}
            </g>
          ))}
          {ends.map((end) => (
            <text
              key={end.key}
              class="chart-end"
              x={M.left + PLOT_W + 10}
              y={end.y}
              dominant-baseline="middle"
            >
              {m[end.key]} {end.value}
            </text>
          ))}
        </svg>
        {hover && (
          <div
            class="chart-tooltip"
            style={{ left: `${x(hover.day)}px` }}
            data-side={x(hover.day) > W / 2 ? 'left' : 'right'}
            aria-hidden="true"
          >
            <b>{label(hover.day)}</b>
            {SERIES.map((key) =>
              hover[key] === undefined ? null : (
                <span key={key}>
                  <i class={`swatch ${key}`} /> {m[key]} {hover[key]}
                </span>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}
