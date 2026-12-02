let context: AudioContext | null = null;

/** Creates or resumes the audio context; must run in a user gesture (iOS, Chrome autoplay). */
export function unlockAudio() {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    context = null;
  }
}

/** Short sine beep with a soft attack and release. */
export function beep(frequency: number, seconds: number, volume = 0.35) {
  if (!context) return;
  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(context.destination);
    const t = context.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    oscillator.start(t);
    oscillator.stop(t + seconds + 0.05);
  } catch {
    // A beep is a convenience: never break the timer for it.
  }
}
