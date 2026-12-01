import { DailyNotice } from '../contexts/FirebaseContext';
import { getHappyBirthdayBufferSpec } from './audio';
import {
  drawRoundedRect,
  drawVectorSakura,
  drawVectorSparkle,
  renderNoticeKeepsakeCanvas,
} from './noticeKeepsakePng';

export interface GeneratedKeepsakeVideo {
  blob: Blob;
  url: string;
  filename: string;
  shareTitle: string;
  mimeType: string;
  durationSec: number;
}

interface ConfettiParticle {
  xFrac: number;
  startYFrac: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  spin: number;
  rot0: number;
  size: number;
  color: string;
  kind: 'ribbon' | 'sakura' | 'star' | 'dot';
}

const CONFETTI_COLORS = [
  '#EC4899',
  '#FACC15',
  '#EF4444',
  '#0EA5E9',
  '#22C55E',
  '#8B5CF6',
  '#F97316',
];

const BULB_COLORS = [
  '#F43F5E',
  '#FACC15',
  '#22C55E',
  '#0EA5E9',
  '#8B5CF6',
  '#EC4899',
];

function createConfettiParticles(count = 44): ConfettiParticle[] {
  const kinds: ConfettiParticle['kind'][] = ['ribbon', 'sakura', 'star', 'dot'];
  const particles: ConfettiParticle[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random spread for balanced visual distribution
    const seed = (i * 9301 + 49297) % 233280;
    const rand = seed / 233280;
    const seed2 = ((i + 7) * 7621 + 19391) % 233280;
    const rand2 = seed2 / 233280;

    particles.push({
      xFrac: 0.04 + ((i + rand * 0.65) / count) * 0.92,
      startYFrac: rand2,
      speed: 115 + (i % 5) * 26 + rand * 20,
      swayAmp: 12 + (i % 4) * 6,
      swayFreq: 1.5 + (i % 3) * 0.55,
      phase: rand * Math.PI * 2,
      spin: (i % 2 === 0 ? 1 : -1) * (1.4 + rand2 * 2.2),
      rot0: rand * Math.PI * 2,
      size: 11 + (i % 4) * 3,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      kind: kinds[i % kinds.length],
    });
  }
  return particles;
}

function drawConfettiParticle(
  ctx: CanvasRenderingContext2D,
  p: ConfettiParticle,
  x: number,
  y: number,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.rot0 + t * p.spin);
  ctx.globalAlpha = 0.88;

  if (p.kind === 'sakura') {
    drawVectorSakura(ctx, 0, 0, p.size * 1.15);
  } else if (p.kind === 'star') {
    drawVectorSparkle(ctx, 0, 0, p.size * 1.1, p.color);
  } else if (p.kind === 'ribbon') {
    const w = p.size * 0.95;
    const h = p.size * 0.48;
    ctx.fillStyle = p.color;
    drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 3);
    ctx.fill();
  } else {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawMusicNote(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-4, -9);
  ctx.lineTo(7, -12);
  ctx.lineTo(7, 3);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-7, 6, 3.6, 0, Math.PI * 2);
  ctx.arc(4, 3, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function pickSupportedVideoMimeType(): { mimeType: string; ext: 'mp4' | 'webm' } {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return { mimeType: '', ext: 'webm' };
  }
  const candidates: Array<{ mimeType: string; ext: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: '', ext: 'webm' };
}

export function isBirthdayVideoRecordingSupported(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const testCanvas = document.createElement('canvas');
  return (
    typeof MediaRecorder !== 'undefined' &&
    typeof testCanvas.captureStream === 'function' &&
    typeof (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) !== 'undefined'
  );
}

export interface RecordBirthdayVideoOptions {
  notice: DailyNotice;
  audioCtx: AudioContext;
  isMuted?: boolean;
  onProgress?: (percent: number, elapsedSec: number, durationSec: number) => void;
  signal?: AbortSignal;
}

export async function recordBirthdayKeepsakeVideo({
  notice,
  audioCtx,
  isMuted = false,
  onProgress,
  signal,
}: RecordBirthdayVideoOptions): Promise<GeneratedKeepsakeVideo | null> {
  if (signal?.aborted) return null;

  const baseRendered = await renderNoticeKeepsakeCanvas(notice, 'birthday');
  if (!baseRendered || signal?.aborted) return null;

  const { canvas: baseCanvas, width, height } = baseRendered;

  const spec = getHappyBirthdayBufferSpec();
  const durationSec = spec.durationSec;

  const recCanvas = document.createElement('canvas');
  recCanvas.width = width;
  recCanvas.height = height;
  const ctx = recCanvas.getContext('2d');
  if (!ctx) return null;

  const particles = createConfettiParticles(46);

  const drawFrame = (t: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(baseCanvas, 0, 0);

    const padX = 56;
    const bulbCount = 11;
    // Animated twinkling fairy lights on BOTH top and bottom borders
    for (let i = 0; i < bulbCount; i++) {
      const bx = padX + 58 + i * ((width - padX * 2 - 116) / (bulbCount - 1));
      const pulse = 0.55 + 0.45 * Math.sin(t * 5.2 + i * 0.9);
      const radius = 5 + pulse * 3;
      const color = BULB_COLORS[i % BULB_COLORS.length];

      for (const by of [62, height - 62]) {
        ctx.save();
        ctx.globalAlpha = 0.35 + pulse * 0.45;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(bx, by, radius + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = 0.78 + pulse * 0.22;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(bx, by, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Floating musical notes synced gently to Happy Birthday melody beats
    let activeBeatStrength = 0;
    for (const ev of spec.noteEvents) {
      const dt = t - ev.start;
      if (dt >= 0 && dt <= ev.dur + 0.1) {
        activeBeatStrength = Math.max(activeBeatStrength, 1 - dt / (ev.dur + 0.1));
      }
    }
    const bob1 = Math.sin(t * 4.2) * 5 - activeBeatStrength * 4;
    const bob2 = Math.cos(t * 3.8) * 5 - activeBeatStrength * 4;
    drawMusicNote(ctx, padX + 26, 98 + bob1, 0.9 + activeBeatStrength * 0.15, '#EC4899');
    drawMusicNote(ctx, width - padX - 24, 98 + bob2, 0.85 + activeBeatStrength * 0.15, '#F59E0B');

    // Continuous falling colorful confetti & sakura petals clipped inside the rounded card
    ctx.save();
    drawRoundedRect(ctx, padX + 4, 48, width - padX * 2 - 8, height - 96, 32);
    ctx.clip();

    const spanH = height + 80;
    for (const p of particles) {
      const py = ((p.startYFrac * spanH + t * p.speed) % spanH) - 40;
      const px = p.xFrac * width + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      drawConfettiParticle(ctx, p, px, py, t);
    }
    ctx.restore();
  };

  // Paint frame 0 before capture starts
  drawFrame(0);

  const videoStream = recCanvas.captureStream(30);
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume().catch(() => {});
  }

  const audioBuffer = audioCtx.createBuffer(1, spec.samples.length, spec.sampleRate);
  audioBuffer.copyToChannel(new Float32Array(spec.samples), 0);

  const source = audioCtx.createBufferSource();
  source.buffer = audioBuffer;

  const recordGain = audioCtx.createGain();
  recordGain.gain.value = 1.0;

  const mediaDest = audioCtx.createMediaStreamDestination();
  source.connect(recordGain);
  recordGain.connect(mediaDest);

  // Also monitor softly while recording (unless muted) so user enjoys live playback synced to confetti
  if (!isMuted) {
    const monitorGain = audioCtx.createGain();
    monitorGain.gain.value = 0.55;
    source.connect(monitorGain);
    monitorGain.connect(audioCtx.destination);
  }

  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...mediaDest.stream.getAudioTracks(),
  ]);

  const { mimeType, ext } = pickSupportedVideoMimeType();
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(
      combinedStream,
      mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : undefined
    );
  } catch {
    try {
      recorder = new MediaRecorder(combinedStream, mimeType ? { mimeType } : undefined);
    } catch {
      recorder = new MediaRecorder(combinedStream);
    }
  }

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  return new Promise<GeneratedKeepsakeVideo | null>((resolve) => {
    let finished = false;
    let rafId = 0;
    let fallbackTimer = 0;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (fallbackTimer) window.clearInterval(fallbackTimer);
      try {
        source.stop();
      } catch {
        // already stopped
      }
      combinedStream.getTracks().forEach((tr) => tr.stop());
    };

    const finishStop = () => {
      if (finished) return;
      finished = true;
      onProgress?.(100, durationSec, durationSec);
      if (recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          cleanup();
          resolve(null);
        }
      }
    };

    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          if (finished) return;
          finished = true;
          cleanup();
          if (recorder.state !== 'inactive') {
            try {
              recorder.stop();
            } catch {
              // ignore
            }
          }
          resolve(null);
        },
        { once: true }
      );
    }

    recorder.onstop = () => {
      cleanup();
      if (signal?.aborted) {
        resolve(null);
        return;
      }
      const outMime = recorder.mimeType || mimeType || (ext === 'mp4' ? 'video/mp4' : 'video/webm');
      const finalExt = outMime.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: outMime });
      if (blob.size === 0) {
        resolve(null);
        return;
      }
      const url = URL.createObjectURL(blob);
      const safeRecipient =
        notice.recipientName.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 24) || 'friend';
      const filename = `pairmaster-birthday-${safeRecipient}-${notice.activeDate}.${finalExt}`;
      const shareTitle = `祝「${notice.recipientName}」生日快樂紀念影片`;
      resolve({
        blob,
        url,
        filename,
        shareTitle,
        mimeType: outMime,
        durationSec,
      });
    };

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve(null);
    };

    const startMs = performance.now();
    recorder.start(250);
    source.start(audioCtx.currentTime + 0.04);
    source.onended = () => {
      finishStop();
    };

    const tick = () => {
      if (finished || signal?.aborted) return;
      const elapsedSec = Math.max(0, (performance.now() - startMs) / 1000);
      drawFrame(elapsedSec);
      const pct = Math.min(99, Math.round((elapsedSec / durationSec) * 100));
      onProgress?.(pct, Math.min(elapsedSec, durationSec), durationSec);

      if (elapsedSec >= durationSec + 0.15) {
        finishStop();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    // Keep frames advancing smoothly even if rAF is slowed down
    fallbackTimer = window.setInterval(() => {
      if (finished || signal?.aborted) return;
      const elapsedSec = Math.max(0, (performance.now() - startMs) / 1000);
      if (elapsedSec >= durationSec + 0.25) {
        finishStop();
      }
    }, 250);
  });
}
