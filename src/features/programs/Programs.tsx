import { useState } from 'preact/hooks';
import { locale, messages } from '../../i18n';
import { formatDate, toMinutes } from '../../i18n/format';
import { href } from '../../router';
import { storageAvailable } from '../../storage/local';
import { byRecency, deleteProgram, type SavedProgram, savedPrograms } from '../../storage/programs';
import { sessionSeconds } from '../program/session';
import { ShareButton } from '../share/ShareButton';
import { usePayload } from '../share/share';

/** One saved program; `compact` (home page) keeps only the start button. */
export function SavedRow({ saved, compact = false }: { saved: SavedProgram; compact?: boolean }) {
  const m = messages.value;
  const { program } = saved;
  const payload = usePayload(program);
  const [confirming, setConfirming] = useState(false);
  const when = saved.lastPlayedAt
    ? m.programs.lastPlayed(formatDate(saved.lastPlayedAt, locale.value))
    : m.programs.updated(formatDate(saved.updatedAt, locale.value));

  return (
    <li class="saved">
      <div>
        <h2 lang={program.lang}>
          {payload ? <a href={`#/p/${payload}`}>{program.title}</a> : program.title}
        </h2>
        <p class="muted">
          {m.program.exercises(program.items.length)} ·{' '}
          {m.program.duration(toMinutes(sessionSeconds(program)))} · {when}
        </p>
      </div>
      {confirming ? (
        <div class="saved-actions">
          <span>{m.programs.confirmDelete(program.title)}</span>
          <button type="button" class="button danger" onClick={() => deleteProgram(saved.id)}>
            {m.programs.delete}
          </button>
          <button type="button" class="button" onClick={() => setConfirming(false)}>
            {m.programs.cancel}
          </button>
        </div>
      ) : (
        <div class="saved-actions">
          {payload && (
            <a class="button primary" href={`#/p/${payload}/play`}>
              ▶ {m.programs.start}
            </a>
          )}
          {!compact && payload && (
            <a class="button" href={`#/edit/${payload}`}>
              {m.programs.edit}
            </a>
          )}
          {!compact && <ShareButton payload={payload} title={program.title} />}
          {!compact && (
            <button type="button" class="button" onClick={() => setConfirming(true)}>
              {m.programs.delete}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

export function StorageWarning() {
  return storageAvailable.value ? null : (
    <p class="disclaimer">{messages.value.programs.storageOff}</p>
  );
}

export function Programs() {
  const m = messages.value;
  const list = [...savedPrograms.value].sort(byRecency);
  return (
    <main id="main" class="page programs">
      <h1>{m.programs.title}</h1>
      <p class="lead">{m.programs.intro}</p>
      <StorageWarning />
      <p>
        <a class="button primary" href={href('new')}>
          + {m.home.create}
        </a>
      </p>
      {list.length === 0 ? (
        <p class="muted">{m.programs.empty}</p>
      ) : (
        <ul class="saved-list">
          {list.map((saved) => (
            <SavedRow key={saved.id} saved={saved} />
          ))}
        </ul>
      )}
    </main>
  );
}
