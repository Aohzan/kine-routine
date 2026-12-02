import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import './styles.css';
import { effect } from '@preact/signals';
import { render } from 'preact';
import { App } from './app';
import { locale } from './i18n';
import { listenToHash } from './router';
import { persistSessions } from './storage/history';
import { persistPrograms } from './storage/programs';
import { persistSettings, settings } from './storage/settings';
import { listenToInstall } from './ui/install';

effect(() => {
  const root = document.documentElement;
  root.lang = locale.value;
  const { theme } = settings.value;
  if (theme === 'auto') delete root.dataset.theme;
  else root.dataset.theme = theme;
});
persistSettings();
persistPrograms();
persistSessions();
listenToHash();
listenToInstall();

const root = document.getElementById('app');
if (root) render(<App />, root);
