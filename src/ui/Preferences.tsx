import type { Locale } from '../domain/types';
import { LOCALES, locale, messages } from '../i18n';
import { type Settings, settings, updateSettings } from '../storage/settings';
import { ThemeIcon } from './icons';

const NEXT_THEME: Record<Settings['theme'], Settings['theme']> = {
  auto: 'light',
  light: 'dark',
  dark: 'auto',
};

/** Language and theme. */
export function Preferences() {
  const m = messages.value.nav;
  const theme = settings.value.theme;
  return (
    <div class="preferences">
      <fieldset class="seg">
        <legend class="sr-only">{m.language}</legend>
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
        title={m.themes[theme]}
        aria-label={m.themes[theme]}
        onClick={() => updateSettings({ theme: NEXT_THEME[theme] })}
      >
        <ThemeIcon theme={theme} />
      </button>
    </div>
  );
}
