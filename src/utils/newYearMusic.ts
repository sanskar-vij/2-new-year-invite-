/**
 * Polyphonic Web Audio arrangement of "Auld Lang Syne" (F major)
 * with warm celesta melody, lush string pad chords, and hall reverb.
 * Unlocked synchronously on the user's "Tap to Enter" gesture.
 */

type NoteEvent = {
  /** Beat offset inside the 64-beat (16-bar) loop */
  beat: number;
  /** Frequency in Hz */
  freq: number;
  /** Duration in beats */
  dur: number;
  /** Relative velocity */
  vel?: number;
};

type ChordEvent = {
  beat: number;
  notes: number[];
  dur: number;
};

const BPM = 82;
const BEAT_SEC = 60 / BPM;
const LOOP_BEATS = 64;

// Note frequencies (F major / D minor)
const N = {
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
};

// Traditional "Auld Lang Syne" melody (16 bars of 4/4, pickup included at beat 0)
const MELODY: NoteEvent[] = [
  // Pickup + Bar 1-4 (Verse A)
  { beat: 0, freq: N.C4, dur: 1, vel: 0.72 },
  { beat: 1, freq: N.F4, dur: 1.5, vel: 0.88 },
  { beat: 2.5, freq: N.F4, dur: 0.5, vel: 0.7 },
  { beat: 3, freq: N.F4, dur: 1, vel: 0.82 },
  { beat: 4, freq: N.A4, dur: 1, vel: 0.9 },
  { beat: 5, freq: N.G4, dur: 1.5, vel: 0.86 },
  { beat: 6.5, freq: N.F4, dur: 0.5, vel: 0.68 },
  { beat: 7, freq: N.G4, dur: 1, vel: 0.78 },
  { beat: 8, freq: N.A4, dur: 1, vel: 0.86 },
  { beat: 9, freq: N.F4, dur: 1.5, vel: 0.84 },
  { beat: 10.5, freq: N.F4, dur: 0.5, vel: 0.68 },
  { beat: 11, freq: N.A4, dur: 1, vel: 0.84 },
  { beat: 12, freq: N.C5, dur: 1, vel: 0.92 },
  { beat: 13, freq: N.D5, dur: 3, vel: 0.96 },

  // Bar 5-8 (Verse B)
  { beat: 16, freq: N.D5, dur: 1, vel: 0.88 },
  { beat: 17, freq: N.C5, dur: 1.5, vel: 0.92 },
  { beat: 18.5, freq: N.A4, dur: 0.5, vel: 0.72 },
  { beat: 19, freq: N.A4, dur: 1, vel: 0.82 },
  { beat: 20, freq: N.F4, dur: 1, vel: 0.84 },
  { beat: 21, freq: N.G4, dur: 1.5, vel: 0.86 },
  { beat: 22.5, freq: N.F4, dur: 0.5, vel: 0.68 },
  { beat: 23, freq: N.G4, dur: 1, vel: 0.78 },
  { beat: 24, freq: N.A4, dur: 1, vel: 0.86 },
  { beat: 25, freq: N.F4, dur: 1.5, vel: 0.84 },
  { beat: 26.5, freq: N.D4, dur: 0.5, vel: 0.66 },
  { beat: 27, freq: N.D4, dur: 1, vel: 0.74 },
  { beat: 28, freq: N.C4, dur: 1, vel: 0.76 },
  { beat: 29, freq: N.F4, dur: 3, vel: 0.9 },

  // Bar 9-12 (Chorus A: "For auld lang syne...")
  { beat: 32, freq: N.D5, dur: 1, vel: 0.9 },
  { beat: 33, freq: N.C5, dur: 1.5, vel: 0.95 },
  { beat: 34.5, freq: N.A4, dur: 0.5, vel: 0.75 },
  { beat: 35, freq: N.A4, dur: 1, vel: 0.86 },
  { beat: 36, freq: N.F4, dur: 1, vel: 0.84 },
  { beat: 37, freq: N.G4, dur: 1.5, vel: 0.88 },
  { beat: 38.5, freq: N.F4, dur: 0.5, vel: 0.7 },
  { beat: 39, freq: N.G4, dur: 1, vel: 0.82 },
  { beat: 40, freq: N.D5, dur: 1, vel: 0.9 },
  { beat: 41, freq: N.C5, dur: 1.5, vel: 0.94 },
  { beat: 42.5, freq: N.A4, dur: 0.5, vel: 0.74 },
  { beat: 43, freq: N.A4, dur: 1, vel: 0.85 },
  { beat: 44, freq: N.C5, dur: 1, vel: 0.92 },
  { beat: 45, freq: N.D5, dur: 3, vel: 0.98 },

  // Bar 13-16 (Chorus B)
  { beat: 48, freq: N.F5, dur: 1, vel: 0.96 },
  { beat: 49, freq: N.C5, dur: 1.5, vel: 0.94 },
  { beat: 50.5, freq: N.A4, dur: 0.5, vel: 0.74 },
  { beat: 51, freq: N.A4, dur: 1, vel: 0.84 },
  { beat: 52, freq: N.F4, dur: 1, vel: 0.84 },
  { beat: 53, freq: N.G4, dur: 1.5, vel: 0.88 },
  { beat: 54.5, freq: N.F4, dur: 0.5, vel: 0.7 },
  { beat: 55, freq: N.G4, dur: 1, vel: 0.8 },
  { beat: 56, freq: N.A4, dur: 1, vel: 0.86 },
  { beat: 57, freq: N.F4, dur: 1.5, vel: 0.84 },
  { beat: 58.5, freq: N.D4, dur: 0.5, vel: 0.68 },
  { beat: 59, freq: N.D4, dur: 1, vel: 0.76 },
  { beat: 60, freq: N.C4, dur: 1, vel: 0.78 },
  { beat: 61, freq: N.F4, dur: 3, vel: 0.94 },
];

const CHORDS: ChordEvent[] = [
  { beat: 1, notes: [N.F2, N.C3, N.A3], dur: 4 },
  { beat: 5, notes: [N.C3, N.G3, N.Bb3], dur: 4 },
  { beat: 9, notes: [N.F2, N.C3, N.A3], dur: 4 },
  { beat: 13, notes: [N.Bb2, N.F3, N.D4], dur: 4 },

  { beat: 17, notes: [N.F2, N.C3, N.A3], dur: 4 },
  { beat: 21, notes: [N.C3, N.G3, N.E3], dur: 4 },
  { beat: 25, notes: [N.D3, N.A3, N.F3], dur: 4 },
  { beat: 29, notes: [N.F2, N.C3, N.A3], dur: 4 },

  { beat: 33, notes: [N.F2, N.C3, N.A3], dur: 4 },
  { beat: 37, notes: [N.C3, N.G3, N.Bb3], dur: 4 },
  { beat: 41, notes: [N.F2, N.C3, N.A3], dur: 4 },
  { beat: 45, notes: [N.Bb2, N.F3, N.D4], dur: 4 },

  { beat: 49, notes: [N.F2, N.C3, N.A3], dur: 4 },
  { beat: 53, notes: [N.C3, N.G3, N.Bb3], dur: 4 },
  { beat: 57, notes: [N.D3, N.A3, N.F3], dur: 2 },
  { beat: 59, notes: [N.C3, N.G3, N.Bb3], dur: 2 },
  { beat: 61, notes: [N.F2, N.C3, N.A3], dur: 4 },
];

class NewYearMusicEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private timer: number | null = null;
  private nextLoopStart = 0;
  private scheduledUntil = 0;
  private started = false;
  private muted = false;
  private readonly targetVolume = 0.34;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;

    if (!this.ctx) {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 4600;
      filter.Q.value = 0.6;

      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.72;

      const wetBus = ctx.createGain();
      wetBus.gain.value = 0.42;

      const convolver = ctx.createConvolver();
      convolver.buffer = this.createHallImpulse(ctx, 2.4, 2.8);

      dryBus.connect(filter);
      wetBus.connect(convolver);
      convolver.connect(filter);
      filter.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.master = master;
      this.dryBus = dryBus;
      this.wetBus = wetBus;
    }

    return this.ctx;
  }

  private createHallImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return buffer;
  }

  private playCelesta(freq: number, time: number, durSec: number, vel: number) {
    const ctx = this.ctx;
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.24 * vel, time + 0.018);
    g.gain.exponentialRampToValueAtTime(0.09 * vel, time + Math.min(0.45, durSec * 0.45));
    g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.45);

    const o1 = ctx.createOscillator();
    o1.type = "sine";
    o1.frequency.setValueAtTime(freq, time);

    const o2 = ctx.createOscillator();
    o2.type = "triangle";
    o2.frequency.setValueAtTime(freq * 2, time);
    const h2Gain = ctx.createGain();
    h2Gain.gain.value = 0.14;

    o1.connect(g);
    o2.connect(h2Gain);
    h2Gain.connect(g);

    g.connect(this.dryBus);
    g.connect(this.wetBus);

    o1.start(time);
    o2.start(time);
    o1.stop(time + durSec + 0.5);
    o2.stop(time + durSec + 0.5);
  }

  private playPadNote(freq: number, time: number, durSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.052, time + 0.38);
    g.gain.setValueAtTime(0.048, time + Math.max(0.4, durSec - 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.35);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 880;

    const o1 = ctx.createOscillator();
    o1.type = "triangle";
    o1.frequency.setValueAtTime(freq, time);
    o1.detune.value = -4;

    const o2 = ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.setValueAtTime(freq, time);
    o2.detune.value = 4;

    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(this.dryBus);
    g.connect(this.wetBus);

    o1.start(time);
    o2.start(time);
    o1.stop(time + durSec + 0.45);
    o2.stop(time + durSec + 0.45);
  }

  private playEntryChime(time: number) {
    const shimmer = [N.F4, N.A4, N.C5, N.F5];
    shimmer.forEach((f, idx) => {
      this.playCelesta(f, time + idx * 0.08, 1.4, 0.72);
    });
  }

  private scheduleWindow() {
    const ctx = this.ctx;
    if (!ctx || !this.started) return;

    const lookAhead = ctx.currentTime + 0.45;
    const loopDur = LOOP_BEATS * BEAT_SEC;

    while (this.scheduledUntil < lookAhead) {
      const windowEnd = Math.min(lookAhead, this.nextLoopStart + loopDur);

      for (const note of MELODY) {
        const t = this.nextLoopStart + note.beat * BEAT_SEC;
        if (t >= this.scheduledUntil - 0.001 && t < windowEnd) {
          this.playCelesta(note.freq, t, note.dur * BEAT_SEC, note.vel ?? 0.85);
        }
      }

      for (const chord of CHORDS) {
        const t = this.nextLoopStart + chord.beat * BEAT_SEC;
        if (t >= this.scheduledUntil - 0.001 && t < windowEnd) {
          const dur = chord.dur * BEAT_SEC;
          for (const f of chord.notes) {
            this.playPadNote(f, t, dur);
          }
        }
      }

      if (windowEnd >= this.nextLoopStart + loopDur - 0.001) {
        this.nextLoopStart += loopDur;
      }
      this.scheduledUntil = windowEnd;
    }
  }

  public start() {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;

    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    if (!this.started) {
      this.started = true;
      this.playEntryChime(now + 0.02);
      this.nextLoopStart = now + 0.65;
      this.scheduledUntil = this.nextLoopStart;
      this.scheduleWindow();
      this.timer = window.setInterval(() => this.scheduleWindow(), 120);
    }

    this.muted = false;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(this.targetVolume, now + 0.9);
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;

    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);

    if (mute) {
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    } else {
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      if (!this.started) {
        this.start();
        return;
      }
      this.master.gain.linearRampToValueAtTime(this.targetVolume, now + 0.5);
    }
  }

  public isMuted() {
    return this.muted;
  }

  public stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.started = false;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const newYearMusic = new NewYearMusicEngine();
