import { TAG_FAMILIES } from '../../domain/tags';
import type { Exercise } from '../../domain/types';
import { messages } from '../../i18n';

/** Tag labels of an exercise, every family. */
export function TagList({ exercise }: { exercise: Exercise }) {
  const m = messages.value;
  return (
    <ul class="tags">
      {TAG_FAMILIES.flatMap((family) =>
        (exercise.tags[family] as readonly string[]).map((value) => (
          <li key={`${family}:${value}`} class={`tag tag-${family}`}>
            {(m.tags[family] as Readonly<Record<string, string>>)[value] ?? value}
          </li>
        )),
      )}
    </ul>
  );
}
