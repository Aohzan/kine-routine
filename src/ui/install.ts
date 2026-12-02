import { signal } from '@preact/signals';

/** Chromium only: lets the page show the install prompt from its own button. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type Platform = 'ios' | 'android' | 'other';

/** iPadOS reports itself as a Mac: told apart by its touch screen. */
export function detectPlatform(userAgent: string, touchPoints: number): Platform {
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) {
    return 'ios';
  }
  return /Android/.test(userAgent) ? 'android' : 'other';
}

export const platform =
  typeof navigator === 'undefined'
    ? 'other'
    : detectPlatform(navigator.userAgent, navigator.maxTouchPoints);

const deferredPrompt = signal<BeforeInstallPromptEvent | null>(null);
const installed = signal(
  typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches ||
      (navigator as { standalone?: boolean }).standalone === true),
);

/** On a phone or tablet, outside the installed app. */
export const canOfferInstall = () => platform !== 'other' && !installed.value;

/** Keeps the install prompt of the browser for the "Install" link, and notes the installation. */
export function listenToInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt.value = event as BeforeInstallPromptEvent;
  });
  window.addEventListener('appinstalled', () => {
    installed.value = true;
    deferredPrompt.value = null;
  });
}

/**
 * Shows the install prompt of the browser when it offers one (Chrome, Edge,
 * Samsung Internet on Android). Returns false when the user has to go through
 * the browser menu instead (Safari, Firefox).
 */
export async function promptInstall(): Promise<boolean> {
  const event = deferredPrompt.value;
  if (!event) return false;
  deferredPrompt.value = null;
  try {
    await event.prompt();
  } catch {
    // Refused (no user gesture, already shown): the menu steps still work.
    return false;
  }
  if ((await event.userChoice).outcome === 'accepted') installed.value = true;
  return true;
}
