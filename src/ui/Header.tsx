import type { Locale } from '../domain/types';
import { LOCALES, locale, messages } from '../i18n';
import { href } from '../router';
import { type Settings, settings, updateSettings } from '../storage/settings';

const NEXT_THEME: Record<Settings['theme'], Settings['theme']> = {
  auto: 'light',
  light: 'dark',
  dark: 'auto',
};
/** Icon of the current theme: half disc (system), sun, moon. */
function ThemeIcon({ theme }: { theme: Settings['theme'] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      {theme === 'auto' && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
        </>
      )}
      {theme === 'light' && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
      {theme === 'dark' && (
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />
      )}
    </svg>
  );
}

export function Header() {
  const m = messages.value;
  const theme = settings.value.theme;
  return (
    <header class="site-header">
      <a class="brand" href={href()}>
        kine-routine
      </a>
      <nav>
        <a href={href('exercises')}>{m.nav.exercises}</a>
        <a href={href('programs')}>{m.nav.programs}</a>
        <a href={href('history')}>{m.nav.history}</a>
        <a href={href('new')}>{m.nav.create}</a>
      </nav>
      <div class="header-tools">
        <fieldset class="seg">
          <legend class="sr-only">{m.nav.language}</legend>
          {LOCALES.map((code: Locale) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={locale.value === code}
              onClick={() => updateSettings({ locale: code })}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          class="icon-button"
          title={m.nav.themes[theme]}
          aria-label={m.nav.themes[theme]}
          onClick={() => updateSettings({ theme: NEXT_THEME[theme] })}
        >
          <ThemeIcon theme={theme} />
        </button>
      </div>
    </header>
  );
}
