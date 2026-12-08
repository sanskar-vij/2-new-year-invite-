/**
 * Polyphonic Web Audio arrangement of "Auld Lang Syne" (F major)
 * with warm celesta-piano melody, lush string pad chords, warm bass,
 * festive midnight chimes, hall reverb, and automatic pause/stop on
 * tab change or tab close.
 */

type NoteEvent = {
  beat: number;
  freq: number;
  dur: number;
  vel?: number;
};

type ChordEvent = {
  beat: number;
  bass: number;
  notes: number[];
  dur: number;
};

const BPM = 84;
const BEAT_SEC = 60 / BPM;
const LOOP_BEATS = 64;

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
  A5: 880.0,
  C6: 1046.5,
};

const MELODY: NoteEvent[] = [
  // Verse A
  { beat: 0, freq: N.C4, dur: 1, vel: 0.78 },
  { beat: 1, freq: N.F4, dur: 1.5, vel: 0.92 },
  { beat: 2.5, freq: N.F4, dur: 0.5, vel: 0.74 },
  { beat: 3, freq: N.F4, dur: 1, vel: 0.86 },
  { beat: 4, freq: N.A4, dur: 1, vel: 0.94 },
  { beat: 5, freq: N.G4, dur: 1.5, vel: 0.9 },
  { beat: 6.5, freq: N.F4, dur: 0.5, vel: 0.72 },
  { beat: 7, freq: N.G4, dur: 1, vel: 0.82 },
  { beat: 8, freq: N.A4, dur: 1, vel: 0.9 },
  { beat: 9, freq: N.F4, dur: 1.5, vel: 0.88 },
  { beat: 10.5, freq: N.F4, dur: 0.5, vel: 0.72 },
  { beat: 11, freq: N.A4, dur: 1, vel: 0.88 },
  { beat: 12, freq: N.C5, dur: 1, vel: 0.95 },
  { beat: 13, freq: N.D5, dur: 3, vel: 1.0 },

  // Verse B
  { beat: 16, freq: N.D5, dur: 1, vel: 0.9 },
  { beat: 17, freq: N.C5, dur: 1.5, vel: 0.94 },
  { beat: 18.5, freq: N.A4, dur: 0.5, vel: 0.75 },
  { beat: 19, freq: N.A4, dur: 1, vel: 0.85 },
  { beat: 20, freq: N.F4, dur: 1, vel: 0.86 },
  { beat: 21, freq: N.G4, dur: 1.5, vel: 0.9 },
  { beat: 22.5, freq: N.F4, dur: 0.5, vel: 0.72 },
  { beat: 23, freq: N.G4, dur: 1, vel: 0.82 },
  { beat: 24, freq: N.A4, dur: 1, vel: 0.88 },
  { beat: 25, freq: N.F4, dur: 1.5, vel: 0.86 },
  { beat: 26.5, freq: N.D4, dur: 0.5, vel: 0.7 },
  { beat: 27, freq: N.D4, dur: 1, vel: 0.78 },
  { beat: 28, freq: N.C4, dur: 1, vel: 0.8 },
  { beat: 29, freq: N.F4, dur: 3, vel: 0.94 },

  // Chorus A
  { beat: 32, freq: N.D5, dur: 1, vel: 0.92 },
  { beat: 33, freq: N.C5, dur: 1.5, vel: 0.98 },
  { beat: 34.5, freq: N.A4, dur: 0.5, vel: 0.78 },
  { beat: 35, freq: N.A4, dur: 1, vel: 0.88 },
  { beat: 36, freq: N.F4, dur: 1, vel: 0.86 },
  { beat: 37, freq: N.G4, dur: 1.5, vel: 0.9 },
  { beat: 38.5, freq: N.F4, dur: 0.5, vel: 0.74 },
  { beat: 39, freq: N.G4, dur: 1, vel: 0.84 },
  { beat: 40, freq: N.D5, dur: 1, vel: 0.92 },
  { beat: 41, freq: N.C5, dur: 1.5, vel: 0.96 },
  { beat: 42.5, freq: N.A4, dur: 0.5, vel: 0.76 },
  { beat: 43, freq: N.A4, dur: 1, vel: 0.88 },
  { beat: 44, freq: N.C5, dur: 1, vel: 0.94 },
  { beat: 45, freq: N.D5, dur: 3, vel: 1.0 },

  // Chorus B
  { beat: 48, freq: N.F5, dur: 1, vel: 0.98 },
  { beat: 49, freq: N.C5, dur: 1.5, vel: 0.96 },
  { beat: 50.5, freq: N.A4, dur: 0.5, vel: 0.76 },
  { beat: 51, freq: N.A4, dur: 1, vel: 0.86 },
  { beat: 52, freq: N.F4, dur: 1, vel: 0.86 },
  { beat: 53, freq: N.G4, dur: 1.5, vel: 0.9 },
  { beat: 54.5, freq: N.F4, dur: 0.5, vel: 0.74 },
  { beat: 55, freq: N.G4, dur: 1, vel: 0.82 },
  { beat: 56, freq: N.A4, dur: 1, vel: 0.88 },
  { beat: 57, freq: N.F4, dur: 1.5, vel: 0.86 },
  { beat: 58.5, freq: N.D4, dur: 0.5, vel: 0.72 },
  { beat: 59, freq: N.D4, dur: 1, vel: 0.78 },
  { beat: 60, freq: N.C4, dur: 1, vel: 0.8 },
  { beat: 61, freq: N.F4, dur: 3, vel: 0.96 },
];

const CHORDS: ChordEvent[] = [
  { beat: 1, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },
  { beat: 5, bass: N.C3, notes: [N.G3, N.Bb3, N.E4], dur: 4 },
  { beat: 9, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },
  { beat: 13, bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4], dur: 4 },

  { beat: 17, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },
  { beat: 21, bass: N.C3, notes: [N.G3, N.C4, N.E4], dur: 4 },
  { beat: 25, bass: N.D3, notes: [N.A3, N.D4, N.F4], dur: 4 },
  { beat: 29, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },

  { beat: 33, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },
  { beat: 37, bass: N.C3, notes: [N.G3, N.Bb3, N.E4], dur: 4 },
  { beat: 41, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },
  { beat: 45, bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4], dur: 4 },

  { beat: 49, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },
  { beat: 53, bass: N.C3, notes: [N.G3, N.Bb3, N.E4], dur: 4 },
  { beat: 57, bass: N.D3, notes: [N.A3, N.D4, N.F4], dur: 2 },
  { beat: 59, bass: N.C3, notes: [N.G3, N.Bb3, N.E4], dur: 2 },
  { beat: 61, bass: N.F2, notes: [N.C3, N.F3, N.A3], dur: 4 },
];

class NewYearMusicEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private timer: number | null = null;
  private suspendTimer: number | null = null;
  private nextLoopStart = 0;
  private scheduledUntil = 0;
  private started = false;
  private muted = false;
  private pausedByVisibility = false;
  private listenersBound = false;
  private readonly targetVolume = 0.58;

  private bindLifecycleListeners() {
    if (this.listenersBound || typeof window === "undefined") return;
    this.listenersBound = true;

    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    window.addEventListener("pagehide", this.handlePageHide);
    window.addEventListener("beforeunload", this.handleBeforeUnload);
  }

  private handleVisibilityChange = () => {
    if (document.hidden) {
      this.pauseForBackground();
    } else {
      this.resumeFromBackground();
    }
  };

  private handlePageHide = (e: PageTransitionEvent) => {
    if (!e.persisted) {
      this.stop();
    } else {
      this.pauseForBackground();
    }
  };

  private handleBeforeUnload = () => {
    this.stop();
  };

  private pauseForBackground() {
    if (!this.started || !this.ctx || !this.master) return;
    this.pausedByVisibility = true;

    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }

    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.0001, now + 0.08);

    const ctxRef = this.ctx;
    this.suspendTimer = window.setTimeout(() => {
      this.suspendTimer = null;
      if (this.pausedByVisibility && ctxRef.state === "running") {
        void ctxRef.suspend();
      }
    }, 95);
  }

  private resumeFromBackground() {
    if (!this.pausedByVisibility || !this.started || !this.ctx || !this.master) return;
    this.pausedByVisibility = false;

    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }

    if (this.muted) return;

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    // Reset lookahead to current time so skipped beats don't burst all at once
    this.nextLoopStart = now + 0.08;
    this.scheduledUntil = this.nextLoopStart;
    this.scheduleWindow();

    if (this.timer === null) {
      this.timer = window.setInterval(() => this.scheduleWindow(), 120);
    }

    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.linearRampToValueAtTime(this.targetVolume, now + 0.45);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    this.bindLifecycleListeners();

    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;

    if (!this.ctx) {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.18;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 5400;
      filter.Q.value = 0.55;

      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.78;

      const wetBus = ctx.createGain();
      wetBus.gain.value = 0.44;

      const convolver = ctx.createConvolver();
      convolver.buffer = this.createHallImpulse(ctx, 2.3, 2.7);

      dryBus.connect(filter);
      wetBus.connect(convolver);
      convolver.connect(filter);
      filter.connect(compressor);
      compressor.connect(master);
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
    g.gain.linearRampToValueAtTime(0.28 * vel, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.11 * vel, time + Math.min(0.42, durSec * 0.45));
    g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.48);

    const o1 = ctx.createOscillator();
    o1.type = "sine";
    o1.frequency.setValueAtTime(freq, time);

    const o2 = ctx.createOscillator();
    o2.type = "triangle";
    o2.frequency.setValueAtTime(freq * 2, time);
    const h2Gain = ctx.createGain();
    h2Gain.gain.value = 0.16;

    o1.connect(g);
    o2.connect(h2Gain);
    h2Gain.connect(g);

    g.connect(this.dryBus);
    g.connect(this.wetBus);

    o1.start(time);
    o2.start(time);
    o1.stop(time + durSec + 0.52);
    o2.stop(time + durSec + 0.52);
  }

  private playBass(freq: number, time: number, durSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.dryBus) return;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.14, time + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.25);

    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, time);
    o.connect(g);
    g.connect(this.dryBus);

    o.start(time);
    o.stop(time + durSec + 0.3);
  }

  private playPadNote(freq: number, time: number, durSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.056, time + 0.35);
    g.gain.setValueAtTime(0.05, time + Math.max(0.4, durSec - 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.35);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 960;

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

  private playMidnightBell(freq: number, time: number) {
    const ctx = this.ctx;
    if (!ctx || !this.wetBus) return;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.11, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 1.8);

    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, time);
    o.connect(g);
    g.connect(this.wetBus);

    o.start(time);
    o.stop(time + 1.85);
  }

  private playEntryChime(time: number) {
    const shimmer = [N.F4, N.A4, N.C5, N.F5, N.A5];
    shimmer.forEach((f, idx) => {
      this.playCelesta(f, time + idx * 0.08, 1.45, 0.8);
    });
  }

  private scheduleWindow() {
    const ctx = this.ctx;
    if (!ctx || !this.started || this.pausedByVisibility) return;

    const lookAhead = ctx.currentTime + 0.45;
    const loopDur = LOOP_BEATS * BEAT_SEC;

    while (this.scheduledUntil < lookAhead) {
      const windowEnd = Math.min(lookAhead, this.nextLoopStart + loopDur);

      for (const note of MELODY) {
        const t = this.nextLoopStart + note.beat * BEAT_SEC;
        if (t >= this.scheduledUntil - 0.001 && t < windowEnd) {
          this.playCelesta(note.freq, t, note.dur * BEAT_SEC, note.vel ?? 0.88);
        }
      }

      for (const chord of CHORDS) {
        const t = this.nextLoopStart + chord.beat * BEAT_SEC;
        if (t >= this.scheduledUntil - 0.001 && t < windowEnd) {
          const dur = chord.dur * BEAT_SEC;
          this.playBass(chord.bass, t, dur);
          for (const f of chord.notes) {
            this.playPadNote(f, t, dur);
          }
          if (chord.beat === 1 || chord.beat === 33) {
            this.playMidnightBell(N.C6, t);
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

    this.pausedByVisibility = false;
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }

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
    } else if (this.timer === null) {
      this.nextLoopStart = now + 0.08;
      this.scheduledUntil = this.nextLoopStart;
      this.scheduleWindow();
      this.timer = window.setInterval(() => this.scheduleWindow(), 120);
    }

    this.muted = false;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(this.targetVolume, now + 0.75);
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;

    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);

    if (mute) {
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.3);
    } else {
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      if (!this.started) {
        this.start();
        return;
      }
      if (this.timer === null && !document.hidden) {
        this.nextLoopStart = now + 0.08;
        this.scheduledUntil = this.nextLoopStart;
        this.scheduleWindow();
        this.timer = window.setInterval(() => this.scheduleWindow(), 120);
      }
      this.master.gain.linearRampToValueAtTime(this.targetVolume, now + 0.45);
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
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    this.started = false;
    this.pausedByVisibility = false;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.master = null;
      this.dryBus = null;
      this.wetBus = null;
    }
  }
}

export const newYearMusic = new NewYearMusicEngine();
