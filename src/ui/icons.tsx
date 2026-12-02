import type { ComponentChildren } from 'preact';
import type { Settings } from '../storage/settings';

/** Line icons, 24 × 24, drawn with the text colour; decorative: the control carries the label. */
function Icon({ children, size = 22 }: { children: ComponentChildren; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** Exercises: a figure stretching. */
export const ExercisesIcon = () => (
  <Icon>
    <circle cx="12" cy="4.5" r="2" />
    <path d="M5 9l7 1.5L19 9M12 10.5v4.5l-3.5 6M12 15l3.5 6" />
  </Icon>
);

/** Programs: a clipboard with a list. */
export const ProgramsIcon = () => (
  <Icon>
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3" />
  </Icon>
);

export const CreateIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v8M8 12h8" />
  </Icon>
);

/** History: a rising line. */
export const HistoryIcon = () => (
  <Icon>
    <path d="M4 4v16h16" />
    <path d="M7 15l4-4 3 3 5-6" />
  </Icon>
);

/** Share: three linked dots. */
export const ShareIcon = () => (
  <Icon size={20}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon size={20}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);

/** Current theme: half disc (system), sun, moon. */
export function ThemeIcon({ theme }: { theme: Settings['theme'] }) {
  return (
    <Icon>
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
    </Icon>
  );
}

export const BackIcon = () => (
  <Icon>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Icon>
);

export const PlayIcon = () => (
  <Icon size={28}>
    <path d="M8 5v14l11-7z" fill="currentColor" />
  </Icon>
);

export const PauseIcon = () => (
  <Icon size={28}>
    <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" />
  </Icon>
);

export const PrevIcon = () => (
  <Icon>
    <path d="M18 6v12l-9-6z" fill="currentColor" />
    <path d="M6 6v12" />
  </Icon>
);

export const NextIcon = () => (
  <Icon>
    <path d="M6 6v12l9-6z" fill="currentColor" />
    <path d="M18 6v12" />
  </Icon>
);

/** Restart: an arrow turning back. */
export const RestartIcon = () => (
  <Icon>
    <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" />
    <path d="M4 4v4.5h4.5" />
  </Icon>
);

export const CheckIcon = () => (
  <Icon>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
);

const Slash = () => <path d="M4 4l16 16" />;

/** Beeps: a bell, struck through when off. */
export const BeepsIcon = ({ off }: { off: boolean }) => (
  <Icon>
    <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" />
    <path d="M10 21h4" />
    {off && <Slash />}
  </Icon>
);

/** Voice: a speech bubble, struck through when off. */
export const VoiceIcon = ({ off }: { off: boolean }) => (
  <Icon>
    <path d="M4 5h16v11h-9l-5 4v-4H4z" />
    <path d="M8 9h8M8 12h5" />
    {off && <Slash />}
  </Icon>
);

export const EditIcon = () => (
  <Icon size={20}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="M13.5 6.5l4 4" />
  </Icon>
);

/** Save: a bookmark, filled with a check once saved. */
export const SaveIcon = ({ saved }: { saved: boolean }) => (
  <Icon size={20}>
    <path d="M6 3h12v18l-6-4-6 4z" fill={saved ? 'currentColor' : 'none'} />
    {saved && <path d="M9 9.5l2 2 4-4" stroke="var(--bg)" />}
  </Icon>
);

export const ChevronLeftIcon = () => (
  <Icon>
    <path d="M15 5l-7 7 7 7" />
  </Icon>
);

export const ChevronRightIcon = () => (
  <Icon>
    <path d="M9 5l7 7-7 7" />
  </Icon>
);
