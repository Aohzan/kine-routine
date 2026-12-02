import { useMemo } from 'preact/hooks';
import { locale, messages } from '../../i18n';
import { href } from '../../router';
import { byRecency, savedPrograms } from '../../storage/programs';
import { InstallLink } from '../../ui/InstallLink';
import { SavedRow } from '../programs/Programs';
import { usePayload } from '../share/share';
import { sampleProgram } from './example';

const RECENT = 3;

export function Home() {
  const m = messages.value;
  const current = locale.value;
  const sample = usePayload(useMemo(() => sampleProgram(current), [current]));
  const recent = [...savedPrograms.value].sort(byRecency).slice(0, RECENT);

  const intro = (
    <>
      <p class="lead">{m.home.intro}</p>
      <p class="home-actions">
        <a class="button primary" href={href('new')}>
          + {m.home.create}
        </a>
        {sample && (
          <a class="button" href={`#/p/${sample}`}>
            {m.home.example}
          </a>
        )}
        <a class="button" href={href('exercises')}>
          {m.home.browse}
        </a>
        <InstallLink class="button" />
      </p>
    </>
  );

  // Once a program is saved, the page opens on it: the presentation moves below.
  if (recent.length > 0) {
    return (
      <main id="main" class="page home">
        <h1>{m.home.recent}</h1>
        <ul class="saved-list">
          {recent.map((saved) => (
            <SavedRow key={saved.id} saved={saved} compact />
          ))}
        </ul>
        <p>
          <a href={href('programs')}>{m.home.all}</a>
        </p>
        <section class="home-more">
          <h2>{m.home.title}</h2>
          {intro}
        </section>
      </main>
    );
  }

  return (
    <main id="main" class="page home">
      <h1>{m.home.title}</h1>
      {intro}
    </main>
  );
}
