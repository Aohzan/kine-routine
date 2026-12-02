import { useEffect, useState } from 'preact/hooks';
import { encodeProgram } from '../../codec/url';
import { locale, messages } from '../../i18n';
import { href } from '../../router';
import { sampleProgram } from './example';

export function Home() {
  const m = messages.value;
  const current = locale.value;
  const [sample, setSample] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void encodeProgram(sampleProgram(current)).then((payload) => {
      if (active) setSample(payload);
    });
    return () => {
      active = false;
    };
  }, [current]);

  return (
    <main id="main" class="page home">
      <h1>{m.home.title}</h1>
      <p class="lead">{m.home.intro}</p>
      <p class="home-actions">
        {sample && (
          <a class="button primary" href={`#/p/${sample}`}>
            {m.home.example}
          </a>
        )}
        <a class="button" href={href('exercises')}>
          {m.home.browse}
        </a>
      </p>
      <p class="muted">{m.home.soon}</p>
    </main>
  );
}
