import React from 'react';
import { PET_STICKERS } from './stickers/petStickers';
import { FOOD_AND_ZODIAC_STICKERS } from './stickers/foodAndZodiacStickers';
import { UI_AND_MAGIC_STICKERS } from './stickers/uiAndMagicStickers';

type SvgRenderer = () => React.ReactNode;

const RAW_STICKERS: Record<string, SvgRenderer> = {
  ...PET_STICKERS,
  ...FOOD_AND_ZODIAC_STICKERS,
  ...UI_AND_MAGIC_STICKERS,
};

// Normalize variation selectors (e.g. \uFE0F) so both '☀️' and '☀' resolve to the same custom SVG
const NORMALIZED_MAP: Record<string, SvgRenderer> = {};
for (const [key, renderer] of Object.entries(RAW_STICKERS)) {
  NORMALIZED_MAP[key] = renderer;
  const stripped = key.replace(/\uFE0F/g, '');
  if (!NORMALIZED_MAP[stripped]) {
    NORMALIZED_MAP[stripped] = renderer;
  }
}

function resolveStickerRenderer(symbol: string): SvgRenderer | undefined {
  const trimmed = (symbol || '').trim();
  if (!trimmed) return undefined;
  return (
    NORMALIZED_MAP[trimmed] ||
    NORMALIZED_MAP[trimmed.replace(/\uFE0F/g, '')]
  );
}

export interface CandyStickerProps {
  symbol: string;
  className?: string;
  label?: string;
}

export const CandySticker: React.FC<CandyStickerProps> = ({
  symbol,
  className = 'w-6 h-6 inline-block align-middle shrink-0',
  label,
}) => {
  const renderer = resolveStickerRenderer(symbol);

  return (
    <svg
      viewBox="0 0 64 64"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`${className} select-none pointer-events-none drop-shadow-[0_1.5px_1.5px_rgba(244,114,182,0.18)]`}
    >
      {renderer ? (
        renderer()
      ) : (
        <>
          <circle cx="32" cy="32" r="22" fill="#ec4899" stroke="#9d174d" strokeWidth="2.8" />
          <polygon
            points="32,16 36,26 47,27 39,34 41,45 32,39 23,45 25,34 17,27 28,26"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
};

// Matches extended pictographic emojis (with optional ZWJ / variation selector) plus classic heart ♥
const INLINE_EMOJI_SPLIT_RE =
  /((?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)|♥)/gu;
const INLINE_EMOJI_TEST_RE =
  /^(?:(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)|♥)$/u;

export interface CandyTextProps {
  text: string;
  iconClassName?: string;
}

export const CandyText: React.FC<CandyTextProps> = ({
  text,
  iconClassName = 'inline-block w-[1.2em] h-[1.2em] align-[-0.22em] mx-[0.06em] shrink-0',
}) => {
  if (!text) return null;
  const parts = text.split(INLINE_EMOJI_SPLIT_RE);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (INLINE_EMOJI_TEST_RE.test(part)) {
          return <CandySticker key={idx} symbol={part} className={iconClassName} />;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};

export const CANDY_PICKER_STICKERS: { symbol: string; label: string }[] = [
  { symbol: '🌸', label: '粉嫩櫻花' },
  { symbol: '💖', label: '閃亮愛心' },
  { symbol: '🐰', label: '蜜桃小兔' },
  { symbol: '🐱', label: '奶油小貓' },
  { symbol: '🐕', label: '布丁柴犬' },
  { symbol: '🐻', label: '草莓小熊' },
  { symbol: '🐼', label: '芝麻熊貓' },
  { symbol: '🦊', label: '櫻桃狐狸' },
  { symbol: '🐧', label: '葡萄企鵝' },
  { symbol: '🐥', label: '布丁小雞' },
  { symbol: '🐸', label: '薄荷青蛙' },
  { symbol: '🦄', label: '夢幻獨角' },
  { symbol: '🪼', label: '星空水母' },
  { symbol: '🦫', label: '蜜桃水豚' },
  { symbol: '🦝', label: '糖果浣熊' },
  { symbol: '🐳', label: '泡泡藍鯨' },
  { symbol: '🎂', label: '生日蛋糕' },
  { symbol: '🧁', label: '甜心杯餅' },
  { symbol: '🍰', label: '草莓蛋糕' },
  { symbol: '🧋', label: '黑糖珍奶' },
  { symbol: '🍩', label: '粉糖冬甩' },
  { symbol: '🍭', label: '旋渦糖果' },
  { symbol: '🍬', label: '粉紅糖果' },
  { symbol: '🍓', label: '甜心草莓' },
  { symbol: '🪄', label: '星願魔杖' },
  { symbol: '🔮', label: '魔法水晶' },
  { symbol: '👑', label: '王國皇冠' },
  { symbol: '💌', label: '愛心信封' },
  { symbol: '🎁', label: '驚喜禮盒' },
  { symbol: '🎈', label: '甜心氣球' },
  { symbol: '🌟', label: '閃耀星星' },
  { symbol: '🪐', label: '浪漫土星' },
  { symbol: '🌙', label: '夢幻彎月' },
  { symbol: '🌻', label: '太陽花精' },
  { symbol: '🎮', label: '糖果掌機' },
  { symbol: '🏆', label: '冠軍獎盃' },
];
