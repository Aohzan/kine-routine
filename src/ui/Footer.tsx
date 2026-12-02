import { messages } from '../i18n';

export function Footer() {
  const m = messages.value;
  return (
    <footer class="site-footer">
      <p class="disclaimer">{m.disclaimer}</p>
      <p>
        © 2026 Matthieu ·{' '}
        <a href="https://github.com/Aohzan/kine-routine/blob/main/LICENSE">{m.footer.code}</a> ·{' '}
        <a href="https://github.com/Aohzan/kine-routine/blob/main/LICENSE-CONTENT.md">
          {m.footer.content}
        </a>{' '}
        · <a href="https://github.com/Aohzan/kine-routine">{m.footer.source}</a> ·{' '}
        {m.footer.version(__APP_VERSION__)}
      </p>
    </footer>
  );
}
