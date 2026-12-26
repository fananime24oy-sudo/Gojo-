/**
 * Birthday audio engine supporting both:
 * 1) A gentle synthesized music-box melody (built-in default)
 * 2) A user-uploaded custom song (MP3, WAV, M4A, OGG) with smooth volume ramping & loop
 */

interface MelodyNote {
  freq: number;
  beats: number;
}

const MELODY: MelodyNote[] = [
  // Happy birthday to you
  { freq: 261.63, beats: 0.75 }, { freq: 261.63, beats: 0.25 },
  { freq: 293.66, beats: 1.0 },  { freq: 261.63, beats: 1.0 },
  { freq: 349.23, beats: 1.0 },  { freq: 329.63, beats: 2.0 },
  // Happy birthday to you
  { freq: 261.63, beats: 0.75 }, { freq: 261.63, beats: 0.25 },
  { freq: 293.66, beats: 1.0 },  { freq: 261.63, beats: 1.0 },
  { freq: 392.0, beats: 1.0 },   { freq: 349.23, beats: 2.0 },
  // Happy birthday dear best friend
  { freq: 261.63, beats: 0.75 }, { freq: 261.63, beats: 0.25 },
  { freq: 523.25, beats: 1.0 },  { freq: 440.0, beats: 1.0 },
  { freq: 349.23, beats: 1.0 },  { freq: 329.63, beats: 1.0 },
  { freq: 293.66, beats: 2.0 },
  // Happy birthday to you
  { freq: 466.16, beats: 0.75 }, { freq: 466.16, beats: 0.25 },
  { freq: 440.0, beats: 1.0 },   { freq: 349.23, beats: 1.0 },
  { freq: 392.0, beats: 1.0 },   { freq: 349.23, beats: 2.6 },
];

class BirthdaySoundBox {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private noteIndex = 0;
  private playing = false;
  private volume = 0.75;

  private audioEl: HTMLAudioElement | null = null;
  private customUrl: string | null = null;
  private customName: string | null = null;
  private fadeTimer: number | null = null;

  setCustomTrack(blob: Blob, name: string): void {
    this.clearFade();
    if (this.customUrl) {
      URL.revokeObjectURL(this.customUrl);
    }
    this.customUrl = URL.createObjectURL(blob);
    this.customName = name;

    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.loop = true;
      this.audioEl.preload = 'auto';
    }
    this.audioEl.src = this.customUrl;
    this.audioEl.volume = this.volume;

    // Stop music box synth if currently playing and switch cleanly to custom track
    if (this.playing) {
      this.stopSynth();
      void this.playAudioWithFade();
    }
  }

  clearCustomTrack(): void {
    this.clearFade();
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.removeAttribute('src');
      this.audioEl.load();
    }
    if (this.customUrl) {
      URL.revokeObjectURL(this.customUrl);
      this.customUrl = null;
    }
    this.customName = null;

    if (this.playing) {
      this.startSynth();
    }
  }

  getCustomTrackName(): string | null {
    return this.customName;
  }

  setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.audioEl && this.playing) {
      this.audioEl.volume = this.volume;
    }
  }

  getVolume(): number {
    return this.volume;
  }

  start(): void {
    if (this.playing) return;
    this.playing = true;

    if (this.customUrl && this.audioEl) {
      this.stopSynth();
      void this.playAudioWithFade();
    } else {
      this.startSynth();
    }
  }

  stop(): void {
    this.playing = false;
    this.stopSynth();
    this.pauseAudioWithFade();
  }

  playChime(freq = 587.33): void {
    if (!this.playing || this.customUrl) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05 * this.volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private async playAudioWithFade(): Promise<void> {
    if (!this.audioEl) return;
    this.clearFade();
    this.audioEl.volume = 0.02;
    try {
      await this.audioEl.play();
    } catch {
      // Browser autoplay restriction handled smoothly by user gesture toggle
      this.playing = false;
      return;
    }

    const target = this.volume;
    let step = 0;
    const steps = 12;
    this.fadeTimer = window.setInterval(() => {
      if (!this.audioEl) {
        this.clearFade();
        return;
      }
      step += 1;
      this.audioEl.volume = Math.min(target, (target * step) / steps);
      if (step >= steps) {
        this.clearFade();
      }
    }, 35);
  }

  private pauseAudioWithFade(): void {
    if (!this.audioEl || this.audioEl.paused) return;
    this.clearFade();
    const startVol = this.audioEl.volume;
    let step = 0;
    const steps = 8;
    this.fadeTimer = window.setInterval(() => {
      if (!this.audioEl) {
        this.clearFade();
        return;
      }
      step += 1;
      this.audioEl.volume = Math.max(0, startVol * (1 - step / steps));
      if (step >= steps) {
        this.audioEl.pause();
        this.clearFade();
      }
    }, 28);
  }

  private startSynth(): void {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.timer !== null) return;
    this.scheduleNext();
  }

  private stopSynth(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private scheduleNext(): void {
    if (!this.playing || this.customUrl || !this.ctx) return;
    const note = MELODY[this.noteIndex % MELODY.length];
    const beatMs = 460;
    const durSec = Math.max(0.28, (note.beats * beatMs) / 1000);

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note.freq, now);
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(note.freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    const peak = Math.max(0.001, 0.06 * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.15);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + durSec * 1.2);
    harmonic.stop(now + durSec * 1.2);

    this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    const extraPause = this.noteIndex === 0 ? 1100 : 0;
    this.timer = window.setTimeout(() => this.scheduleNext(), note.beats * beatMs + extraPause);
  }
}

export const soundBox = new BirthdaySoundBox();
