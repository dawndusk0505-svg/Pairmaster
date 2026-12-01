import { DailyNotice } from '../contexts/FirebaseContext';

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// Custom PairMaster Canvas 2D Vector Icons (zero OS emoji reliance, bold solid palette)
function drawVectorCake(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const k = s / 28;
  ctx.scale(k, k);

  // Candle
  ctx.fillStyle = '#38BDF8';
  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, -2, -13, 4, 8, 1.5);
  ctx.fill();
  ctx.stroke();

  // Flame
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(0, -15, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Cake base
  drawRoundedRect(ctx, -11, -5, 22, 15, 4);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Frosting drip
  ctx.fillStyle = '#EC4899';
  ctx.beginPath();
  ctx.moveTo(-11, -2);
  ctx.quadraticCurveTo(-7, 2, -4, -1);
  ctx.quadraticCurveTo(0, 3, 4, -1);
  ctx.quadraticCurveTo(7, 2, 11, -2);
  ctx.lineTo(11, -5);
  ctx.lineTo(-11, -5);
  ctx.closePath();
  ctx.fill();

  // Strawberry dot
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(0, -5.5, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawVectorEnvelope(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const k = s / 28;
  ctx.scale(k, k);

  drawRoundedRect(ctx, -12, -8, 24, 17, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E11D48';
  ctx.lineWidth = 1.9;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-11, -7);
  ctx.lineTo(0, 2);
  ctx.lineTo(11, -7);
  ctx.strokeStyle = '#E11D48';
  ctx.lineWidth = 1.9;
  ctx.stroke();

  // Heart seal
  drawVectorHeart(ctx, 0, 2, 9.5, '#EF4444');
  ctx.restore();
}

function drawVectorCalendar(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const k = s / 24;
  ctx.scale(k, k);

  drawRoundedRect(ctx, -9, -8, 18, 17, 3.5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  drawRoundedRect(ctx, -9, -8, 18, 5.5, 2.5);
  ctx.fillStyle = '#E11D48';
  ctx.fill();

  ctx.fillStyle = '#EC4899';
  ctx.beginPath();
  ctx.arc(-4, 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0EA5E9';
  ctx.beginPath();
  ctx.arc(0, 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.arc(4, 3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawVectorCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const k = s / 28;
  ctx.scale(k, k);

  ctx.beginPath();
  ctx.moveTo(-10, 7);
  ctx.lineTo(-12, -5);
  ctx.lineTo(-5, 1);
  ctx.lineTo(0, -8);
  ctx.lineTo(5, 1);
  ctx.lineTo(12, -5);
  ctx.lineTo(10, 7);
  ctx.closePath();
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(0, 2.5, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawVectorHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color = '#EC4899') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#9D174D';
  ctx.lineWidth = Math.max(1.1, s * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.38);
  ctx.bezierCurveTo(-s * 0.58, -s * 0.16, -s * 0.52, -s * 0.72, 0, -s * 0.3);
  ctx.bezierCurveTo(s * 0.52, -s * 0.72, s * 0.58, -s * 0.16, 0, s * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawVectorSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color = '#FACC15') {
  ctx.save();
  ctx.translate(cx, cy);
  const r = s * 0.48;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
  ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawVectorBalloon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const k = s / 26;
  ctx.scale(k, k);

  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.quadraticCurveTo(-2, 9, 1, 12);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, -3, 7.5, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#EF4444';
  ctx.fill();
  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-2.5, -6, 1.8, 3, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawVectorParty(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const k = s / 26;
  ctx.scale(k, k);

  ctx.beginPath();
  ctx.moveTo(-9, 9);
  ctx.lineTo(-2, -6);
  ctx.lineTo(6, 2);
  ctx.closePath();
  ctx.fillStyle = '#F59E0B';
  ctx.fill();
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 1.7;
  ctx.stroke();

  const dots = [
    { x: 4, y: -8, c: '#EC4899' },
    { x: 9, y: -3, c: '#0EA5E9' },
    { x: -3, y: -10, c: '#8B5CF6' },
    { x: 9, y: -9, c: '#22C55E' },
  ];
  for (const d of dots) {
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawVectorSakura(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const r = s * 0.24;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -r * 1.15, r * 0.72, r * 1.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F472B6';
    ctx.fill();
    ctx.strokeStyle = '#BE185D';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.restore();
}

const EMOJI_TOKEN_RE = /((?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)|♥)/gu;

function splitEmojiTokens(str: string): { isEmoji: boolean; value: string }[] {
  const parts = str.split(EMOJI_TOKEN_RE);
  const out: { isEmoji: boolean; value: string }[] = [];
  for (const part of parts) {
    if (!part) continue;
    const isEmoji = /^(?:(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)|♥)$/u.test(part);
    out.push({ isEmoji, value: part });
  }
  return out;
}

function drawInlineVectorIcon(ctx: CanvasRenderingContext2D, symbol: string, cx: number, cy: number, size: number) {
  const clean = symbol.replace(/\uFE0F/g, '');
  if (clean === '🎂') return drawVectorCake(ctx, cx, cy, size);
  if (clean === '💌') return drawVectorEnvelope(ctx, cx, cy, size);
  if (clean === '👑') return drawVectorCrown(ctx, cx, cy, size);
  if (clean === '🎈') return drawVectorBalloon(ctx, cx, cy, size);
  if (clean === '🎉' || clean === '🎊') return drawVectorParty(ctx, cx, cy, size);
  if (clean === '✨' || clean === '🌟' || clean === '⭐') return drawVectorSparkle(ctx, cx, cy, size);
  if (clean === '🌸' || clean === '🌹') return drawVectorSakura(ctx, cx, cy, size);
  if (clean === '💖' || clean === '💕' || clean === '💘' || clean === '♥' || clean === '❤') {
    return drawVectorHeart(ctx, cx, cy, size, '#EC4899');
  }
  // Fallback PairMaster vivid badge for any user-typed emoji so OS font emoji never renders
  return drawVectorSparkle(ctx, cx, cy, size, '#EC4899');
}

function measureLineTokensWidth(
  ctx: CanvasRenderingContext2D,
  tokens: { isEmoji: boolean; value: string }[],
  iconSize: number
): number {
  let w = 0;
  for (const t of tokens) {
    w += t.isEmoji ? iconSize + 4 : ctx.measureText(t.value).width;
  }
  return w;
}

function wrapRichLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  iconSize: number
): { isEmoji: boolean; value: string }[][] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: { isEmoji: boolean; value: string }[][] = [];

  for (const para of paragraphs) {
    if (!para) {
      lines.push([]);
      continue;
    }

    const rawTokens = splitEmojiTokens(para);
    const units: { isEmoji: boolean; value: string }[] = [];
    for (const t of rawTokens) {
      if (t.isEmoji) {
        units.push(t);
      } else {
        for (const ch of Array.from(t.value)) {
          units.push({ isEmoji: false, value: ch });
        }
      }
    }

    let current: { isEmoji: boolean; value: string }[] = [];
    for (const unit of units) {
      const candidate = [...current, unit];
      if (measureLineTokensWidth(ctx, candidate, iconSize) > maxWidth && current.length > 0) {
        lines.push(current);
        current = [unit];
      } else {
        current = candidate;
      }
    }
    if (current.length > 0) {
      lines.push(current);
    }
  }

  return lines.length > 0 ? lines : [[]];
}

function drawRichLine(
  ctx: CanvasRenderingContext2D,
  line: { isEmoji: boolean; value: string }[],
  x: number,
  y: number,
  iconSize: number
) {
  let cursorX = x;
  for (const token of line) {
    if (token.isEmoji) {
      drawInlineVectorIcon(ctx, token.value, cursorX + iconSize / 2 + 1, y - iconSize * 0.34, iconSize);
      cursorX += iconSize + 4;
    } else {
      ctx.fillText(token.value, cursorX, y);
      cursorX += ctx.measureText(token.value).width;
    }
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function isMobileTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const uaMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);
  const coarsePointer = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false);
  return uaMobile || coarsePointer;
}

export function canUseNativeFileShare(blob: Blob, filename: string): File | null {
  if (typeof File === 'undefined' || typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') {
    return null;
  }
  try {
    const file = new File([blob], filename, { type: blob.type || 'image/png' });
    return navigator.canShare({ files: [file] }) ? file : null;
  } catch {
    return null;
  }
}

export async function shareImageFileToGallery(
  file: File,
  shareTitle: string
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return 'unsupported';
  }
  try {
    await navigator.share({
      files: [file],
      title: shareTitle,
    });
    return 'shared';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export async function downloadDataUrlPhoto(
  src: string,
  baseName: string,
  shareTitle = 'PairMaster 紀念相片'
): Promise<'shared' | 'downloaded' | 'cancelled' | 'failed'> {
  try {
    const res = await fetch(src);
    const blob = await res.blob();
    const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
    const safeName = baseName.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 48) || 'pairmaster-photo';
    const filename = `${safeName}.${ext}`;

    if (isMobileTouchDevice()) {
      const shareFile = canUseNativeFileShare(blob, filename);
      if (shareFile) {
        const shareResult = await shareImageFileToGallery(shareFile, shareTitle);
        if (shareResult === 'shared') return 'shared';
        if (shareResult === 'cancelled') return 'cancelled';
      }
    }

    triggerBlobDownload(blob, filename);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}

export interface GeneratedKeepsakeCard {
  blob: Blob;
  dataUrl: string;
  filename: string;
  shareTitle: string;
}

export interface RenderedKeepsakeCanvas {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

export async function renderNoticeKeepsakeCanvas(
  notice: DailyNotice,
  type: 'birthday' | 'confession'
): Promise<RenderedKeepsakeCanvas | null> {
  const width = 960;
  const padX = 56;
  const cardPad = 48;
  const innerWidth = width - padX * 2 - cardPad * 2;
  const isBirthday = type === 'birthday';

  const photoImg = notice.photoDataUrl ? await loadImageElement(notice.photoDataUrl) : null;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) return null;

  const fontStack =
    "'Zen Maru Gothic', 'M PLUS Rounded 1c', 'PingFang HK', 'Microsoft JhengHei', system-ui, sans-serif";
  mCtx.font = `700 24px ${fontStack}`;

  const photoSize = photoImg ? 236 : 0;
  const msgTextWidth = photoImg ? innerWidth - photoSize - 32 - 56 : innerWidth - 56;
  const wrappedLines = wrapRichLines(mCtx, notice.message || '', Math.max(260, msgTextWidth), 24);
  const lineHeight = 36;
  const minMsgHeight = photoImg
    ? Math.max(photoSize, wrappedLines.length * lineHeight + 56)
    : wrappedLines.length * lineHeight + 56;
  const bodyBlockHeight = Math.max(150, minMsgHeight);

  const headerTop = 76;
  const spotlightY = headerTop + 98;
  const bodyY = spotlightY + 94;
  const footerY = bodyY + bodyBlockHeight + 34;
  const rawHeight = footerY + 128;
  // Ensure even height so MP4/H.264 encoders never reject odd canvas dimensions
  const height = rawHeight % 2 === 0 ? rawHeight : rawHeight + 1;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (isBirthday) {
    bgGrad.addColorStop(0, '#FFF7ED');
    bgGrad.addColorStop(0.5, '#FFE4E6');
    bgGrad.addColorStop(1, '#FCE7F3');
  } else {
    bgGrad.addColorStop(0, '#FFF1F6');
    bgGrad.addColorStop(0.5, '#FCE7F3');
    bgGrad.addColorStop(1, '#FAE8FF');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  drawRoundedRect(ctx, padX, 44, width - padX * 2, height - 88, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  const borderGrad = ctx.createLinearGradient(padX, 44, width - padX, height - 44);
  if (isBirthday) {
    borderGrad.addColorStop(0, '#F59E0B');
    borderGrad.addColorStop(0.5, '#EC4899');
    borderGrad.addColorStop(1, '#8B5CF6');
  } else {
    borderGrad.addColorStop(0, '#EC4899');
    borderGrad.addColorStop(0.5, '#F43F5E');
    borderGrad.addColorStop(1, '#D946EF');
  }
  ctx.lineWidth = 6;
  ctx.strokeStyle = borderGrad;
  ctx.stroke();

  // Twinkling fairy dots on top border for birthday
  if (isBirthday) {
    const bulbColors = ['#F472B6', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA', '#FB7185'];
    for (let i = 0; i < 11; i++) {
      const bx = padX + 58 + i * ((width - padX * 2 - 116) / 10);
      ctx.beginPath();
      ctx.arc(bx, 62, 6, 0, Math.PI * 2);
      ctx.fillStyle = bulbColors[i % bulbColors.length];
      ctx.fill();
    }
  }

  // Header Banner
  const contentX = padX + cardPad;
  drawRoundedRect(ctx, contentX, headerTop, innerWidth, 74, 22);
  const hdrGrad = ctx.createLinearGradient(contentX, headerTop, contentX + innerWidth, headerTop + 74);
  if (isBirthday) {
    hdrGrad.addColorStop(0, '#F59E0B');
    hdrGrad.addColorStop(0.5, '#F43F5E');
    hdrGrad.addColorStop(1, '#EC4899');
  } else {
    hdrGrad.addColorStop(0, '#EC4899');
    hdrGrad.addColorStop(1, '#F43F5E');
  }
  ctx.fillStyle = hdrGrad;
  ctx.fill();

  if (isBirthday) {
    drawVectorCake(ctx, contentX + 42, headerTop + 37, 28);
  } else {
    drawVectorEnvelope(ctx, contentX + 42, headerTop + 37, 28);
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 26px ${fontStack}`;
  ctx.fillText(
    isBirthday ? 'PairMaster · 壽星紀念祝福卡' : 'PairMaster · 心動浪漫告白紀念卡',
    contentX + 68,
    headerTop + 46,
    Math.max(220, innerWidth - 260)
  );

  ctx.font = `700 18px ${fontStack}`;
  const dateW = ctx.measureText(notice.activeDate).width;
  drawVectorCalendar(ctx, contentX + innerWidth - 26 - dateW - 18, headerTop + 37, 20);
  ctx.textAlign = 'right';
  ctx.fillText(notice.activeDate, contentX + innerWidth - 26, headerTop + 44, 150);
  ctx.textAlign = 'left';

  // Recipient & Sender Spotlight Bar
  drawRoundedRect(ctx, contentX, spotlightY, innerWidth, 70, 20);
  ctx.fillStyle = isBirthday ? '#FFFBEB' : '#FFF1F6';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isBirthday ? '#FCD34D' : '#FBCFE8';
  ctx.stroke();

  if (isBirthday) {
    drawVectorCrown(ctx, contentX + 38, spotlightY + 35, 24);
  } else {
    drawVectorHeart(ctx, contentX + 38, spotlightY + 36, 22, '#EC4899');
  }

  const senderLabel = isBirthday ? `來自：${notice.senderName}` : `告白人：${notice.senderName}`;
  ctx.font = `700 19px ${fontStack}`;
  const maxSenderW = Math.min(280, Math.round(innerWidth * 0.34));
  const actualSenderW = Math.min(maxSenderW, ctx.measureText(senderLabel).width);

  ctx.fillStyle = isBirthday ? '#BE123C' : '#DB2777';
  ctx.font = `900 25px ${fontStack}`;
  ctx.fillText(
    isBirthday
      ? `祝「${notice.recipientName}」生日快樂！`
      : `致心儀對象：${notice.recipientName}`,
    contentX + 60,
    spotlightY + 44,
    Math.max(180, innerWidth - 60 - actualSenderW - 44)
  );

  ctx.fillStyle = isBirthday ? '#92400E' : '#9D174D';
  ctx.font = `700 19px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    senderLabel,
    contentX + innerWidth - 26,
    spotlightY + 43,
    maxSenderW
  );
  ctx.textAlign = 'left';

  // Photo (optional) + Message Box
  let msgX = contentX;
  let msgW = innerWidth;

  if (photoImg) {
    drawRoundedRect(ctx, contentX, bodyY, photoSize, photoSize, 24);
    ctx.fillStyle = '#FFF5F8';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = isBirthday ? '#FBBF24' : '#F472B6';
    ctx.stroke();

    ctx.save();
    drawRoundedRect(ctx, contentX + 4, bodyY + 4, photoSize - 8, photoSize - 8, 20);
    ctx.clip();

    const targetSize = photoSize - 8;
    const scale = Math.max(targetSize / photoImg.width, targetSize / photoImg.height);
    const drawW = photoImg.width * scale;
    const drawH = photoImg.height * scale;
    const dx = contentX + 4 + (targetSize - drawW) / 2;
    const dy = bodyY + 4 + (targetSize - drawH) / 2;
    ctx.drawImage(photoImg, dx, dy, drawW, drawH);
    ctx.restore();

    msgX = contentX + photoSize + 28;
    msgW = innerWidth - photoSize - 28;
  }

  drawRoundedRect(ctx, msgX, bodyY, msgW, bodyBlockHeight, 24);
  ctx.fillStyle = '#FFF9FB';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isBirthday ? '#FDE68A' : '#FBCFE8';
  ctx.stroke();

  ctx.fillStyle = '#1E293B';
  ctx.font = `700 24px ${fontStack}`;
  wrappedLines.forEach((lineTokens, idx) => {
    drawRichLine(ctx, lineTokens, msgX + 28, bodyY + 46 + idx * lineHeight, 24);
  });

  // Footer Stamp
  drawRoundedRect(ctx, contentX, footerY, innerWidth, 56, 18);
  ctx.fillStyle = isBirthday ? '#FEF3C7' : '#FCE7F3';
  ctx.fill();

  if (isBirthday) {
    drawVectorParty(ctx, contentX + 34, footerY + 28, 22);
  } else {
    drawVectorHeart(ctx, contentX + 34, footerY + 29, 20, '#EC4899');
  }

  ctx.fillStyle = isBirthday ? '#92400E' : '#9D174D';
  ctx.font = `700 18px ${fontStack}`;
  ctx.fillText(
    isBirthday
      ? '願今日壽星生日快樂 · 幸福美滿每一天'
      : 'PairMaster · 今日心動浪漫紀念',
    contentX + 54,
    footerY + 35,
    Math.max(200, innerWidth - 320)
  );

  ctx.fillStyle = '#DB2777';
  ctx.font = `800 16px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText('pairmaster-candy.pages.dev', contentX + innerWidth - 48, footerY + 34, 240);
  ctx.textAlign = 'left';
  drawVectorSakura(ctx, contentX + innerWidth - 30, footerY + 28, 22);

  return { canvas, width, height };
}

export async function buildNoticeKeepsakePng(
  notice: DailyNotice,
  type: 'birthday' | 'confession'
): Promise<GeneratedKeepsakeCard | null> {
  const rendered = await renderNoticeKeepsakeCanvas(notice, type);
  if (!rendered) return null;
  const { canvas } = rendered;
  const isBirthday = type === 'birthday';

  const dataUrl = canvas.toDataURL('image/png');
  const safeRecipient =
    notice.recipientName.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 24) || 'friend';
  const prefix = isBirthday ? 'pairmaster-birthday' : 'pairmaster-confession';
  const filename = `${prefix}-${safeRecipient}-${notice.activeDate}.png`;
  const shareTitle = isBirthday
    ? `祝「${notice.recipientName}」生日快樂紀念卡`
    : `給「${notice.recipientName}」的浪漫告白紀念卡`;

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(null);
        return;
      }
      resolve({ blob, dataUrl, filename, shareTitle });
    }, 'image/png');
  });
}

export async function downloadNoticeKeepsakePng(
  notice: DailyNotice,
  type: 'birthday' | 'confession'
): Promise<'shared' | 'downloaded' | 'cancelled' | 'failed'> {
  const generated = await buildNoticeKeepsakePng(notice, type);
  if (!generated) return 'failed';

  if (isMobileTouchDevice()) {
    const shareFile = canUseNativeFileShare(generated.blob, generated.filename);
    if (shareFile) {
      const res = await shareImageFileToGallery(shareFile, generated.shareTitle);
      if (res === 'shared') return 'shared';
      if (res === 'cancelled') return 'cancelled';
    }
  }

  triggerBlobDownload(generated.blob, generated.filename);
  return 'downloaded';
}
