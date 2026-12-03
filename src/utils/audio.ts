/**
 * Cross-platform Audio Engine:
 * - Synthesizes gentle, musical, Candy-Kingdom 16-bit PCM WAV sounds in memory
 *   (soft sine/glockenspiel envelopes, comfortable balanced mastering, zero harsh sweeps)
 * - Uses pre-warmed polyphonic HTML5 <audio> pools so all sounds play cleanly across
 *   Desktop, Android, and iOS/iPadOS Safari (even with Silent Switch toggled ON)
 * - Pre-renders Combo pitch steps directly in PCM so playbackRate DSP warping never occurs
 */

type AudioSessionNavigator = Navigator & {
  audioSession?: {
    type: 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record';
  };
};

interface NoteSpec {
  f: number;
  d: number;
  gap?: number;
  isFinal?: boolean;
}

type SfxKey =
  | 'click'
  | 'flip'
  | 'match1'
  | 'match2'
  | 'match3'
  | 'match4'
  | 'match5'
  | 'mismatch'
  | 'powerup'
  | 'link'
  | 'crushSwap'
  | 'crushMismatch'
  | 'crushMatch1'
  | 'crushMatch2'
  | 'crushMatch3'
  | 'crushMatch4'
  | 'crushMatch5'
  | 'crushMatch6'
  | 'crushPowerup'
  | 'crushVictory'
  | 'sliceJuicy'
  | 'sliceCombo'
  | 'sliceBomb'
  | 'sliceFever';

const HAPPY_BIRTHDAY_MELODY: NoteSpec[] = [
  // Phrase 1: Hap-py birth-day to you
  { f: 523.25, d: 0.25 },
  { f: 523.25, d: 0.17 },
  { f: 587.33, d: 0.40 },
  { f: 523.25, d: 0.40 },
  { f: 698.46, d: 0.40 },
  { f: 659.25, d: 0.72, gap: 0.09 },

  // Phrase 2: Hap-py birth-day to you
  { f: 523.25, d: 0.25 },
  { f: 523.25, d: 0.17 },
  { f: 587.33, d: 0.40 },
  { f: 523.25, d: 0.40 },
  { f: 783.99, d: 0.40 },
  { f: 698.46, d: 0.72, gap: 0.09 },

  // Phrase 3: Hap-py birth-day dear superstar
  { f: 523.25, d: 0.25 },
  { f: 523.25, d: 0.17 },
  { f: 1046.5, d: 0.40 },
  { f: 880.0, d: 0.40 },
  { f: 698.46, d: 0.40 },
  { f: 659.25, d: 0.40 },
  { f: 587.33, d: 0.68, gap: 0.09 },

  // Phrase 4: Hap-py birth-day to you!
  { f: 932.33, d: 0.25 },
  { f: 932.33, d: 0.17 },
  { f: 880.0, d: 0.40 },
  { f: 698.46, d: 0.40 },
  { f: 783.99, d: 0.40 },
  { f: 698.46, d: 1.05, isFinal: true },
];

interface PcmSpec {
  samples: Float32Array;
  sampleRate: number;
  peak: number;
}

function normalizeSamples(floatSamples: Float32Array, targetPeak: number): Float32Array {
  const numSamples = floatSamples.length;
  let maxAmp = 0;
  for (let i = 0; i < numSamples; i++) {
    const abs = Math.abs(floatSamples[i]);
    if (abs > maxAmp) maxAmp = abs;
  }
  const norm = maxAmp > 0.0001 ? targetPeak / maxAmp : 0;
  const out = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    out[i] = Math.max(-1, Math.min(1, floatSamples[i] * norm));
  }
  return out;
}

function encodeWavDataUri(
  floatSamples: Float32Array,
  sampleRate: number,
  targetPeak: number = 0.55
): string {
  const numSamples = floatSamples.length;
  const normalized = normalizeSamples(floatSamples, targetPeak);

  const dataBytes = numSamples * 2;
  const totalBytes = 44 + dataBytes;
  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = normalized[i];
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  const chunkSize = 8192;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

/**
 * Pure, gentle marimba/bubble tap (smooth sine fade-in/fade-out, zero aliasing or buzz)
 */
function renderSoftPluckPcm(
  startFreq: number,
  endFreq: number,
  durationSec: number,
  peak: number = 0.45,
  sampleRate: number = 22050
): PcmSpec {
  const numSamples = Math.ceil(durationSec * sampleRate);
  const samples = new Float32Array(numSamples);
  let phase = 0;
  const attackSamples = Math.max(1, Math.floor(0.005 * sampleRate));
  const tailSamples = Math.max(1, Math.floor(0.012 * sampleRate));

  for (let i = 0; i < numSamples; i++) {
    const progress = i / numSamples;
    const freq = startFreq + (endFreq - startFreq) * progress;
    phase += (2 * Math.PI * freq) / sampleRate;

    const envAttack = i < attackSamples ? i / attackSamples : 1;
    const envEnd = i > numSamples - tailSamples ? (numSamples - i) / tailSamples : 1;
    const envDecay = Math.exp(-progress * 4.5);
    samples[i] = Math.sin(phase) * envAttack * envEnd * envDecay;
  }

  return { samples: normalizeSamples(samples, peak), sampleRate, peak };
}

/**
 * Sweet glockenspiel / music-box notes with smooth fade-out tail (zero clicks)
 */
function renderBellNotesPcm(
  notes: Array<{ f: number; offset: number; dur: number; shimmer?: number }>,
  totalSec: number,
  peak: number = 0.52,
  sampleRate: number = 22050
): PcmSpec {
  const numSamples = Math.ceil(totalSec * sampleRate);
  const samples = new Float32Array(numSamples);

  for (const note of notes) {
    const startIdx = Math.floor(note.offset * sampleRate);
    const noteSamples = Math.floor(note.dur * sampleRate);
    const attackSamples = Math.max(1, Math.floor(0.008 * sampleRate));
    const tailSamples = Math.max(1, Math.floor(0.025 * sampleRate));
    const shimmer = note.shimmer ?? 0.14;

    for (let i = 0; i < noteSamples; i++) {
      const idx = startIdx + i;
      if (idx >= numSamples) break;
      const t = i / sampleRate;
      const envAttack = i < attackSamples ? i / attackSamples : 1;
      const envEnd = i > noteSamples - tailSamples ? (noteSamples - i) / tailSamples : 1;
      const envDecay = Math.exp(-t * (4.8 / Math.max(note.dur, 0.12)));

      const s =
        Math.sin(2 * Math.PI * note.f * t) * 0.85 +
        Math.sin(2 * Math.PI * note.f * 2 * t) * shimmer * Math.exp(-t * 8);
      samples[idx] += s * envAttack * envEnd * envDecay;
    }
  }

  return { samples: normalizeSamples(samples, peak), sampleRate, peak };
}

/**
 * Cute bouncy jelly / water-bubble pitch glide (smooth keyframe curve, playful cartoon feel)
 */
function renderJellyBoopPcm(
  keyframes: Array<{ t: number; f: number }>,
  totalSec: number,
  peak: number = 0.52,
  sampleRate: number = 22050
): PcmSpec {
  const numSamples = Math.ceil(totalSec * sampleRate);
  const samples = new Float32Array(numSamples);
  let phase = 0;
  const attackSamples = Math.max(1, Math.floor(0.006 * sampleRate));
  const tailSamples = Math.max(1, Math.floor(0.016 * sampleRate));

  const sampleFreqAt = (sec: number) => {
    if (keyframes.length === 0) return 520;
    if (sec <= keyframes[0].t) return keyframes[0].f;
    for (let k = 0; k < keyframes.length - 1; k++) {
      const a = keyframes[k];
      const b = keyframes[k + 1];
      if (sec <= b.t) {
        const u = Math.max(0, Math.min(1, (sec - a.t) / Math.max(0.0001, b.t - a.t)));
        const smooth = u * u * (3 - 2 * u);
        return a.f + (b.f - a.f) * smooth;
      }
    }
    return keyframes[keyframes.length - 1].f;
  };

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const progress = i / numSamples;
    const freq = sampleFreqAt(t);
    phase += (2 * Math.PI * freq) / sampleRate;

    const envAttack = i < attackSamples ? i / attackSamples : 1;
    const envEnd = i > numSamples - tailSamples ? (numSamples - i) / tailSamples : 1;
    const envDecay = Math.exp(-progress * 2.4);

    const wave =
      Math.sin(phase) * 0.72 +
      Math.sin(phase * 2) * 0.22 * Math.exp(-progress * 3.0) +
      Math.sin(phase * 3) * 0.06 * Math.exp(-progress * 5.5);
    samples[i] = wave * envAttack * envEnd * envDecay;
  }

  return { samples: normalizeSamples(samples, peak), sampleRate, peak };
}

/**
 * Dreamy celesta / music-box chimes with delicate chorus shimmer & optional cute bubble pop transient
 */
function renderCuteCelestaPcm(
  notes: Array<{ f: number; offset: number; dur: number; pop?: boolean; warmPad?: boolean }>,
  totalSec: number,
  peak: number = 0.56,
  sampleRate: number = 22050
): PcmSpec {
  const numSamples = Math.ceil(totalSec * sampleRate);
  const samples = new Float32Array(numSamples);

  for (const note of notes) {
    const startIdx = Math.floor(note.offset * sampleRate);
    const noteSamples = Math.floor(note.dur * sampleRate);
    const attackSamples = Math.max(1, Math.floor(0.006 * sampleRate));
    const tailSamples = Math.max(1, Math.floor(0.03 * sampleRate));

    for (let i = 0; i < noteSamples; i++) {
      const idx = startIdx + i;
      if (idx >= numSamples) break;
      const t = i / sampleRate;
      const envAttack = i < attackSamples ? i / attackSamples : 1;
      const envEnd = i > noteSamples - tailSamples ? (noteSamples - i) / tailSamples : 1;
      const envDecay = Math.exp(-t * (note.warmPad ? 2.6 : 5.2 / Math.max(note.dur, 0.14)));

      let s =
        Math.sin(2 * Math.PI * note.f * t) * 0.56 +
        Math.sin(2 * Math.PI * (note.f + 1.6) * t) * 0.14 +
        Math.sin(2 * Math.PI * note.f * 2 * t) * 0.22 * Math.exp(-t * 8.5) +
        Math.sin(2 * Math.PI * note.f * 3 * t) * 0.08 * Math.exp(-t * 14);

      if (note.pop && t < 0.026) {
        const popProgress = t / 0.026;
        const popFreq = note.f * (0.72 + popProgress * 0.65);
        s += Math.sin(2 * Math.PI * popFreq * t) * 0.35 * (1 - popProgress);
      }

      samples[idx] += s * envAttack * envEnd * envDecay;
    }
  }

  return { samples: normalizeSamples(samples, peak), sampleRate, peak };
}

export interface HappyBirthdayBufferSpec {
  samples: Float32Array;
  sampleRate: number;
  durationSec: number;
  noteEvents: Array<{ start: number; dur: number; f: number }>;
}

export function getHappyBirthdayBufferSpec(): HappyBirthdayBufferSpec {
  const sampleRate = 22050;
  let totalDuration = 0.05;
  const scheduled = HAPPY_BIRTHDAY_MELODY.map((note) => {
    const start = totalDuration;
    totalDuration += note.d + (note.gap ?? 0.025);
    return { ...note, start };
  });
  totalDuration += 0.3;

  const numSamples = Math.ceil(totalDuration * sampleRate);
  const samples = new Float32Array(numSamples);

  for (const note of scheduled) {
    const startIdx = Math.floor(note.start * sampleRate);
    const noteLengthSec = note.d + 0.14;
    const noteSamples = Math.floor(noteLengthSec * sampleRate);
    const attackSamples = Math.max(1, Math.floor(0.014 * sampleRate));
    const decayRate = note.isFinal ? 2.4 : 4.2;

    for (let i = 0; i < noteSamples; i++) {
      const idx = startIdx + i;
      if (idx >= numSamples) break;
      const t = i / sampleRate;
      const envAttack = i < attackSamples ? i / attackSamples : 1;
      const envDecay = Math.exp(-t * decayRate);
      const envTail = t > note.d ? Math.max(0, 1 - (t - note.d) / 0.14) : 1;
      const env = envAttack * envDecay * envTail;

      let sample =
        Math.sin(2 * Math.PI * note.f * t) * 0.65 +
        Math.sin(2 * Math.PI * note.f * 2 * t) * 0.2 +
        Math.sin(2 * Math.PI * note.f * 3 * t) * 0.06 * Math.exp(-t * 9);

      if (note.isFinal) {
        sample +=
          (Math.sin(2 * Math.PI * 349.23 * t) * 0.26 +
            Math.sin(2 * Math.PI * 440.0 * t) * 0.2 +
            Math.sin(2 * Math.PI * 523.25 * t) * 0.16) *
          Math.exp(-t * 1.9);
      }

      samples[idx] += sample * env;
    }
  }

  // Normalize to clean target peak 0.62
  let maxAmp = 0;
  for (let i = 0; i < numSamples; i++) {
    const abs = Math.abs(samples[i]);
    if (abs > maxAmp) maxAmp = abs;
  }
  const norm = maxAmp > 0.0001 ? 0.62 / maxAmp : 0;
  for (let i = 0; i < numSamples; i++) {
    samples[i] = Math.max(-1, Math.min(1, samples[i] * norm));
  }

  return {
    samples,
    sampleRate,
    durationSec: numSamples / sampleRate,
    noteEvents: scheduled.map((n) => ({ start: n.start, dur: n.d, f: n.f })),
  };
}

class SoundEffects {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private listeners: Set<(muted: boolean) => void> = new Set();

  private sfxPcms: Partial<Record<SfxKey | 'victory' | 'birthday' | 'silent', PcmSpec>> = {};
  private sfxAudioBuffers: Partial<Record<SfxKey | 'victory', AudioBuffer>> = {};
  private sfxUris: Partial<Record<SfxKey | 'victory' | 'birthday' | 'silent', string>> = {};
  private sfxPools: Partial<Record<SfxKey, HTMLAudioElement[]>> = {};
  private sfxPoolCursor: Record<SfxKey, number> = {
    click: 0,
    flip: 0,
    match1: 0,
    match2: 0,
    match3: 0,
    match4: 0,
    match5: 0,
    mismatch: 0,
    powerup: 0,
    link: 0,
    crushSwap: 0,
    crushMismatch: 0,
    crushMatch1: 0,
    crushMatch2: 0,
    crushMatch3: 0,
    crushMatch4: 0,
    crushMatch5: 0,
    crushMatch6: 0,
    crushPowerup: 0,
    crushVictory: 0,
    sliceJuicy: 0,
    sliceCombo: 0,
    sliceBomb: 0,
    sliceFever: 0,
  };

  private victoryAudio: HTMLAudioElement | null = null;
  private victoryUnlocked: boolean = false;
  private victoryUnlockInFlight: boolean = false;

  private birthdayAudio: HTMLAudioElement | null = null;
  private birthdayOnEnded: (() => void) | null = null;
  private birthdayNodes: OscillatorNode[] = [];
  private birthdayMasterGain: GainNode | null = null;

  private gestureUnlockBound: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('pairmaster_audio_muted');
      if (saved !== null) {
        this.isMuted = Boolean(JSON.parse(saved));
      }
    } catch {
      this.isMuted = false;
    }

    this.bindGlobalUnlock();
  }

  public subscribe(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((fn) => {
      try {
        fn(this.isMuted);
      } catch {
        // Ignore subscriber error
      }
    });
  }

  private enablePlaybackAudioSession() {
    if (typeof navigator !== 'undefined') {
      const nav = navigator as AudioSessionNavigator;
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        try {
          nav.audioSession.type = 'playback';
        } catch {
          // Ignore unsupported audioSession assignment
        }
      }
    }
  }

  private getPcmSpec(key: SfxKey | 'victory' | 'birthday' | 'silent'): PcmSpec {
    if (this.sfxPcms[key]) return this.sfxPcms[key]!;

    let spec: PcmSpec;
    switch (key) {
      case 'silent':
        spec = { samples: new Float32Array(400), sampleRate: 22050, peak: 0 };
        break;
      case 'click':
        spec = renderSoftPluckPcm(740, 520, 0.048, 0.38);
        break;
      case 'flip':
        spec = renderSoftPluckPcm(390, 580, 0.072, 0.44);
        break;
      case 'mismatch':
        spec = renderBellNotesPcm(
          [
            { f: 329.63, offset: 0, dur: 0.09, shimmer: 0.04 },
            { f: 261.63, offset: 0.08, dur: 0.14, shimmer: 0.04 },
          ],
          0.24,
          0.44
        );
        break;
      case 'link':
        spec = renderBellNotesPcm(
          [
            { f: 783.99, offset: 0, dur: 0.09, shimmer: 0.1 },
            { f: 1046.5, offset: 0.045, dur: 0.14, shimmer: 0.14 },
          ],
          0.2,
          0.48
        );
        break;
      case 'match1':
        spec = renderBellNotesPcm(
          [
            { f: 523.25, offset: 0, dur: 0.22 },
            { f: 659.25, offset: 0.06, dur: 0.28 },
          ],
          0.36,
          0.54
        );
        break;
      case 'match2':
        spec = renderBellNotesPcm(
          [
            { f: 587.33, offset: 0, dur: 0.22 },
            { f: 739.99, offset: 0.06, dur: 0.28 },
          ],
          0.36,
          0.54
        );
        break;
      case 'match3':
        spec = renderBellNotesPcm(
          [
            { f: 659.25, offset: 0, dur: 0.22 },
            { f: 830.61, offset: 0.06, dur: 0.28 },
          ],
          0.36,
          0.54
        );
        break;
      case 'match4':
        spec = renderBellNotesPcm(
          [
            { f: 783.99, offset: 0, dur: 0.22 },
            { f: 987.77, offset: 0.06, dur: 0.28 },
          ],
          0.36,
          0.54
        );
        break;
      case 'match5':
        spec = renderBellNotesPcm(
          [
            { f: 880.0, offset: 0, dur: 0.22 },
            { f: 1046.5, offset: 0.06, dur: 0.3 },
          ],
          0.38,
          0.54
        );
        break;
      case 'powerup':
        spec = renderBellNotesPcm(
          [
            { f: 587.33, offset: 0, dur: 0.14 },
            { f: 739.99, offset: 0.045, dur: 0.16 },
            { f: 880.0, offset: 0.09, dur: 0.18 },
            { f: 1174.66, offset: 0.135, dur: 0.24 },
          ],
          0.39,
          0.5
        );
        break;
      case 'victory':
        spec = renderBellNotesPcm(
          [
            { f: 523.25, offset: 0, dur: 0.14 },
            { f: 659.25, offset: 0.11, dur: 0.14 },
            { f: 783.99, offset: 0.22, dur: 0.14 },
            { f: 1046.5, offset: 0.33, dur: 0.44 },
            { f: 523.25, offset: 0.33, dur: 0.44, shimmer: 0 },
            { f: 783.99, offset: 0.33, dur: 0.44, shimmer: 0 },
          ],
          0.8,
          0.58
        );
        break;
      case 'crushSwap':
        spec = renderJellyBoopPcm(
          [
            { t: 0, f: 430 },
            { t: 0.038, f: 610 },
            { t: 0.078, f: 810 },
          ],
          0.088,
          0.46
        );
        break;
      case 'crushMismatch':
        spec = renderJellyBoopPcm(
          [
            { t: 0, f: 470 },
            { t: 0.065, f: 300 },
            { t: 0.13, f: 380 },
            { t: 0.21, f: 255 },
          ],
          0.22,
          0.48
        );
        break;
      case 'crushMatch1':
        spec = renderCuteCelestaPcm(
          [
            { f: 523.25, offset: 0, dur: 0.18, pop: true },
            { f: 659.25, offset: 0.042, dur: 0.2 },
            { f: 783.99, offset: 0.084, dur: 0.28 },
          ],
          0.38,
          0.54
        );
        break;
      case 'crushMatch2':
        spec = renderCuteCelestaPcm(
          [
            { f: 587.33, offset: 0, dur: 0.18, pop: true },
            { f: 739.99, offset: 0.038, dur: 0.2 },
            { f: 880.0, offset: 0.076, dur: 0.22 },
            { f: 1174.66, offset: 0.114, dur: 0.3 },
          ],
          0.43,
          0.56
        );
        break;
      case 'crushMatch3':
        spec = renderCuteCelestaPcm(
          [
            { f: 659.25, offset: 0, dur: 0.18, pop: true },
            { f: 830.61, offset: 0.036, dur: 0.2 },
            { f: 987.77, offset: 0.072, dur: 0.22 },
            { f: 1318.51, offset: 0.108, dur: 0.32 },
          ],
          0.44,
          0.56
        );
        break;
      case 'crushMatch4':
        spec = renderCuteCelestaPcm(
          [
            { f: 783.99, offset: 0, dur: 0.18, pop: true },
            { f: 987.77, offset: 0.034, dur: 0.2 },
            { f: 1174.66, offset: 0.068, dur: 0.22 },
            { f: 1567.98, offset: 0.102, dur: 0.34 },
          ],
          0.46,
          0.58
        );
        break;
      case 'crushMatch5':
        spec = renderCuteCelestaPcm(
          [
            { f: 880.0, offset: 0, dur: 0.18, pop: true },
            { f: 1108.73, offset: 0.032, dur: 0.2 },
            { f: 1318.51, offset: 0.064, dur: 0.22 },
            { f: 1760.0, offset: 0.096, dur: 0.36 },
          ],
          0.48,
          0.58
        );
        break;
      case 'crushMatch6':
        spec = renderCuteCelestaPcm(
          [
            { f: 1046.5, offset: 0, dur: 0.18, pop: true },
            { f: 1318.51, offset: 0.03, dur: 0.2 },
            { f: 1567.98, offset: 0.06, dur: 0.22 },
            { f: 1975.53, offset: 0.09, dur: 0.24 },
            { f: 2093.0, offset: 0.12, dur: 0.38 },
          ],
          0.52,
          0.6
        );
        break;
      case 'crushPowerup':
        spec = renderCuteCelestaPcm(
          [
            { f: 392.0, offset: 0, dur: 0.26, pop: true, warmPad: true },
            { f: 783.99, offset: 0.02, dur: 0.18, pop: true },
            { f: 1046.5, offset: 0.055, dur: 0.2 },
            { f: 1318.51, offset: 0.09, dur: 0.24 },
            { f: 1567.98, offset: 0.125, dur: 0.28 },
            { f: 2093.0, offset: 0.16, dur: 0.36 },
          ],
          0.54,
          0.6
        );
        break;
      case 'crushVictory':
        spec = renderCuteCelestaPcm(
          [
            { f: 523.25, offset: 0, dur: 0.14, pop: true },
            { f: 659.25, offset: 0.09, dur: 0.14 },
            { f: 783.99, offset: 0.18, dur: 0.14 },
            { f: 1046.5, offset: 0.27, dur: 0.18 },
            { f: 880.0, offset: 0.39, dur: 0.14 },
            { f: 1046.5, offset: 0.5, dur: 0.52, warmPad: true },
            { f: 523.25, offset: 0.5, dur: 0.52, warmPad: true },
            { f: 659.25, offset: 0.5, dur: 0.52, warmPad: true },
            { f: 783.99, offset: 0.5, dur: 0.52, warmPad: true },
          ],
          1.05,
          0.62
        );
        break;
      case 'sliceJuicy':
        spec = renderCuteCelestaPcm(
          [
            { f: 740.0, offset: 0, dur: 0.08, pop: true },
            { f: 1174.66, offset: 0.022, dur: 0.14 },
          ],
          0.18,
          0.52
        );
        break;
      case 'sliceCombo':
        spec = renderCuteCelestaPcm(
          [
            { f: 659.25, offset: 0, dur: 0.12, pop: true },
            { f: 987.77, offset: 0.03, dur: 0.16 },
            { f: 1318.51, offset: 0.06, dur: 0.22 },
            { f: 1760.0, offset: 0.09, dur: 0.28 },
          ],
          0.38,
          0.56
        );
        break;
      case 'sliceBomb':
        spec = renderCuteCelestaPcm(
          [
            { f: 196.0, offset: 0, dur: 0.22, warmPad: true },
            { f: 146.83, offset: 0.04, dur: 0.28, warmPad: true },
            { f: 110.0, offset: 0.09, dur: 0.34, warmPad: true },
          ],
          0.45,
          0.56
        );
        break;
      case 'sliceFever':
        spec = renderCuteCelestaPcm(
          [
            { f: 523.25, offset: 0, dur: 0.16, pop: true },
            { f: 659.25, offset: 0.04, dur: 0.18 },
            { f: 783.99, offset: 0.08, dur: 0.2 },
            { f: 1046.5, offset: 0.12, dur: 0.24 },
            { f: 1567.98, offset: 0.16, dur: 0.34, warmPad: true },
          ],
          0.52,
          0.58
        );
        break;
      case 'birthday': {
        const b = getHappyBirthdayBufferSpec();
        spec = { samples: b.samples, sampleRate: b.sampleRate, peak: 0.62 };
        break;
      }
    }

    this.sfxPcms[key] = spec;
    return spec;
  }

  private getUri(key: SfxKey | 'victory' | 'birthday' | 'silent'): string {
    if (this.sfxUris[key]) return this.sfxUris[key]!;
    const spec = this.getPcmSpec(key);
    const uri = encodeWavDataUri(spec.samples, spec.sampleRate, spec.peak);
    this.sfxUris[key] = uri;
    return uri;
  }

  private getPool(key: SfxKey): HTMLAudioElement[] {
    if (this.sfxPools[key]) return this.sfxPools[key]!;
    const uri = this.getUri(key);
    const pool = [0, 1, 2].map(() => {
      const el = new Audio(uri);
      el.preload = 'auto';
      el.setAttribute('playsinline', 'true');
      return el;
    });
    this.sfxPools[key] = pool;
    return pool;
  }

  private getVictoryAudio(): HTMLAudioElement {
    if (!this.victoryAudio) {
      const el = new Audio(this.getUri('victory'));
      el.preload = 'auto';
      el.setAttribute('playsinline', 'true');
      this.victoryAudio = el;
    }
    return this.victoryAudio;
  }

  public unlockAudio() {
    this.unlockDelayedAudioElements();
  }

  private unlockDelayedAudioElements() {
    if (this.isMuted || typeof window === 'undefined') return;
    this.enablePlaybackAudioSession();

    // Always initialize & resume Web Audio AudioContext synchronously inside user gestures
    this.initContext();

    if (!this.victoryUnlocked && !this.victoryUnlockInFlight) {
      this.victoryUnlockInFlight = true;
      const vEl = this.getVictoryAudio();
      vEl.src = this.getUri('silent');
      vEl.volume = 0;
      vEl
        .play()
        .then(() => {
          window.setTimeout(() => {
            vEl.pause();
            vEl.src = this.getUri('victory');
            vEl.volume = 0.65;
            vEl.load();
            this.victoryUnlocked = true;
            this.victoryUnlockInFlight = false;
          }, 35);
        })
        .catch(() => {
          vEl.src = this.getUri('victory');
          vEl.volume = 0.65;
          this.victoryUnlockInFlight = false;
        });
    }
  }

  private bindGlobalUnlock() {
    if (this.gestureUnlockBound || typeof window === 'undefined') return;
    this.gestureUnlockBound = true;

    const unlock = () => {
      this.unlockDelayedAudioElements();
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
    window.addEventListener('touchend', unlock, { capture: true, passive: true });
    window.addEventListener('click', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true });
  }

  private initContext(): AudioContext | null {
    this.enablePlaybackAudioSession();
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playWebAudioBuffer(key: SfxKey | 'victory', volume: number): boolean {
    const ctx = this.initContext();
    if (!ctx || (ctx.state as string) !== 'running') return false;

    try {
      let buf = this.sfxAudioBuffers[key];
      if (!buf) {
        const spec = this.getPcmSpec(key);
        buf = ctx.createBuffer(1, spec.samples.length, spec.sampleRate);
        buf.getChannelData(0).set(spec.samples);
        this.sfxAudioBuffers[key] = buf;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.05, Math.min(1, volume)), ctx.currentTime);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
      return true;
    } catch {
      return false;
    }
  }

  private playWebAudioTone(freq: number, dur: number, type: OscillatorType = 'sine', vol: number = 0.15) {
    const ctx = this.initContext();
    if (!ctx || (ctx.state as string) !== 'running') return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private playSfx(key: SfxKey, volume: number = 0.6, fallbackFreq: number = 520) {
    if (this.isMuted || typeof window === 'undefined') return;
    this.enablePlaybackAudioSession();

    // Primary: zero-latency polyphonic Web Audio PCM buffer (works reliably inside rAF animations & swipes!)
    if (this.playWebAudioBuffer(key, volume)) {
      return;
    }

    // Secondary: HTML5 <audio> pool (great when AudioContext is resuming)
    try {
      const pool = this.getPool(key);
      const idx = this.sfxPoolCursor[key];
      this.sfxPoolCursor[key] = (idx + 1) % pool.length;
      const el = pool[idx];

      if (el.readyState >= 1 && el.currentTime > 0) {
        try {
          el.currentTime = 0;
        } catch {
          // Ignore seek errors on unbuffered elements
        }
      }
      el.volume = volume;

      const p = el.play();
      if (p) {
        p.catch(() => {
          this.playWebAudioTone(fallbackFreq, 0.08, 'sine', 0.14);
        });
      }
    } catch {
      this.playWebAudioTone(fallbackFreq, 0.08, 'sine', 0.14);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopHappyBirthday();
    } else {
      this.unlockDelayedAudioElements();
    }
    try {
      localStorage.setItem('pairmaster_audio_muted', JSON.stringify(this.isMuted));
    } catch {
      // ignore
    }
    this.notifyListeners();
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public playCardFlip() {
    this.playSfx('flip', 0.55, 440);
  }

  public playMatchSuccess(combo: number = 1) {
    const step = Math.min(5, Math.max(1, combo)) as 1 | 2 | 3 | 4 | 5;
    this.playSfx(`match${step}`, 0.62, 659.25);
  }

  public playMismatch() {
    this.playSfx('mismatch', 0.52, 262);
  }

  public playPowerUp() {
    this.playSfx('powerup', 0.58, 740);
  }

  public playClick() {
    this.playSfx('click', 0.45, 580);
  }

  public playLinkLine() {
    this.playSfx('link', 0.56, 784);
  }

  public playCrushSwap() {
    this.playSfx('crushSwap', 0.54, 620);
  }

  public playCrushMismatch() {
    this.playSfx('crushMismatch', 0.52, 320);
  }

  public playCrushMatch(combo: number = 1) {
    const step = Math.min(6, Math.max(1, combo)) as 1 | 2 | 3 | 4 | 5 | 6;
    this.playSfx(`crushMatch${step}`, 0.64, 784);
  }

  public playCrushPowerup() {
    this.playSfx('crushPowerup', 0.66, 1046.5);
  }

  public playCrushVictory() {
    this.playSfx('crushVictory', 0.68, 1046.5);
  }

  public playSliceJuicy() {
    this.playSfx('sliceJuicy', 0.56, 880);
  }

  public playSliceCombo() {
    this.playSfx('sliceCombo', 0.62, 1318.51);
  }

  public playSliceBomb() {
    this.playSfx('sliceBomb', 0.64, 146.83);
  }

  public playSliceFever() {
    this.playSfx('sliceFever', 0.65, 1046.5);
  }

  public playVictory() {
    if (this.isMuted || typeof window === 'undefined') return;
    this.enablePlaybackAudioSession();

    if (this.playWebAudioBuffer('victory', 0.7)) {
      return;
    }

    try {
      const el = this.getVictoryAudio();
      if (el.src !== this.getUri('victory')) {
        el.src = this.getUri('victory');
      }
      if (el.readyState >= 1 && el.currentTime > 0) {
        try {
          el.currentTime = 0;
        } catch {
          // ignore
        }
      }
      el.volume = 0.65;
      const p = el.play();
      if (p) {
        p.catch(() => {
          this.playWebAudioTone(784, 0.3, 'triangle', 0.18);
        });
      }
    } catch {
      this.playWebAudioTone(784, 0.3, 'triangle', 0.18);
    }
  }

  public stopHappyBirthday() {
    const onEndedCb = this.birthdayOnEnded;
    this.birthdayOnEnded = null;

    if (this.birthdayAudio) {
      try {
        this.birthdayAudio.pause();
        this.birthdayAudio.currentTime = 0;
        this.birthdayAudio.onended = null;
      } catch {
        // Ignore
      }
      this.birthdayAudio = null;
    }

    this.birthdayNodes.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Node already stopped or disconnected
      }
    });
    this.birthdayNodes = [];
    if (this.birthdayMasterGain) {
      try {
        this.birthdayMasterGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.birthdayMasterGain = null;
    }

    onEndedCb?.();
  }

  private playHappyBirthdayWebAudioFallback(onEnded?: () => void): boolean {
    const ctx = this.initContext();
    if (!ctx || (ctx.state as string) !== 'running') return false;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.4, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.birthdayMasterGain = masterGain;
    this.birthdayOnEnded = onEnded ?? null;

    let offset = 0.04;
    const now = ctx.currentTime;

    HAPPY_BIRTHDAY_MELODY.forEach((note, idx) => {
      const startTime = now + offset;
      const stopTime = startTime + note.d + 0.1;

      const mainOsc = ctx.createOscillator();
      const mainGain = ctx.createGain();
      mainOsc.type = 'triangle';
      mainOsc.frequency.setValueAtTime(note.f, startTime);

      mainGain.gain.setValueAtTime(0.0001, startTime);
      mainGain.gain.linearRampToValueAtTime(0.65, startTime + 0.015);
      mainGain.gain.exponentialRampToValueAtTime(0.001, startTime + note.d + 0.05);

      mainOsc.connect(mainGain);
      mainGain.connect(masterGain);
      mainOsc.start(startTime);
      mainOsc.stop(stopTime);
      this.birthdayNodes.push(mainOsc);

      if (idx === HAPPY_BIRTHDAY_MELODY.length - 1) {
        mainOsc.onended = () => {
          const cb = this.birthdayOnEnded;
          this.birthdayOnEnded = null;
          cb?.();
        };
      }

      offset += note.d + (note.gap ?? 0.025);
    });

    return true;
  }

  public async playHappyBirthday(onEnded?: () => void): Promise<'played' | 'muted' | 'blocked'> {
    if (this.isMuted) return 'muted';
    if (typeof window === 'undefined') return 'blocked';

    this.enablePlaybackAudioSession();
    this.stopHappyBirthday();
    this.birthdayOnEnded = onEnded ?? null;

    try {
      const wavUrl = this.getUri('birthday');
      const audio = new Audio(wavUrl);
      audio.volume = 0.68;
      audio.preload = 'auto';
      audio.setAttribute('playsinline', 'true');
      audio.onended = () => {
        if (this.birthdayAudio === audio) {
          this.birthdayAudio = null;
        }
        const cb = this.birthdayOnEnded;
        this.birthdayOnEnded = null;
        cb?.();
      };
      this.birthdayAudio = audio;

      await audio.play();
      return 'played';
    } catch (err) {
      this.birthdayAudio = null;
      this.birthdayOnEnded = null;
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotAllowedError') {
        return 'blocked';
      }

      const ctx = this.initContext();
      if (ctx && ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return 'blocked';
        }
      }
      return this.playHappyBirthdayWebAudioFallback(onEnded) ? 'played' : 'blocked';
    }
  }
}

export const soundFx = new SoundEffects();
