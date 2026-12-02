import { messages } from '../../i18n';
import { href } from '../../router';

export function Home() {
  const m = messages.value;
  return (
    <main id="main" class="page home">
      <h1>{m.home.title}</h1>
      <p class="lead">{m.home.intro}</p>
      <p>
        <a class="button primary" href={href('exercises')}>
          {m.home.browse}
        </a>
      </p>
      <p class="muted">{m.home.soon}</p>
    </main>
  );
}
