import { useEffect, useState } from 'preact/hooks';
import { encodeProgram } from '../../codec/url';
import type { Program } from '../../domain/types';
import { messages } from '../../i18n';
import { showToast } from '../../ui/Toast';

/** Absolute link of a program overview, for sharing. */
export const programUrl = (payload: string) => new URL(`#/p/${payload}`, location.href).href;

/** Link payload of a program, encoded in the background; null until ready. */
export function usePayload(program: Program | null): string | null {
  const [payload, setPayload] = useState<string | null>(null);
  useEffect(() => {
    setPayload(null);
    if (!program) return;
    let active = true;
    void encodeProgram(program).then((encoded) => {
      if (active) setPayload(encoded);
    });
    return () => {
      active = false;
    };
  }, [program]);
  return payload;
}

export async function copyLink(url: string) {
  const m = messages.value.share;
  try {
    await navigator.clipboard.writeText(url);
    showToast(m.copied);
  } catch {
    showToast(m.copyFailed);
  }
}

export const canShareNatively = () => typeof navigator.share === 'function';

/** Share sheet of the system (phones, some desktops); falls back to the clipboard. */
export async function shareLink(url: string, title: string) {
  if (canShareNatively()) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
  }
  await copyLink(url);
}
