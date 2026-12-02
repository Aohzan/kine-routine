import { useEffect, useRef, useState } from 'preact/hooks';
import { addDays } from '../../engine/progression';
import { locale, messages } from '../../i18n';
import { toMinutes } from '../../i18n/format';
import { BackupError, downloadBackup, importBackup } from '../../storage/backup';
import { dayOf, deleteSession, type SessionRecord, sessions } from '../../storage/history';
import { isPersisted, requestPersistence } from '../../storage/local';
import { savedPrograms } from '../../storage/programs';
import { showToast } from '../../ui/Toast';
import { today } from '../program/session';
import { StorageWarning } from '../programs/Programs';
import { RatingChart } from './RatingChart';
import { dailyRatings, sessionDays, streak } from './stats';
import './history.css';

const RANGES = [30, 90] as const;
const PAGE = 30;

function SessionRow({ record }: { record: SessionRecord }) {
  const m = messages.value.history;
  const [confirming, setConfirming] = useState(false);
  const when = new Intl.DateTimeFormat(locale.value, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(record.startedAt));
  const details = [
    m.minutes(toMinutes(record.activeSeconds)),
    m.sets(record.setsDone, record.setsTotal),
    ...(record.completed ? [] : [m.stopped]),
    ...(record.pain === undefined ? [] : [m.rating(m.pain, record.pain)]),
    ...(record.difficulty === undefined ? [] : [m.rating(m.difficulty, record.difficulty)]),
  ];
  return (
    <li class="session">
      <div>
        <p class="session-when">
          <b>{when}</b> · {record.programTitle}
        </p>
        <p class="muted">{details.join(' · ')}</p>
        {record.comment && <p class="session-comment">{record.comment}</p>}
      </div>
      {confirming ? (
        <div class="saved-actions">
          <span>{m.confirmDelete}</span>
          <button type="button" class="button danger" onClick={() => deleteSession(record.id)}>
            {m.delete}
          </button>
          <button type="button" class="button" onClick={() => setConfirming(false)}>
            {m.cancel}
          </button>
        </div>
      ) : (
        <button type="button" class="link-button" onClick={() => setConfirming(true)}>
          {m.delete}
        </button>
      )}
    </li>
  );
}

function Backup() {
  const m = messages.value.history;
  const file = useRef<HTMLInputElement>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  useEffect(() => {
    void isPersisted().then(setPersisted);
  }, []);

  const onImport = async (input: HTMLInputElement) => {
    const chosen = input.files?.[0];
    input.value = '';
    if (!chosen) return;
    try {
      const result = importBackup(await chosen.text());
      showToast(m.imported(result.programs, result.sessions));
    } catch (error) {
      if (!(error instanceof BackupError)) throw error;
      showToast(m.importFailed);
    }
  };

  return (
    <section class="backup">
      <h2>{m.backup}</h2>
      <p>{m.backupIntro}</p>
      <p class="saved-actions">
        <button type="button" class="button" onClick={() => downloadBackup()}>
          {m.export}
        </button>
        <button type="button" class="button" onClick={() => file.current?.click()}>
          {m.import}
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => void onImport(event.currentTarget)}
        />
      </p>
      {persisted !== null && (
        <p class="muted">
          {persisted ? m.persisted : m.notPersisted}{' '}
          {!persisted && (
            <button
              type="button"
              class="link-button"
              onClick={() =>
                void requestPersistence().then((granted) => {
                  setPersisted(granted);
                  if (!granted) showToast(m.persistDenied);
                })
              }
            >
              {m.persist}
            </button>
          )}
        </p>
      )}
    </section>
  );
}

export function History() {
  const m = messages.value.history;
  const all = sessions.value;
  const [programId, setProgramId] = useState('');
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const [shown, setShown] = useState(PAGE);

  // Programs of the history, with the title of their latest session.
  const programs = new Map<string, string>();
  for (const record of all) {
    if (!programs.has(record.programId)) programs.set(record.programId, record.programTitle);
  }
  const records = programId ? all.filter((record) => record.programId === programId) : all;
  const day = today();
  const schedule = programId
    ? savedPrograms.value.find((saved) => saved.id === programId)?.program.schedule?.days
    : undefined;
  const from = addDays(day, -(range - 1));
  const ratings = dailyRatings(records, from, day);
  const stats = [
    [m.streak, m.days(streak(sessionDays(records), day, schedule))],
    [m.last30, String(records.filter((r) => dayOf(r.startedAt) > addDays(day, -30)).length)],
    [m.total, String(records.length)],
  ] as const;

  return (
    <main id="main" class="page history">
      <h1>{m.title}</h1>
      <p class="lead">{m.intro}</p>
      <StorageWarning />
      {all.length === 0 ? (
        <p class="muted">{m.empty}</p>
      ) : (
        <>
          <div class="history-filters">
            {programs.size > 1 && (
              <label class="field">
                <span>{m.program}</span>
                <select
                  value={programId}
                  onChange={(event) => {
                    setProgramId(event.currentTarget.value);
                    setShown(PAGE);
                  }}
                >
                  <option value="">{m.allPrograms}</option>
                  {[...programs].map(([id, title]) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <fieldset class="field">
              <legend>{m.range}</legend>
              <div class="seg">
                {RANGES.map((days) => (
                  <button
                    key={days}
                    type="button"
                    aria-pressed={range === days}
                    onClick={() => setRange(days)}
                  >
                    {m.days(days)}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <dl class="stats">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <section>
            <h2>{m.chartTitle}</h2>
            {ratings.length === 0 ? (
              <p class="muted">{m.noRatings}</p>
            ) : (
              <RatingChart ratings={ratings} from={from} to={day} />
            )}
          </section>
          <section>
            <h2>{m.sessions}</h2>
            <ul class="sessions">
              {records.slice(0, shown).map((record) => (
                <SessionRow key={record.id} record={record} />
              ))}
            </ul>
            {records.length > shown && (
              <button type="button" class="button" onClick={() => setShown(shown + PAGE)}>
                {m.more}
              </button>
            )}
          </section>
        </>
      )}
      <Backup />
    </main>
  );
}
