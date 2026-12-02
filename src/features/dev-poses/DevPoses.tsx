// Pose workshop, only in the dev server (npm run dev, #/dev/poses): draws every
// view of an exercise over a coordinate grid, with the pointer position and a
// slider between the start and end poses. Not translated: it is a developer tool.
import { useState } from 'preact/hooks';
import type { View } from '../../domain/types';
import { exercises } from '../../exercises/registry';
import { Figure, VIEWBOX } from '../../figure/Figure';
import './dev-poses.css';

function Grid() {
  const lines = [];
  for (let x = 0; x <= 240; x += 10) {
    lines.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={160} class={x % 40 ? '' : 'major'} />);
  }
  for (let y = 0; y <= 160; y += 10) {
    lines.push(<line key={`y${y}`} x1={0} y1={y} x2={240} y2={y} class={y % 40 ? '' : 'major'} />);
  }
  const labels = [];
  for (let x = 40; x < 240; x += 40)
    labels.push(
      <text key={`tx${x}`} x={x + 1} y={6}>
        {x}
      </text>,
    );
  for (let y = 40; y < 160; y += 40)
    labels.push(
      <text key={`ty${y}`} x={1} y={y - 1}>
        {y}
      </text>,
    );
  return (
    <svg class="dev-grid" viewBox={VIEWBOX} aria-hidden="true">
      {lines}
      {labels}
    </svg>
  );
}

function ViewBench({ view }: { view: View }) {
  const [progress, setProgress] = useState(1);
  const [pointer, setPointer] = useState<string>('');
  const [dark, setDark] = useState(true);
  return (
    <section class={dark ? 'dev-bench stage' : 'dev-bench light'}>
      <h3>
        {view.kind} {view.start ? '(animated)' : '(static)'}
      </h3>
      <div
        class="dev-canvas"
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - box.left) / box.width) * 240;
          const y = ((event.clientY - box.top) / box.height) * 160;
          setPointer(`${Math.round(x)}, ${Math.round(y)}`);
        }}
        onPointerLeave={() => setPointer('')}
      >
        <Figure view={view} progress={progress} />
        <Grid />
      </div>
      <p class="dev-tools">
        <code>{pointer || 'x, y'}</code>
        {view.start && (
          <label>
            progress {progress.toFixed(2)}
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={progress}
              onInput={(event) => setProgress(Number(event.currentTarget.value))}
            />
          </label>
        )}
        <label>
          <input type="checkbox" checked={dark} onChange={() => setDark(!dark)} /> dark stage
        </label>
      </p>
    </section>
  );
}

export function DevPoses() {
  const [id, setId] = useState(exercises[0]?.id ?? '');
  const exercise = exercises.find((e) => e.id === id);
  return (
    <main id="main" class="page dev-poses">
      <h1>Pose workshop</h1>
      <p>
        <label>
          Exercise{' '}
          <select value={id} onChange={(event) => setId(event.currentTarget.value)}>
            {exercises.map((e) => (
              <option key={e.id} value={e.id}>
                {e.id}
              </option>
            ))}
          </select>
        </label>
      </p>
      {exercise?.views.map((view, i) => (
        <ViewBench key={`${exercise.id}-${i}`} view={view} />
      ))}
    </main>
  );
}
