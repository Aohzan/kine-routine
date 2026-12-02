import type { ComponentChildren } from 'preact';
import { messages } from '../i18n';
import { href, route } from '../router';
import { savedPrograms } from '../storage/programs';
import { CreateIcon, ExercisesIcon, HistoryIcon, ProgramsIcon } from './icons';

function NavLink({
  to,
  current,
  icon,
  children,
}: {
  to: string;
  current: boolean;
  icon: ComponentChildren;
  children: ComponentChildren;
}) {
  return (
    <a href={href(to)} aria-current={current ? 'page' : undefined}>
      {icon}
      <span>{children}</span>
    </a>
  );
}

/** One line on every screen: icons above short labels on phones, side by side on wider screens. */
export function Header() {
  const m = messages.value.nav;
  const section = route.value[0];
  // Until a program is saved, "Create" stands where "Programs" will be.
  const hasPrograms = savedPrograms.value.length > 0;
  // Phones give the whole screen to the player, which has its own way back.
  const inPlayer = section === 'p' && route.value[2] === 'play';
  return (
    <header class={inPlayer ? 'site-header in-player' : 'site-header'}>
      <a class="brand" href={href()}>
        kine-routine
      </a>
      <nav aria-label={m.main}>
        <NavLink to="exercises" current={section === 'exercises'} icon={<ExercisesIcon />}>
          {m.exercises}
        </NavLink>
        {hasPrograms ? (
          <NavLink to="programs" current={section === 'programs'} icon={<ProgramsIcon />}>
            {m.programs}
          </NavLink>
        ) : (
          <NavLink to="new" current={section === 'new'} icon={<CreateIcon />}>
            {m.create}
          </NavLink>
        )}
        <NavLink to="history" current={section === 'history'} icon={<HistoryIcon />}>
          {m.history}
        </NavLink>
      </nav>
    </header>
  );
}
