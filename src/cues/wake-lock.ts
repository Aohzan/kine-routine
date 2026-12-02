let sentinel: WakeLockSentinel | null = null;

/** Keeps the screen on; the browser releases the lock when the page is hidden. */
export async function keepScreenOn() {
  try {
    if ('wakeLock' in navigator && !sentinel) {
      sentinel = await navigator.wakeLock.request('screen');
      sentinel.addEventListener('release', () => {
        sentinel = null;
      });
    }
  } catch {
    sentinel = null;
  }
}

export function releaseScreen() {
  void sentinel?.release();
  sentinel = null;
}
