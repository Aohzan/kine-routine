import { messages } from '../i18n';
import { route } from '../router';
import { InstallLink } from './InstallLink';
import { Preferences } from './Preferences';

export function Footer() {
  const m = messages.value;
  return (
    <footer class="site-footer">
      <Preferences />
      <p class="disclaimer">{m.disclaimer}</p>
      <p>
        © 2026 Aohzan ·{' '}
        <a href="https://github.com/Aohzan/kine-routine/blob/main/LICENSE">{m.footer.code}</a> ·{' '}
        <a href="https://github.com/Aohzan/kine-routine/blob/main/LICENSE-CONTENT.md">
          {m.footer.content}
        </a>{' '}
        · <a href="https://github.com/Aohzan/kine-routine">{m.footer.source}</a> ·{' '}
        {m.footer.version(__APP_VERSION__)}
      </p>
      {/* The home page already offers it among its actions. */}
      {route.value.length > 0 && (
        <p>
          <InstallLink />
        </p>
      )}
    </footer>
  );
}
