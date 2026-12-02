import { signal } from '@preact/signals';

const message = signal<{ text: string; id: number } | null>(null);

/** Short confirmation at the bottom of the screen, also read by screen readers. */
export function showToast(text: string) {
  const id = Date.now();
  message.value = { text, id };
  setTimeout(() => {
    if (message.value?.id === id) message.value = null;
  }, 3000);
}

export function Toast() {
  return (
    <p class="toast" role="status">
      {message.value?.text}
    </p>
  );
}
