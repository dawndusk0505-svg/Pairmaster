import { DailyNotice } from '../contexts/FirebaseContext';

function drawRoundedRect(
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

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of Array.from(para)) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) {
      lines.push(current);
    }
  }

  return lines.length > 0 ? lines : [''];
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

export async function downloadDataUrlPhoto(src: string, baseName: string): Promise<boolean> {
  try {
    const res = await fetch(src);
    const blob = await res.blob();
    const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
    const safeName = baseName.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 48) || 'pairmaster-photo';
    triggerBlobDownload(blob, `${safeName}.${ext}`);
    return true;
  } catch {
    return false;
  }
}

export async function downloadNoticeKeepsakePng(
  notice: DailyNotice,
  type: 'birthday' | 'confession',
  reactionCount: number
): Promise<boolean> {
  const width = 960;
  const padX = 56;
  const cardPad = 48;
  const innerWidth = width - padX * 2 - cardPad * 2;
  const isBirthday = type === 'birthday';

  const photoImg = notice.photoDataUrl ? await loadImageElement(notice.photoDataUrl) : null;

  // Pre-measure message lines with an offscreen 2d context
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) return false;

  const fontStack =
    "'Zen Maru Gothic', 'M PLUS Rounded 1c', 'PingFang HK', 'Microsoft JhengHei', system-ui, sans-serif";
  mCtx.font = `700 24px ${fontStack}`;

  const photoSize = photoImg ? 236 : 0;
  const msgTextWidth = photoImg ? innerWidth - photoSize - 32 - 56 : innerWidth - 56;
  const wrappedLines = wrapTextLines(mCtx, notice.message || '', Math.max(260, msgTextWidth));
  const lineHeight = 36;
  const minMsgHeight = photoImg ? Math.max(photoSize, wrappedLines.length * lineHeight + 56) : wrappedLines.length * lineHeight + 56;
  const bodyBlockHeight = Math.max(150, minMsgHeight);

  const headerTop = 76;
  const spotlightY = headerTop + 98;
  const bodyY = spotlightY + 94;
  const footerY = bodyY + bodyBlockHeight + 34;
  const height = footerY + 128;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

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

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 26px ${fontStack}`;
  ctx.fillText(
    isBirthday
      ? '🎂 PairMaster · 壽星紀念祝福卡'
      : '💌 PairMaster · 心動浪漫告白紀念卡',
    contentX + 28,
    headerTop + 46
  );

  ctx.font = `700 18px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText(`📅 ${notice.activeDate}`, contentX + innerWidth - 26, headerTop + 44);
  ctx.textAlign = 'left';

  // Recipient & Sender Spotlight Bar
  drawRoundedRect(ctx, contentX, spotlightY, innerWidth, 70, 20);
  ctx.fillStyle = isBirthday ? '#FFFBEB' : '#FFF1F6';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isBirthday ? '#FCD34D' : '#FBCFE8';
  ctx.stroke();

  ctx.fillStyle = isBirthday ? '#BE123C' : '#DB2777';
  ctx.font = `900 25px ${fontStack}`;
  ctx.fillText(
    isBirthday
      ? `👑 祝「${notice.recipientName}」生日快樂！`
      : `💕 致心儀對象：${notice.recipientName}`,
    contentX + 26,
    spotlightY + 44
  );

  ctx.fillStyle = isBirthday ? '#92400E' : '#9D174D';
  ctx.font = `700 19px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    isBirthday ? `來自：${notice.senderName}` : `告白人：${notice.senderName}`,
    contentX + innerWidth - 26,
    spotlightY + 43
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

    // Cover crop calculation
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
  wrappedLines.forEach((line, idx) => {
    ctx.fillText(line, msgX + 28, bodyY + 46 + idx * lineHeight);
  });

  // Footer Stamp
  drawRoundedRect(ctx, contentX, footerY, innerWidth, 56, 18);
  ctx.fillStyle = isBirthday ? '#FEF3C7' : '#FCE7F3';
  ctx.fill();

  ctx.fillStyle = isBirthday ? '#92400E' : '#9D174D';
  ctx.font = `700 18px ${fontStack}`;
  ctx.fillText(
    isBirthday
      ? `🎉 全服已有 ${reactionCount} 位朋友送上生日祝福`
      : `💕 全服已有 ${reactionCount} 位玩家為佢哋甜蜜集氣`,
    contentX + 22,
    footerY + 35
  );

  ctx.fillStyle = '#DB2777';
  ctx.font = `800 16px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText('pairmaster-candy.pages.dev 🌸', contentX + innerWidth - 22, footerY + 34);
  ctx.textAlign = 'left';

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const safeRecipient =
        notice.recipientName.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 24) || 'friend';
      const prefix = isBirthday ? 'pairmaster-birthday' : 'pairmaster-confession';
      triggerBlobDownload(blob, `${prefix}-${safeRecipient}-${notice.activeDate}.png`);
      resolve(true);
    }, 'image/png');
  });
}
