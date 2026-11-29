export const MUSIC_TRACKS = [
  { id: 'quiet-keys', name: 'Quiet Keys', mood: 'Soft piano and brushed chords' },
  { id: 'blue-hour', name: 'Blue Hour', mood: 'Slow, warm evening tones' },
  { id: 'soft-garden', name: 'Soft Garden', mood: 'Airy plucks and gentle bass' },
  { id: 'still-water', name: 'Still Water', mood: 'Floating ambient harmonies' },
  { id: 'sunroom', name: 'Sunroom', mood: 'A mellow, bright little groove' },
] as const;

export type MusicTrackId = typeof MUSIC_TRACKS[number]['id'];

type Track = {
  tempo: number;
  notes: number[];
  bass: number[];
  chords: number[][];
  wave: OscillatorType;
};

const TRACK_DATA: Record<MusicTrackId, Track> = {
  'quiet-keys': {
    tempo: 82,
    notes: [60, 64, 67, 71, 67, 64, 62, 65, 69, 72, 69, 65, 59, 62, 67, 71, 67, 62, 57, 60, 64, 69, 64, 60],
    bass: [36, 43, 38, 45, 35, 43, 33, 40],
    chords: [[48, 55, 60, 64], [50, 57, 62, 65], [47, 55, 59, 62], [45, 52, 57, 60]],
    wave: 'sine',
  },
  'blue-hour': {
    tempo: 74,
    notes: [57, 60, 64, 67, 64, 60, 55, 59, 62, 67, 62, 59, 53, 57, 60, 65, 60, 57, 52, 55, 59, 64, 59, 55],
    bass: [33, 40, 35, 42, 29, 36, 31, 38],
    chords: [[45, 52, 57, 60], [43, 50, 55, 59], [41, 48, 53, 57], [40, 47, 52, 55]],
    wave: 'triangle',
  },
  'soft-garden': {
    tempo: 88,
    notes: [62, 66, 69, 74, 69, 66, 64, 67, 71, 76, 71, 67, 57, 61, 64, 69, 64, 61, 59, 62, 66, 71, 66, 62],
    bass: [38, 45, 40, 47, 33, 40, 35, 42],
    chords: [[50, 57, 62, 66], [52, 59, 64, 67], [45, 52, 57, 61], [47, 54, 59, 62]],
    wave: 'sine',
  },
  'still-water': {
    tempo: 68,
    notes: [60, 67, 64, 72, 67, 64, 59, 67, 62, 71, 67, 62, 57, 64, 60, 69, 64, 60, 55, 62, 59, 67, 62, 59],
    bass: [36, 43, 35, 42, 33, 40, 31, 38],
    chords: [[48, 55, 60, 64], [47, 54, 59, 62], [45, 52, 57, 60], [43, 50, 55, 59]],
    wave: 'sine',
  },
  sunroom: {
    tempo: 92,
    notes: [64, 67, 71, 67, 69, 72, 76, 72, 62, 66, 69, 66, 67, 71, 74, 71, 60, 64, 67, 64, 62, 65, 69, 65],
    bass: [36, 43, 40, 47, 33, 40, 36, 43],
    chords: [[48, 55, 60, 64], [52, 59, 64, 67], [45, 52, 57, 60], [43, 50, 55, 59]],
    wave: 'triangle',
  },
};

function frequency(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

class GentleMusicPlayer {
  private context: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextBeat = 0;
  private track: MusicTrackId = 'quiet-keys';
  private playing = false;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.context || !this.playing) return;
        if (document.hidden) void this.context.suspend();
        else {
          this.nextBeat = this.context.currentTime + 0.05;
          void this.context.resume();
        }
      });
    }
  }

  async play(trackId: MusicTrackId): Promise<void> {
    this.track = trackId;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;
    if (!this.context) this.context = new AudioContextConstructor();
    if (this.context.state === 'suspended') await this.context.resume();
    this.playing = true;
    this.step = 0;
    this.nextBeat = this.context.currentTime + 0.05;
    this.clearTimer();
    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 80);
  }

  stop(): void {
    this.playing = false;
    this.clearTimer();
    if (this.context?.state === 'running') void this.context.suspend();
  }

  private clearTimer(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  private schedule(): void {
    if (!this.playing || !this.context) return;
    const audio = this.context;
    const track = TRACK_DATA[this.track];
    if (document.hidden) return;
    const beat = 60 / track.tempo;
    while (this.nextBeat < audio.currentTime + 0.22) {
      const index = this.step++;
      const when = this.nextBeat;
      this.playNote(track.notes[index % track.notes.length], when, beat * 0.68, track.wave, 0.022);
      if (index % 2 === 1) this.playNote(track.notes[index % track.notes.length] + 12, when + beat * 0.48, beat * 0.25, 'sine', 0.008);
      if (index % 4 === 0) {
        this.playNote(track.bass[(index / 4) % track.bass.length], when, beat * 3.5, 'sine', 0.024);
        const chord = track.chords[Math.floor(index / 4) % track.chords.length];
        chord.forEach((note, chordTone) => this.playNote(note, when, beat * 3.7, 'triangle', chordTone === 0 ? 0.009 : 0.006));
      }
      this.nextBeat += beat;
    }
  }

  private playNote(note: number, when: number, duration: number, wave: OscillatorType, volume: number): void {
    if (!this.context) return;
    const audio = this.context;
    const oscillator = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = frequency(note);
    filter.type = 'lowpass';
    filter.frequency.value = wave === 'sine' ? 1800 : 1250;
    filter.Q.value = 0.45;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(volume, when + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.04);
  }
}

export const backgroundMusic = new GentleMusicPlayer();

export function isMusicTrackId(value: unknown): value is MusicTrackId {
  return MUSIC_TRACKS.some((track) => track.id === value);
}
