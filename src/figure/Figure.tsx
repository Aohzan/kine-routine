import type { JSX } from 'preact';
import type { Limb, LimbPart, Point, Pose, Prop, View } from '../domain/types';
import { easeInOutSine, lerpPose, offsetPolyline, resolveAnchor, subPolyline } from './geometry';
import './figure.css';

export const VIEWBOX = '0 0 240 160';

const WIDTH: Record<LimbPart, number> = { torso: 11, leg: 10, arm: 6.5, strap: 2.5, band: 4 };
/** Near limbs are drawn in this order: a strap under the body, a band around the legs. */
const NEAR_ORDER: readonly LimbPart[] = ['strap', 'torso', 'leg', 'arm', 'band'];
const isEquipment = (limb: Limb) => limb.part === 'strap' || limb.part === 'band';

const toPoints = (points: readonly Point[]) => points.map(([x, y]) => `${x},${y}`).join(' ');

function Stroke({ limb, halo }: { limb: Limb; halo?: boolean }) {
  const width = WIDTH[limb.part];
  if (isEquipment(limb)) {
    return halo ? null : (
      <polyline
        class={`fig-${limb.part}`}
        points={toPoints(limb.points)}
        stroke-width={width}
        stroke-linecap="round"
      />
    );
  }
  return (
    <polyline
      class={halo ? 'fig-halo' : `fig-${limb.depth}`}
      points={toPoints(limb.points)}
      stroke-width={halo ? width + 5 : width}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  );
}

function Joints({ limb }: { limb: Limb }) {
  if (isEquipment(limb)) return null;
  const r = limb.part === 'arm' ? 1.9 : 2.6;
  return (
    <>
      {limb.points.slice(0, -1).map(([x, y]) => (
        <circle key={`${x},${y}`} class="fig-joint" cx={x} cy={y} r={r} />
      ))}
    </>
  );
}

function Background({ prop }: { prop: Prop }) {
  switch (prop.type) {
    case 'ground':
      return <line class="fig-ground" x1={8} y1={151} x2={232} y2={151} stroke-width={2} />;
    case 'mat':
      return <rect class="fig-prop" x={14} y={40} width={212} height={80} rx={10} opacity={0.45} />;
    case 'wall':
      return (
        <rect
          class="fig-prop"
          x={prop.at[0]}
          y={prop.at[1]}
          width={prop.size[0]}
          height={prop.size[1]}
          rx={2}
        />
      );
    default:
      return null;
  }
}

function Arrow({ from, to }: { from: Point; to: Point }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [dx, dy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const [nx, ny] = [-dy, dx];
  const base: Point = [to[0] - dx * 9, to[1] - dy * 9];
  const head = toPoints([
    to,
    [base[0] + nx * 6, base[1] + ny * 6],
    [base[0] - nx * 6, base[1] - ny * 6],
  ]);
  return (
    <>
      <line
        class="fig-arrow"
        x1={from[0]}
        y1={from[1]}
        x2={to[0] - dx * 6}
        y2={to[1] - dy * 6}
        stroke-width={3}
        stroke-dasharray="5 4"
      />
      <polygon class="fig-arrow-head" points={head} />
    </>
  );
}

export interface FigureProps {
  view: View;
  /** Progress of the movement, 0 = start pose, 1 = end pose. */
  progress?: number;
  /** Accessible name; the figure is decorative when omitted. */
  label?: string;
  class?: string;
}

/** Pose shown at a given progress, eased; the end pose for a static view. */
export function poseAt(view: View, progress = 1): Pose {
  if (!view.start || progress >= 1) return view.end;
  return lerpPose(view.start, view.end, easeInOutSine(Math.max(0, progress)));
}

/** SVG figure of a view: limbs as polylines, far side in grey, muscles in red. */
export function Figure({ view, progress = 1, label, class: className }: FigureProps) {
  const pose = poseAt(view, progress);
  const limbs = Object.entries(pose.limbs);
  const far = limbs.filter(([, limb]) => limb.depth === 'far');
  const near = limbs
    .filter(([, limb]) => limb.depth === 'near')
    .sort(([, a], [, b]) => NEAR_ORDER.indexOf(a.part) - NEAR_ORDER.indexOf(b.part));
  const nearOf = (parts: readonly LimbPart[]) =>
    near.filter(([, limb]) => parts.includes(limb.part));

  const anchored = (type: 'dot' | 'foot') =>
    view.props.flatMap((prop): JSX.Element[] => {
      if (prop.type !== type) return [];
      const at = resolveAnchor(prop.at, pose);
      if (!at) return [];
      return [
        <circle
          key={`${type}${at.join(',')}`}
          class={type === 'dot' ? 'fig-dot' : 'fig-foot'}
          cx={at[0]}
          cy={at[1]}
          r={prop.r}
        />,
      ];
    });

  return (
    <svg
      class={className ? `figure ${className}` : 'figure'}
      viewBox={VIEWBOX}
      preserveAspectRatio="xMidYMid meet"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {view.props.map((prop) => (
        <Background key={JSON.stringify(prop)} prop={prop} />
      ))}
      {far.map(([key, limb]) => (
        <g key={key}>
          <Stroke limb={limb} halo />
          <Stroke limb={limb} />
          <Joints limb={limb} />
        </g>
      ))}
      {view.props.map((prop) =>
        prop.type === 'torsoBlock' ? (
          <rect
            key="torso"
            class="fig-torso-block"
            x={prop.at[0]}
            y={prop.at[1]}
            width={prop.size[0]}
            height={prop.size[1]}
            rx={12}
          />
        ) : null,
      )}
      {nearOf(['strap']).map(([key, limb]) => (
        <Stroke key={key} limb={limb} />
      ))}
      {nearOf(['torso']).map(([key, limb]) => (
        <Stroke key={`${key}-halo`} limb={limb} halo />
      ))}
      {nearOf(['torso']).map(([key, limb]) => (
        <Stroke key={key} limb={limb} />
      ))}
      {nearOf(['leg', 'arm']).map(([key, limb]) => (
        <g key={key}>
          <Stroke limb={limb} halo />
          <Stroke limb={limb} />
        </g>
      ))}
      {nearOf(['band']).map(([key, limb]) => (
        <Stroke key={key} limb={limb} />
      ))}
      {anchored('foot')}
      {view.muscles.map((muscle) => {
        const limb = pose.limbs[muscle.limb];
        if (!limb) return null;
        const line = offsetPolyline(
          subPolyline(limb.points, muscle.from, muscle.to),
          muscle.offset ?? 0,
        );
        return (
          <polyline
            key={`${muscle.limb}${muscle.from}`}
            class="fig-muscle"
            points={toPoints(line)}
            stroke-width={5}
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        );
      })}
      {near.map(([key, limb]) => (
        <Joints key={key} limb={limb} />
      ))}
      {anchored('dot')}
      {view.props.map((prop) =>
        prop.type === 'arrow' ? (
          <Arrow key={`arrow${prop.from.join(',')}`} from={prop.from} to={prop.to} />
        ) : null,
      )}
      <circle class="fig-halo" cx={pose.head[0]} cy={pose.head[1]} r={13.5} />
      <circle class="fig-head" cx={pose.head[0]} cy={pose.head[1]} r={11} />
    </svg>
  );
}
