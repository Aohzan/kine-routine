import { useState } from 'preact/hooks';
import { messages } from '../../i18n';
import { COMMENT_MAX, type Rating } from '../../storage/history';

const VALUES = Array.from({ length: 11 }, (_, i) => i);

/** 0 to 10 as a row of buttons; optional: pressing the chosen value again clears it. */
function Scale({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <fieldset class="scale">
      <legend>{label}</legend>
      <div class="scale-values">
        {VALUES.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={value === n}
            aria-label={`${label} ${n}/10`}
            onClick={() => onChange(value === n ? undefined : n)}
          >
            {n}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function RatingForm({
  onSave,
  onSkip,
}: {
  onSave: (rating: Rating) => void;
  onSkip: () => void;
}) {
  const m = messages.value;
  const [pain, setPain] = useState<number>();
  const [difficulty, setDifficulty] = useState<number>();
  const [comment, setComment] = useState('');
  const empty = pain === undefined && difficulty === undefined && comment.trim() === '';

  return (
    <form
      class="rating"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          ...(pain !== undefined && { pain }),
          ...(difficulty !== undefined && { difficulty }),
          ...(comment.trim() && { comment }),
        });
      }}
    >
      <h3>{m.finish.rateTitle}</h3>
      <Scale label={m.history.pain} value={pain} onChange={setPain} />
      <Scale label={m.history.difficulty} value={difficulty} onChange={setDifficulty} />
      <p class="muted field-hint">{m.finish.scaleHint}</p>
      <label class="field">
        <span>{m.finish.comment}</span>
        <textarea
          rows={2}
          maxLength={COMMENT_MAX}
          value={comment}
          onInput={(event) => setComment(event.currentTarget.value)}
        />
      </label>
      <p class="modal-actions">
        <button type="button" class="button" onClick={onSkip}>
          {m.finish.skip}
        </button>
        <button type="submit" class="button primary" disabled={empty}>
          {m.finish.save}
        </button>
      </p>
    </form>
  );
}
