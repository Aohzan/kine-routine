import type { FunctionComponent } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { Home } from './features/home/Home';
import { ExercisePage } from './features/library/ExercisePage';
import { Library } from './features/library/Library';
import { messages } from './i18n';
import { route } from './router';
import { Footer } from './ui/Footer';
import { Header } from './ui/Header';
import { NotFound } from './ui/NotFound';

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
      <Footer />
    </>
  );
}
