import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { unlockAudio } from '../../cues/audio';
import { playCue } from '../../cues/cues';
import { stopVoice } from '../../cues/voice';
import { keepScreenOn, releaseScreen } from '../../cues/wake-lock';
import type { Program } from '../../domain/types';
import { createPlayer, remainingSeconds } from '../../engine/player';
import { isEffort, type Step, totalSeconds } from '../../engine/steps';
import { getExercise } from '../../exercises/registry';
import { Slideshow } from '../../figure/Slideshow';
import { localize, type Messages, messages } from '../../i18n';
import { formatClock, toMinutes } from '../../i18n/format';
import { rateSession, sessions } from '../../storage/history';
import { settings, updateSettings } from '../../storage/settings';
import { launchConfetti } from '../../ui/confetti';
import {
  BackIcon,
  BeepsIcon,
  CheckIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RestartIcon,
  VoiceIcon,
} from '../../ui/icons';
import { showToast } from '../../ui/Toast';
import { RatingForm } from '../history/RatingForm';
import { sessionDays, streak } from '../history/stats';
import { sessionSteps, today } from '../program/session';
import { ExerciseNav } from './ExerciseNav';
import { Ring } from './Ring';
import { createRecorder } from './recorder';
import { SetDots } from './SetDots';
import './player.css';

/** "Left side · 2 of 4", or "Set 2 of 3" for a bilateral exercise. */
function describeSet(step: Step, m: Messages) {
  return step.side
    ? m.player.sideSet(m.player.side[step.side], step.set, step.setsOnSide)
    : m.player.set(step.set, step.setsOnSide);
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)
  );
}

export function PlayerPage({ payload, program }: { payload: string; program: Program }) {
  const m = messages.value;
  const exerciseOf = (item: number) => getExercise(program.items[item]?.exercise ?? '');
  const steps = useMemo(() => sessionSteps(program), [program]);
  const [announcement, setAnnouncement] = useState('');
  const [bravo, setBravo] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const confetti = useRef<HTMLCanvasElement>(null);

  const player = useMemo(
    () =>
      createPlayer(steps, performance, (event) => {
        playCue(event, exerciseOf);
        if (event.type === 'step' && !event.late) {
          const name = exerciseOf(event.step.item);
          setAnnouncement(
            `${messages.value.player.phases[event.step.kind]} · ${name ? localize(name.name) : ''} · ${describeSet(event.step, messages.value)}`,
          );
        }
        if (event.type === 'finish') {
          releaseScreen();
          setBravo(true);
          if (confetti.current) launchConfetti(confetti.current);
        }
      }),
    [steps],
  );

  const { index, elapsedMs, running, finished } = player.state.value;
  const toggle = () => {
    unlockAudio();
    player.toggle();
  };

  useEffect(() => {
    const timer = setInterval(() => player.update(), 100);
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      player.update();
      if (player.state.value.running) void keepScreenOn();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      player.pause();
      stopVoice();
      releaseScreen();
    };
  }, [player]);

  useEffect(() => {
    if (running) void keepScreenOn();
    else releaseScreen();
  }, [running]);

  // Sessions go to the history; the first one also saves the program in "My programs".
  const recorder = useMemo(() => createRecorder(program, steps), [program, steps]);
  useEffect(() => {
    const stop = player.state.subscribe((state) => recorder.track(state));
    const onHidden = () => document.visibilityState === 'hidden' && recorder.flush();
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', recorder.flush);
    return () => {
      stop();
      recorder.flush();
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', recorder.flush);
    };
  }, [player, recorder]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || dialog.current?.open) return;
      if (event.code === 'Space' && !isTyping(event.target)) {
        event.preventDefault();
        unlockAudio();
        player.toggle();
      } else if (event.key === 'ArrowRight') player.next();
      else if (event.key === 'ArrowLeft') player.prev();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [player]);

  useEffect(() => {
    if (bravo) dialog.current?.showModal();
    else dialog.current?.close();
  }, [bravo]);

  const step = steps[index];
  if (!step) {
    return (
      <main id="main" class="page">
        <p>{m.program.unknown(program.items.map((item) => item.exercise).join(', '))}</p>
      </main>
    );
  }

  const exercise = exerciseOf(step.item);
  const item = program.items[step.item];
  const name = exercise ? localize(exercise.name) : '';
  const fresh = index === 0 && elapsedMs === 0;
  const remaining = step.seconds - elapsedMs / 1000;
  const fraction = finished
    ? 0
    : step.kind === 'manual'
      ? 1
      : Math.max(0, remaining / step.seconds);
  const big = finished
    ? '✓'
    : step.kind === 'manual'
      ? formatClock(elapsedMs / 1000)
      : String(Math.ceil(remaining));
  const next = steps[index + 1];
  const nextExercise = next && next.item !== step.item ? exerciseOf(next.item) : undefined;
  const nextText = finished
    ? ''
    : !next
      ? m.player.last
      : nextExercise
        ? m.player.upNext(localize(nextExercise.name))
        : isEffort(step) && next.side && next.side !== step.side
          ? m.player.upNext(m.player.side[next.side])
          : '';
  const itemSlots = steps.filter((s) => s.item === step.item && isEffort(s));
  const items = [...new Set(steps.map((s) => s.item))];
  const efforts = steps.filter(isEffort);
  const record = bravo ? sessions.value.find((s) => s.id === recorder.sessionId()) : undefined;
  const programStreak = record
    ? streak(
        sessionDays(sessions.value.filter((s) => s.programId === record.programId)),
        today(),
        program.schedule?.days,
      )
    : 0;
  const left = remainingSeconds(steps, index, elapsedMs);
  const manual = step.kind === 'manual' && running;
  const toggleLabel = running
    ? m.player.pause
    : fresh || finished
      ? m.player.start
      : m.player.resume;
  const setupProgress = step.kind === 'setup' ? Math.min(1, elapsedMs / (step.seconds * 1000)) : 1;

  return (
    <main id="main" class="player">
      {/* Phones: this part fills the screen, the instructions come below. */}
      <div class="player-live">
        <div class="player-bar">
          <a href={`#/p/${payload}`} aria-label={m.player.back} title={m.player.back}>
            <BackIcon />
            <span class="button-label">{m.player.back}</span>
          </a>
          <span class="player-title" lang={program.lang}>
            {program.title}
          </span>
          <span class="player-left">{m.player.remaining(formatClock(left))}</span>
          <button
            type="button"
            class="icon-button"
            aria-label={m.player.restart}
            title={m.player.restart}
            onClick={() => player.restart()}
          >
            <RestartIcon />
          </button>
        </div>
        <nav class="item-tabs" aria-label={m.player.exercises}>
          {items.map((i) => {
            const itemSteps = efforts.filter((s) => s.item === i);
            const done = itemSteps.filter((s) => steps.indexOf(s) < index).length;
            const state = finished || i < step.item ? 'done' : i === step.item ? 'current' : '';
            const tabExercise = exerciseOf(i);
            return (
              <button
                key={i}
                type="button"
                class={state}
                aria-current={i === step.item ? 'step' : undefined}
                onClick={() => player.jumpToItem(i)}
              >
                {tabExercise ? localize(tabExercise.name) : ''}
                <i
                  style={{
                    width: `${state === 'done' ? 100 : state === 'current' ? (100 * done) / itemSteps.length : 0}%`,
                  }}
                />
              </button>
            );
          })}
        </nav>
        <ExerciseNav
          entries={items.map((i) => {
            const entryExercise = exerciseOf(i);
            return { item: i, name: entryExercise ? localize(entryExercise.name) : '' };
          })}
          current={items.indexOf(step.item)}
          finished={finished}
          progress={finished ? 1 : 1 - left / totalSeconds(steps)}
          onJump={(i) => player.jumpToItem(i)}
        />
        <div class="player-grid">
          <section class="player-timer">
            <Ring fraction={fraction} hold={isEffort(step) && !finished}>
              <span class={`phase${isEffort(step) ? ' effort' : ''}`}>
                {finished ? m.player.phases.finished : m.player.phases[step.kind]}
              </span>
              <span class="big" aria-hidden="true">
                {big}
              </span>
              <span class="who">{finished ? '' : describeSet(step, m)}</span>
              {!finished && step.reps !== undefined && (
                <span class="reps">{m.player.reps(step.reps)}</span>
              )}
            </Ring>
            <SetDots
              slots={itemSlots}
              current={step.slot}
              finished={finished}
              labelOf={(s) => describeSet(s, m)}
            />
            <div class="controls">
              <button
                type="button"
                class="toggle"
                aria-pressed={settings.value.beeps}
                aria-label={m.player.beeps}
                title={m.player.beeps}
                onClick={() => updateSettings({ beeps: !settings.value.beeps })}
              >
                <BeepsIcon off={!settings.value.beeps} />
              </button>
              <button
                type="button"
                aria-label={m.player.prev}
                title={m.player.prev}
                onClick={() => player.prev()}
              >
                <PrevIcon />
              </button>
              {manual ? (
                <button type="button" class="go" onClick={() => player.done()}>
                  <CheckIcon /> {m.player.done}
                </button>
              ) : (
                <button
                  type="button"
                  class="go"
                  aria-label={toggleLabel}
                  title={toggleLabel}
                  onClick={toggle}
                >
                  {running ? <PauseIcon /> : <PlayIcon />}
                </button>
              )}
              <button
                type="button"
                aria-label={m.player.next}
                title={m.player.next}
                onClick={() => player.next()}
              >
                <NextIcon />
              </button>
              <button
                type="button"
                class="toggle"
                aria-pressed={settings.value.voice}
                aria-label={m.player.voice}
                title={m.player.voice}
                onClick={() => {
                  if (settings.value.voice) stopVoice();
                  updateSettings({ voice: !settings.value.voice });
                }}
              >
                <VoiceIcon off={!settings.value.voice} />
              </button>
            </div>
            {manual ? (
              <p class="hint">
                {m.player.manualHint}{' '}
                <button type="button" class="link-button" onClick={toggle}>
                  {m.player.pause}
                </button>
              </p>
            ) : (
              <p class="next">{nextText}</p>
            )}
            <p class="sr-only" aria-live="polite">
              {announcement}
            </p>
          </section>
          <section class="stage player-stage">
            {exercise && <Slideshow views={exercise.views} name={name} progress={setupProgress} />}
          </section>
        </div>
      </div>
      <section class="player-howto">
        {exercise && (
          <>
            <h2>{name}</h2>
            <p class="target">{localize(exercise.target)}</p>
            {item?.note && (
              <p class="item-note" lang={program.lang}>
                {item.note}
              </p>
            )}
            <ol class="steps">
              {exercise.steps.map((s) => (
                <li key={s.en}>{localize(s)}</li>
              ))}
            </ol>
            {exercise.variants?.map((variant) => (
              <p key={variant.en} class="variant">
                {localize(variant)}
              </p>
            ))}
            {exercise.cautions && (
              <ul class="notes cautions">
                {exercise.cautions.map((caution) => (
                  <li key={caution.en}>{localize(caution)}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
      <canvas ref={confetti} class="confetti" />
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop closes the dialog; Escape already does natively. */}
      <dialog
        ref={dialog}
        class="bravo"
        aria-labelledby="bravo-title"
        onClose={() => setBravo(false)}
        onClick={(event) => event.target === dialog.current && setBravo(false)}
      >
        <div class="bravo-box">
          <h2 id="bravo-title">{m.finish.title}</h2>
          <p>{m.finish.summary(items.length, efforts.length, toMinutes(totalSeconds(steps)))}</p>
          {record && (
            <>
              <p class="bravo-streak">{m.finish.streak(programStreak)}</p>
              <RatingForm
                key={record.id}
                onSave={(rating) => {
                  rateSession(record.id, rating);
                  showToast(m.finish.saved);
                  setBravo(false);
                }}
                onSkip={() => setBravo(false)}
              />
            </>
          )}
          <p class="bravo-actions">
            {!record && (
              <button type="button" class="button primary" onClick={() => setBravo(false)}>
                {m.finish.close}
              </button>
            )}
            <a class="button" href={`#/p/${payload}`}>
              {m.finish.back}
            </a>
          </p>
        </div>
      </dialog>
    </main>
  );
}
