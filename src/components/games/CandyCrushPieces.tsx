import React, { useEffect, useState } from 'react';
import { CANDY_SPIRIT_ITEMS, ThemeItem } from '../../data/matchThemes';

export type CandySpecial = 'normal' | 'striped-h' | 'striped-v' | 'wrapped' | 'color-bomb';

export interface CandyKindMeta {
  kind: number;
  spiritId: string;
  name: string;
  symbol: string;
  src: string;
  accentHex: string;
  rimLightHex: string;
  rimDarkHex: string;
  bgTintHex: string;
  sparkColors: string[];
}

const SPIRIT_MAP = new Map<string, ThemeItem>(
  CANDY_SPIRIT_ITEMS.map((item) => [item.id, item])
);

function mustSpirit(id: string): ThemeItem {
  return SPIRIT_MAP.get(id) || CANDY_SPIRIT_ITEMS[0];
}

// 6 high-contrast system Spirits (distinct silhouettes + distinct candy colors)
const SPIRIT_SPECS: Array<{
  spiritId: string;
  accentHex: string;
  rimLightHex: string;
  rimDarkHex: string;
  bgTintHex: string;
  sparkColors: string[];
}> = [
  {
    spiritId: 'cs2', // 蜜桃粉兔
    accentHex: '#ec4899',
    rimLightHex: '#fbcfe8',
    rimDarkHex: '#be185d',
    bgTintHex: '#fdf2f8',
    sparkColors: ['#f472b6', '#fbcfe8', '#ffffff'],
  },
  {
    spiritId: 'cs3', // 暖陽小橘
    accentHex: '#f97316',
    rimLightHex: '#fed7aa',
    rimDarkHex: '#c2410c',
    bgTintHex: '#fff7ed',
    sparkColors: ['#fb923c', '#fde047', '#ffffff'],
  },
  {
    spiritId: 'cs5', // 布丁小雞
    accentHex: '#eab308',
    rimLightHex: '#fef08a',
    rimDarkHex: '#a16207',
    bgTintHex: '#fefce8',
    sparkColors: ['#facc15', '#fef9c3', '#ffffff'],
  },
  {
    spiritId: 'cs4', // 薄荷萌蛙
    accentHex: '#10b981',
    rimLightHex: '#a7f3d0',
    rimDarkHex: '#047857',
    bgTintHex: '#ecfdf5',
    sparkColors: ['#34d399', '#a7f3d0', '#ffffff'],
  },
  {
    spiritId: 'cs1', // 藍絨波波
    accentHex: '#0ea5e9',
    rimLightHex: '#bae6fd',
    rimDarkHex: '#0369a1',
    bgTintHex: '#f0f9ff',
    sparkColors: ['#38bdf8', '#bae6fd', '#ffffff'],
  },
  {
    spiritId: 'cs6', // 香芋星喵
    accentHex: '#8b5cf6',
    rimLightHex: '#ddd6fe',
    rimDarkHex: '#6d28d9',
    bgTintHex: '#f5f3ff',
    sparkColors: ['#a78bfa', '#f0abfc', '#ffffff'],
  },
];

export const CANDY_KINDS: CandyKindMeta[] = SPIRIT_SPECS.map((spec, idx) => {
  const spirit = mustSpirit(spec.spiritId);
  return {
    kind: idx,
    spiritId: spirit.id,
    name: spirit.name,
    symbol: spirit.symbol,
    src: spirit.imageUrl || '',
    accentHex: spec.accentHex,
    rimLightHex: spec.rimLightHex,
    rimDarkHex: spec.rimDarkHex,
    bgTintHex: spec.bgTintHex,
    sparkColors: spec.sparkColors,
  };
});

const SPRITE_SIZE = 160;

export interface CandySpriteBank {
  normal: HTMLCanvasElement[];
  stripedH: HTMLCanvasElement[];
  stripedV: HTMLCanvasElement[];
  wrapped: HTMLCanvasElement[];
  colorBomb: HTMLCanvasElement;
  previewUrls: {
    striped: string;
    wrapped: string;
    colorBomb: string;
  };
}

let cachedBankPromise: Promise<CandySpriteBank> | null = null;
let resolvedBank: CandySpriteBank | null = null;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function squirclePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders a crisp, glossy 3D Candy Medallion around the official Kingdom Spirit portrait.
 * Every spirit gets a vibrant color-coded candy bevel rim + dome glass gloss so both
 * character personality and Match-3 color readability are unmistakable at 60fps.
 */
function buildSpiritMedallion(img: HTMLImageElement | null, meta: CandyKindMeta): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = SPRITE_SIZE;
  c.height = SPRITE_SIZE;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const s = SPRITE_SIZE;
  const pad = s * 0.085;
  const box = s - pad * 2;
  const rad = box * 0.34;

  // 1. Vibrant outer 3D candy jewel rim
  ctx.save();
  squirclePath(ctx, pad, pad, box, box, rad);
  const rimGrad = ctx.createLinearGradient(pad, pad, pad, s - pad);
  rimGrad.addColorStop(0, meta.rimLightHex);
  rimGrad.addColorStop(0.28, meta.accentHex);
  rimGrad.addColorStop(1, meta.rimDarkHex);
  ctx.fillStyle = rimGrad;
  ctx.fill();

  // Crisp bright highlight edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // 2. Inner squircle portrait window
  const inset = s * 0.145;
  const innerBox = s - inset * 2;
  const innerRad = innerBox * 0.31;

  ctx.save();
  squirclePath(ctx, inset, inset, innerBox, innerBox, innerRad);
  ctx.clip();

  ctx.fillStyle = meta.bgTintHex;
  ctx.fillRect(inset, inset, innerBox, innerBox);

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    // Cover-fit portrait slightly zoomed (~1.08x) so any photo margin is tucked cleanly
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const zoom = 1.1;
    let drawW = innerBox * zoom;
    let drawH = innerBox * zoom;
    if (imgRatio > 1) {
      drawW = drawH * imgRatio;
    } else {
      drawH = drawW / imgRatio;
    }
    const dx = s / 2 - drawW / 2;
    const dy = s / 2 - drawH / 2;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    ctx.font = `${Math.round(innerBox * 0.56)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.symbol, s / 2, s / 2 + 2);
  }

  // Soft glossy top jelly dome crescent
  const domeGrad = ctx.createLinearGradient(0, inset, 0, inset + innerBox * 0.48);
  domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
  domeGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.12)');
  domeGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.ellipse(s / 2, inset + innerBox * 0.14, innerBox * 0.46, innerBox * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inner depth shadow along bottom rim
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.lineWidth = 3;
  squirclePath(ctx, inset, inset, innerBox, innerBox, innerRad);
  ctx.stroke();

  ctx.restore();
  return c;
}

function buildStripedSprite(
  base: HTMLCanvasElement,
  meta: CandyKindMeta,
  dir: 'h' | 'v'
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = SPRITE_SIZE;
  c.height = SPRITE_SIZE;
  const ctx = c.getContext('2d');
  if (!ctx) return base;

  const s = SPRITE_SIZE;
  ctx.drawImage(base, 0, 0);

  // Clip crisp frosted candy-cane stripes across the medallion + glowing direction arrows
  const pad = s * 0.085;
  const box = s - pad * 2;
  const rad = box * 0.34;

  ctx.save();
  squirclePath(ctx, pad, pad, box, box, rad);
  ctx.clip();

  const stripeOffsets = [0.22, 0.78];
  const stripeW = s * 0.085;
  for (const frac of stripeOffsets) {
    const pos = s * frac - stripeW / 2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    if (dir === 'h') {
      ctx.fillRect(0, pos, s, stripeW);
      ctx.fillStyle = meta.accentHex;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(0, pos + stripeW * 0.7, s, 2.5);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillRect(pos, 0, stripeW, s);
      ctx.fillStyle = meta.accentHex;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(pos + stripeW * 0.7, 0, 2.5, s);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();

  // Crisp glowing directional chevrons on top/bottom or left/right edges
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = meta.rimDarkHex;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  const drawChevron = (cx: number, cy: number, angle: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -8);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  if (dir === 'h') {
    drawChevron(s * 0.14, s * 0.5, Math.PI);
    drawChevron(s * 0.86, s * 0.5, 0);
  } else {
    drawChevron(s * 0.5, s * 0.14, -Math.PI / 2);
    drawChevron(s * 0.5, s * 0.86, Math.PI / 2);
  }
  ctx.restore();

  return c;
}

function buildWrappedSprite(base: HTMLCanvasElement, meta: CandyKindMeta): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = SPRITE_SIZE;
  c.height = SPRITE_SIZE;
  const ctx = c.getContext('2d');
  if (!ctx) return base;

  const s = SPRITE_SIZE;

  // Translucent crinkly candy wrapper wings behind medallion
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.strokeStyle = meta.accentHex;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(s * 0.2, s * 0.34);
  ctx.lineTo(s * 0.03, s * 0.18);
  ctx.lineTo(s * 0.08, s * 0.5);
  ctx.lineTo(s * 0.03, s * 0.82);
  ctx.lineTo(s * 0.2, s * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(s * 0.8, s * 0.34);
  ctx.lineTo(s * 0.97, s * 0.18);
  ctx.lineTo(s * 0.92, s * 0.5);
  ctx.lineTo(s * 0.97, s * 0.82);
  ctx.lineTo(s * 0.8, s * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Spirit medallion slightly scaled inside wrapper
  ctx.save();
  ctx.translate(s / 2, s / 2);
  ctx.scale(0.88, 0.88);
  ctx.drawImage(base, -s / 2, -s / 2);
  ctx.restore();

  // Sparkling glossy cellophane frame & ribbon bow badge
  ctx.save();
  const pad = s * 0.12;
  const box = s - pad * 2;
  const rad = box * 0.32;
  squirclePath(ctx, pad, pad, box, box, rad);
  const sheen = ctx.createLinearGradient(pad, pad, s - pad, s - pad);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0.36)');
  ctx.fillStyle = sheen;
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Top-right 4-point bomb sparkle
  const drawSparkle = (sx: number, sy: number, r: number) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.32), Math.sin(a + Math.PI / 4) * (r * 0.32));
    }
    ctx.closePath();
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = meta.rimDarkHex;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawSparkle(s * 0.82, s * 0.2, 13);
  drawSparkle(s * 0.2, s * 0.82, 9);
  ctx.restore();

  return c;
}

function buildColorBombSprite(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = SPRITE_SIZE;
  c.height = SPRITE_SIZE;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const cx = SPRITE_SIZE / 2;
  const cy = SPRITE_SIZE / 2;
  const r = SPRITE_SIZE * 0.42;

  // Rainbow outer starlight halo
  const rainbowRing = ctx.createConicGradient(0, cx, cy);
  rainbowRing.addColorStop(0, '#ec4899');
  rainbowRing.addColorStop(0.18, '#f97316');
  rainbowRing.addColorStop(0.35, '#eab308');
  rainbowRing.addColorStop(0.52, '#10b981');
  rainbowRing.addColorStop(0.7, '#0ea5e9');
  rainbowRing.addColorStop(0.86, '#8b5cf6');
  rainbowRing.addColorStop(1, '#ec4899');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = rainbowRing;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner deep berry prism crystal sphere
  const innerR = r * 0.82;
  const coreGrad = ctx.createRadialGradient(cx - innerR * 0.28, cy - innerR * 0.3, innerR * 0.08, cx, cy, innerR);
  coreGrad.addColorStop(0, '#7c3aed');
  coreGrad.addColorStop(0.5, '#4c1d95');
  coreGrad.addColorStop(1, '#1e1b4b');
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = coreGrad;
  ctx.fill();

  // Central golden 5-point Royal Kingdom Star
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  const outerStar = innerR * 0.56;
  const innerStar = innerR * 0.25;
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outerStar : innerStar;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  const starGrad = ctx.createLinearGradient(0, -outerStar, 0, outerStar);
  starGrad.addColorStop(0, '#fef9c3');
  starGrad.addColorStop(0.5, '#facc15');
  starGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = starGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 6 orbiting color-gem jewels representing the 6 Kingdom Spirits
  CANDY_KINDS.forEach((meta, idx) => {
    const a = -Math.PI / 2 + (idx * Math.PI * 2) / CANDY_KINDS.length;
    const gx = cx + Math.cos(a) * (r * 0.72);
    const gy = cy + Math.sin(a) * (r * 0.72);
    const gr = r * 0.14;

    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fillStyle = meta.accentHex;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  return c;
}

export function loadCandySprites(): Promise<CandySpriteBank> {
  if (resolvedBank) return Promise.resolve(resolvedBank);
  if (cachedBankPromise) return cachedBankPromise;

  cachedBankPromise = (async () => {
    const imgs = await Promise.all(CANDY_KINDS.map((k) => loadImage(k.src)));
    const normal = imgs.map((img, idx) => buildSpiritMedallion(img, CANDY_KINDS[idx]));
    const stripedH = normal.map((c, idx) => buildStripedSprite(c, CANDY_KINDS[idx], 'h'));
    const stripedV = normal.map((c, idx) => buildStripedSprite(c, CANDY_KINDS[idx], 'v'));
    const wrapped = normal.map((c, idx) => buildWrappedSprite(c, CANDY_KINDS[idx]));
    const colorBomb = buildColorBombSprite();

    const bank: CandySpriteBank = {
      normal,
      stripedH,
      stripedV,
      wrapped,
      colorBomb,
      previewUrls: {
        striped: stripedH[0].toDataURL(),
        wrapped: wrapped[1].toDataURL(),
        colorBomb: colorBomb.toDataURL(),
      },
    };
    resolvedBank = bank;
    return bank;
  })();

  return cachedBankPromise;
}

export const CandyLegendIcon: React.FC<{
  kind: 'striped' | 'wrapped' | 'colorBomb';
  className?: string;
}> = ({ kind, className = 'w-8 h-8' }) => {
  const [url, setUrl] = useState<string | null>(() =>
    resolvedBank ? resolvedBank.previewUrls[kind] : null
  );

  useEffect(() => {
    if (url) return;
    let alive = true;
    void loadCandySprites().then((bank) => {
      if (alive) setUrl(bank.previewUrls[kind]);
    });
    return () => {
      alive = false;
    };
  }, [kind, url]);

  if (!url) {
    return <span className={`inline-block rounded-xl bg-pink-200 animate-pulse ${className}`} />;
  }

  return (
    <img
      src={url}
      alt={kind}
      referrerPolicy="no-referrer"
      className={`object-contain shrink-0 ${className}`}
    />
  );
};
