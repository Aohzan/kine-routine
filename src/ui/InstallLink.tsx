import { useEffect, useRef, useState } from 'preact/hooks';
import { messages } from '../i18n';
import { canOfferInstall, platform, promptInstall } from './install';

/** Steps through the browser menu, where the page cannot show the prompt itself. */
function InstallDialog({ onClose }: { onClose: () => void }) {
  const m = messages.value.install;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop closes the dialog; Escape already does natively.
    <dialog
      ref={dialog}
      class="modal"
      aria-labelledby="install-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current?.close()}
    >
      <div class="modal-box">
        <h2 id="install-title">{m.title}</h2>
        <ol class="install-steps">
          {(platform === 'ios' ? m.ios : m.android).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p class="muted">{m.why}</p>
        <p class="modal-actions">
          <button type="button" class="button primary" onClick={() => dialog.current?.close()}>
            {m.close}
          </button>
        </p>
      </div>
    </dialog>
  );
}

/** "Install the app" on phones and tablets, hidden in the installed app. */
export function InstallLink({ class: className = 'link-button' }: { class?: string }) {
  const [steps, setSteps] = useState(false);
  if (!canOfferInstall()) return null;
  return (
    <>
      <button
        type="button"
        class={className}
        onClick={() =>
          void promptInstall().then((prompted) => {
            if (!prompted) setSteps(true);
          })
        }
      >
        {messages.value.install.link}
      </button>
      {steps && <InstallDialog onClose={() => setSteps(false)} />}
    </>
  );
}
