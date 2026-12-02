import * as v from 'valibot';
import { ExerciseSchema } from '../domain/schemas';
import type { Anchor, Exercise, Point, Pose, Prop } from '../domain/types';
import type { ExerciseEntry } from './registry';

const VIEWBOX = { width: 240, height: 160 } as const;

const inViewBox = ([x, y]: Point) => x >= 0 && x <= VIEWBOX.width && y >= 0 && y <= VIEWBOX.height;

function propPoints(prop: Prop): Point[] {
  switch (prop.type) {
    case 'wall':
    case 'torsoBlock':
      return [prop.at, [prop.at[0] + prop.size[0], prop.at[1] + prop.size[1]]];
    case 'arrow':
      return [prop.from, prop.to];
    case 'dot':
    case 'foot':
      return 'limb' in prop.at ? [] : [prop.at];
    default:
      return [];
  }
}

const anchorOf = (prop: Prop): Anchor | null =>
  prop.type === 'dot' || prop.type === 'foot' ? prop.at : null;

function checkPose(pose: Pose, where: string, errors: string[]) {
  const points = [pose.head, ...Object.values(pose.limbs).flatMap((limb) => limb.points)];
  if (!points.every(inViewBox)) errors.push(`${where}: a point is outside the 240 x 160 viewBox.`);
}

/** Checks one exercise beyond its types; returns readable error messages. */
export function validateExercise(exercise: Exercise, path?: string): string[] {
  const errors: string[] = [];
  const parsed = v.safeParse(ExerciseSchema, exercise);
  if (!parsed.success) {
    for (const issue of parsed.issues) {
      errors.push(`${v.getDotPath(issue) ?? '(root)'}: ${issue.message}`);
    }
    return errors;
  }

  if (path !== undefined) {
    const fileId = path.replace(/^.*\//, '').replace(/\.ts$/, '');
    if (fileId !== exercise.id)
      errors.push(`id "${exercise.id}" must match the file name "${fileId}".`);
  }

  if (exercise.unilateral !== (exercise.defaults.sides !== undefined)) {
    errors.push('defaults.sides is required for a unilateral exercise, and only for one.');
  }

  exercise.views.forEach((view, i) => {
    const where = `views[${i}]`;
    checkPose(view.end, `${where}.end`, errors);
    if (view.start) {
      checkPose(view.start, `${where}.start`, errors);
      const startKeys = Object.keys(view.start.limbs).sort().join(',');
      const endKeys = Object.keys(view.end.limbs).sort().join(',');
      if (startKeys !== endKeys) {
        errors.push(
          `${where}: start and end must have the same limbs (${startKeys} / ${endKeys}).`,
        );
      } else {
        for (const [key, limb] of Object.entries(view.end.limbs)) {
          const from = view.start.limbs[key];
          if (!from) continue;
          if (from.points.length !== limb.points.length) {
            errors.push(`${where}: limb "${key}" needs as many points in start as in end.`);
          }
          if (from.part !== limb.part || from.depth !== limb.depth) {
            errors.push(`${where}: limb "${key}" changes part or depth between start and end.`);
          }
        }
      }
    }
    for (const muscle of view.muscles) {
      if (!view.end.limbs[muscle.limb]) {
        errors.push(`${where}: muscle mark on unknown limb "${muscle.limb}".`);
      }
    }
    for (const prop of view.props) {
      if (!propPoints(prop).every(inViewBox)) {
        errors.push(`${where}: prop "${prop.type}" is outside the viewBox.`);
      }
      const anchor = anchorOf(prop);
      if (anchor && 'limb' in anchor && !view.end.limbs[anchor.limb]) {
        errors.push(`${where}: prop "${prop.type}" anchored on unknown limb "${anchor.limb}".`);
      }
    }
  });
  return errors;
}

/** Checks every exercise and the ids across them. */
export function validateExercises(entries: readonly ExerciseEntry[]): string[] {
  const errors: string[] = [];
  const owners = new Map<string, string>();
  for (const { path, exercise } of entries) {
    for (const message of validateExercise(exercise, path)) errors.push(`${path}: ${message}`);
    for (const id of [exercise.id, ...(exercise.aliases ?? [])]) {
      const owner = owners.get(id);
      if (owner) errors.push(`${path}: id "${id}" is already used by ${owner}.`);
      else owners.set(id, path);
    }
  }
  return errors;
}
