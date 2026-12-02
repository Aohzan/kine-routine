import { useEffect, useRef, useState } from 'preact/hooks';
import { messages } from '../../i18n';
import { canShareNatively, copyLink, shareLink } from './share';

type Matrix = { size: number; path: string } | 'too-long';

/** QR code as one SVG path, built from the module matrix: no markup from a library. */
async function qrMatrix(text: string): Promise<Matrix> {
  const { encode } = await import('uqr');
  try {
    const { size, data } = encode(text, { ecc: 'L', boostEcc: true, border: 2 });
    let path = '';
    data.forEach((row, y) => {
      row.forEach((on, x) => {
        if (on) path += `M${x} ${y}h1v1h-1z`;
      });
    });
    return { size, path };
  } catch {
    return 'too-long';
  }
}

/** QR code, link and share actions of a program. */
export function ShareDialog({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
}) {
  const m = messages.value;
  const dialog = useRef<HTMLDialogElement>(null);
  const [matrix, setMatrix] = useState<Matrix | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
    let active = true;
    void qrMatrix(url).then((result) => {
      if (active) setMatrix(result);
    });
    return () => {
      active = false;
    };
  }, [url]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop closes the dialog; Escape already does natively.
    <dialog
      ref={dialog}
      class="modal share-dialog"
      aria-labelledby="share-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current?.close()}
    >
      <div class="modal-box">
        <h2 id="share-title">{m.share.title}</h2>
        {matrix === 'too-long' ? (
          <p>{m.share.tooLong}</p>
        ) : (
          matrix && (
            <svg
              class="qr"
              viewBox={`0 0 ${matrix.size} ${matrix.size}`}
              shape-rendering="crispEdges"
              role="img"
              aria-label={m.share.qrLabel(title)}
            >
              <rect width={matrix.size} height={matrix.size} fill="#fff" />
              <path d={matrix.path} fill="#000" />
            </svg>
          )
        )}
        <p class="muted">{m.share.qrHint}</p>
        <label class="field">
          <span>{m.share.link}</span>
          <input
            type="text"
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
        <p class="modal-actions">
          {canShareNatively() && (
            <button type="button" class="button" onClick={() => void shareLink(url, title)}>
              {m.share.shareVia}
            </button>
          )}
          <button type="button" class="button" onClick={() => void copyLink(url)}>
            {m.share.copy}
          </button>
          <button type="button" class="button primary" onClick={() => dialog.current?.close()}>
            {m.builder.close}
          </button>
        </p>
      </div>
    </dialog>
  );
}
