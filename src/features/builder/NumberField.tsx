import { useEffect, useState } from 'preact/hooks';

/** Whole number input: reports only values within the limits; shows the last valid one on blur. */
export function NumberField({
  label,
  value,
  limits,
  onChange,
}: {
  label: string;
  value: number;
  limits: { readonly min: number; readonly max: number };
  onChange: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <label class="field">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={limits.min}
        max={limits.max}
        step={1}
        value={text}
        onInput={(event) => {
          const raw = event.currentTarget.value;
          setText(raw);
          const number = Number(raw);
          if (
            raw !== '' &&
            Number.isInteger(number) &&
            number >= limits.min &&
            number <= limits.max
          )
            onChange(number);
        }}
        onBlur={() => setText(String(value))}
      />
    </label>
  );
}
