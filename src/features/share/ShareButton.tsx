import { useState } from 'preact/hooks';
import { messages } from '../../i18n';
import { ShareDialog } from './ShareDialog';
import { programUrl } from './share';

/** Share icon: three linked dots. */
function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}

/** "Share" button: opens the QR code, the link and the system share; disabled until the link is ready. */
export function ShareButton({ payload, title }: { payload: string | null; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        class="button with-icon"
        disabled={!payload}
        onClick={() => setOpen(true)}
      >
        <ShareIcon />
        {messages.value.share.share}
      </button>
      {open && payload && (
        <ShareDialog url={programUrl(payload)} title={title} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
