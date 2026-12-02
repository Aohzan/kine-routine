import { useEffect, useState } from 'preact/hooks';
import { type DecodeResult, decodeProgram } from '../../codec/url';
import { messages } from '../../i18n';
import { href } from '../../router';
import { NotFound } from '../../ui/NotFound';
import { PlayerPage } from '../player/PlayerPage';
import { Overview } from './Overview';

/** Decoded links, so that going from the overview to the player does not decode again. */
const cache = new Map<string, DecodeResult>();

export function LinkError({ result }: { result: Exclude<DecodeResult, { ok: true }> }) {
  const m = messages.value.program.errors;
  const [title, text] =
    result.reason === 'newer'
      ? [m.newerTitle, m.newer]
      : result.reason === 'invalid'
        ? [m.invalidTitle, m.invalid]
        : [m.corruptTitle, m.corrupt];
  return (
    <main id="main" class="page">
      <h1>{title}</h1>
      <p class="lead">{text}</p>
      {result.reason === 'newer' ? (
        <p>
          <button type="button" class="button primary" onClick={() => location.reload()}>
            {m.reload}
          </button>
        </p>
      ) : (
        <details>
          <summary>{m.details}</summary>
          <pre class="error-detail">{result.detail}</pre>
        </details>
      )}
      <p>
        <a href={href()}>{messages.value.notFound.home}</a> ·{' '}
        <a href={href('exercises')}>{messages.value.nav.exercises}</a>
      </p>
    </main>
  );
}

/** Program of a link payload, decoded once per payload; undefined while decoding. */
export function useDecodedProgram(payload: string): DecodeResult | undefined {
  const [result, setResult] = useState<DecodeResult | undefined>(() => cache.get(payload));

  useEffect(() => {
    const cached = cache.get(payload);
    if (cached) {
      setResult(cached);
      return;
    }
    setResult(undefined);
    let active = true;
    void decodeProgram(payload).then((decoded) => {
      cache.set(payload, decoded);
      if (active) setResult(decoded);
    });
    return () => {
      active = false;
    };
  }, [payload]);

  return result;
}

export function Loading() {
  return (
    <main id="main" class="page">
      <p aria-live="polite">{messages.value.program.loading}</p>
    </main>
  );
}

/** #/p/<payload> (overview) and #/p/<payload>/play (player). */
export function ProgramRoute({ payload, view }: { payload: string; view: string | undefined }) {
  const result = useDecodedProgram(payload);
  if (!result) return <Loading />;
  if (!result.ok) return <LinkError result={result} />;
  if (view === undefined) return <Overview payload={payload} program={result.program} />;
  if (view === 'play') return <PlayerPage payload={payload} program={result.program} />;
  return <NotFound />;
}
