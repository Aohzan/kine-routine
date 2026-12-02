import { useState } from 'preact/hooks';
import { messages } from '../../i18n';
import { ShareIcon } from '../../ui/icons';
import { ShareDialog } from './ShareDialog';
import { programUrl } from './share';

/** "Share" button: opens the QR code, the link and the system share; disabled until the link is ready. */
export function ShareButton({ payload, title }: { payload: string | null; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        class="button with-icon"
        aria-label={messages.value.share.share}
        disabled={!payload}
        onClick={() => setOpen(true)}
      >
        <ShareIcon />
        <span class="button-label">{messages.value.share.share}</span>
      </button>
      {open && payload && (
        <ShareDialog url={programUrl(payload)} title={title} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
