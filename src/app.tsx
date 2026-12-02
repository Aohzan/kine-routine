import { computed } from '@preact/signals';
import type { FunctionComponent } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { BuilderRoute } from './features/builder/Builder';
import { History } from './features/history/History';
import { Home } from './features/home/Home';
import { ExercisePage } from './features/library/ExercisePage';
import { Library } from './features/library/Library';
import { ProgramRoute } from './features/program/ProgramRoute';
import { Programs } from './features/programs/Programs';
import { messages } from './i18n';
import { navigation, route } from './router';

/** The player fills the screen: no footer under it. */
const isPlayer = computed(() => route.value[0] === 'p' && route.value[2] === 'play');

import { Footer } from './ui/Footer';
import { Header } from './ui/Header';
import { NotFound } from './ui/NotFound';
import { Toast } from './ui/Toast';

/** Loads the pose workshop on demand; the production build drops it. */
function DevPosesLoader() {
  const [Page, setPage] = useState<FunctionComponent | null>(null);
  useEffect(() => {
    void import('./features/dev-poses/DevPoses').then((module) => setPage(() => module.DevPoses));
  }, []);
  return Page ? <Page /> : null;
}

function Page() {
  const [first, second, ...rest] = route.value;
  if (first === undefined) return <Home />;
  if (first === 'exercises' && rest.length === 0) {
    return second === undefined ? <Library /> : <ExercisePage id={second} />;
  }
  if (first === 'p' && second !== undefined && rest.length <= 1) {
    return <ProgramRoute payload={second} view={rest[0]} />;
  }
  if (first === 'programs' && second === undefined) return <Programs />;
  if (first === 'history' && second === undefined) return <History />;
  // Keyed on the navigation: the builder rewrites its own fragment.
  if (first === 'new' && second === undefined) return <BuilderRoute key={navigation.value} />;
  if (first === 'edit' && second !== undefined && rest.length === 0) {
    return <BuilderRoute key={navigation.value} payload={second} />;
  }
  if (import.meta.env.DEV && first === 'dev' && second === 'poses') return <DevPosesLoader />;
  return <NotFound />;
}

export function App() {
  return (
    <>
      <a class="skip-link" href="#main">
        {messages.value.nav.skip}
      </a>
      <Header />
      <Page />
      {!isPlayer.value && <Footer />}
      <Toast />
    </>
  );
}
