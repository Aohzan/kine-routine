import { messages } from '../i18n';
import { href } from '../router';

export function NotFound({ message }: { message?: string }) {
  const m = messages.value;
  return (
    <main id="main" class="page">
      <h1>{m.notFound.title}</h1>
      {message && <p>{message}</p>}
      <p>
        <a href={href()}>{m.notFound.home}</a>
      </p>
    </main>
  );
}
