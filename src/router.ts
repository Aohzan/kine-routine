import { signal } from '@preact/signals';

/** Route segments of a fragment: "#/exercises/knee" gives ["exercises", "knee"]. */
export function parseHash(hash: string): string[] {
  return hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter((segment) => segment !== '')
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    });
}

/** Fragment of a route, for links: href(["exercises", id]). */
export const href = (...segments: string[]) =>
  `#/${segments.map((segment) => encodeURIComponent(segment)).join('/')}`;

export const route = signal<string[]>(
  typeof location === 'undefined' ? [] : parseHash(location.hash),
);

/**
 * Counts the fragment changes. A page that rewrites its own fragment with
 * history.replaceState (the builder) is keyed on it, so that following a link
 * to the same route still gives a fresh page.
 */
export const navigation = signal(0);

/** Follows fragment changes (links, back and forward buttons). */
export function listenToHash() {
  const update = () => {
    navigation.value += 1;
    route.value = parseHash(location.hash);
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}
