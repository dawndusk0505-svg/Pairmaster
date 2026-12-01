import React from 'react';

type SvgRenderer = () => React.ReactNode;

const ZODIAC_VECTORS: Record<string, React.ReactNode> = {
  '♈': <path d="M32 43 V31 C32 23 23 20 21 26 C20 29 23 31 25 30 M32 31 C32 23 41 20 43 26 C44 29 41 31 39 30" />,
  '♉': (
    <>
      <circle cx="32" cy="36" r="6.5" />
      <path d="M22 22 C23 28 28 29 32 29 C36 29 41 28 42 22" />
    </>
  ),
  '♊': <path d="M22 23 Q32 26 42 23 M22 41 Q32 38 42 41 M28 24.5 V39.5 M36 24.5 V39.5" />,
  '♋': (
    <>
      <circle cx="24.5" cy="28" r="3.8" />
      <path d="M24.5 24.2 Q35 22 41.5 28" />
      <circle cx="39.5" cy="36" r="3.8" />
      <path d="M39.5 39.8 Q29 42 22.5 36" />
    </>
  ),
  '♌': (
    <>
      <circle cx="24.5" cy="36" r="3.8" />
      <path d="M27.5 33 C29.5 22 39 22 39 31 C39 37 36 42 42.5 40.5" />
    </>
  ),
  '♍': <path d="M20.5 24 V39 M20.5 28 Q25.5 22 27.5 28 V39 M27.5 28 Q32.5 22 34.5 28 V38.5 Q34.5 43 40.5 40 M34.5 31 C41.5 27 43.5 33 37.5 39 L42.5 42" />,
  '♎': <path d="M20 41 H44 M20 35 H26.8 A5.5 5.5 0 1 1 37.2 35 H44" />,
  '♏': <path d="M20 24 V39 M20 28 Q25 22 27 28 V39 M27 28 Q32 22 34 28 V38 Q34 42 39 41 L43 37 M39.5 36.2 L43 37 L42 40.5" />,
  '♐': <path d="M22.5 41.5 L41.5 22.5 M33 22.5 H41.5 V31 M24.5 31.5 L32.5 39.5" />,
  '♑': <path d="M20.5 24 L26.5 39 L33 25 V37 C33 42.5 42.5 42.5 42.5 36 C42.5 31 36 31 35 36" />,
  '♒': <path d="M20 28 L24.8 24 L29.6 28 L34.4 24 L39.2 28 L44 24.5 M20 37.5 L24.8 33.5 L29.6 37.5 L34.4 33.5 L39.2 37.5 L44 34" />,
  '♓': <path d="M24 22 Q29 32 24 42 M40 22 Q35 32 40 42 M21.5 32 H42.5" />,
};

function makeZodiacMedallion(glyph: string, bg: string, border: string, ink = '#ffffff'): SvgRenderer {
  return () => (
    <>
      <circle cx="32" cy="32" r="23" fill={bg} stroke={border} strokeWidth="3" />
      <circle cx="32" cy="32" r="18.5" fill="none" stroke="#fde047" strokeWidth="1.6" opacity="0.9" />
      <circle cx="17" cy="18" r="2.2" fill="#facc15" />
      <circle cx="48" cy="46" r="2" fill="#facc15" />
      <g fill="none" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round">
        {ZODIAC_VECTORS[glyph]}
      </g>
    </>
  );
}

export const FOOD_AND_ZODIAC_STICKERS: Record<string, SvgRenderer> = {
  // === 色彩繽紛點心與水果飲品 ===
  '🍰': () => (
    <>
      <path d="M13 48 L13 31 L50 25 L50 48 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M13 31 L48 18 L51 26 L13 34 Z" fill="#ec4899" stroke="#be185d" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="14" y="38" width="35" height="4.5" fill="#f43f5e" />
      <circle cx="33" cy="18.5" r="5.5" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
      <path d="M33 13 Q37 8 42 10" fill="none" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  '🧋': () => (
    <>
      <path d="M39 10 L35 23" stroke="#ec4899" strokeWidth="4.4" strokeLinecap="round" />
      <polygon points="20,23 44,23 40,53 24,53" fill="#d97706" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="22,34 42,34 40,53 24,53" fill="#b45309" />
      <ellipse cx="32" cy="23" rx="13" ry="3.8" fill="#10b981" stroke="#065f46" strokeWidth="2.2" />
      <circle cx="27" cy="46" r="2.8" fill="#1c1917" />
      <circle cx="33" cy="47.5" r="2.8" fill="#1c1917" />
      <circle cx="37" cy="44" r="2.8" fill="#1c1917" />
      <circle cx="29" cy="40.5" r="2.4" fill="#1c1917" />
    </>
  ),
  '🧁': () => (
    <>
      <polygon points="18,34 46,34 41,52 23,52" fill="#e11d48" stroke="#881337" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M16 34 Q16 22 32 20 Q48 22 48 34 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2.4" />
      <path d="M22 25 Q24 14 32 14 Q40 14 42 25" fill="#f472b6" stroke="#9d174d" strokeWidth="2.2" />
      <circle cx="24" cy="28" r="1.8" fill="#facc15" />
      <circle cx="39" cy="28" r="1.8" fill="#38bdf8" />
      <circle cx="32" cy="21" r="1.8" fill="#4ade80" />
      <circle cx="32" cy="11.5" r="4.2" fill="#ef4444" stroke="#991b1b" strokeWidth="1.8" />
    </>
  ),
  '🍩': () => (
    <>
      <circle cx="32" cy="33" r="20" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
      <path d="M13 31 Q15 15 32 15 Q49 15 51 31 Q46 37 40 32 Q32 38 24 32 Q18 37 13 31 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
      <circle cx="32" cy="33" r="7" fill="#fff5f8" stroke="#9d174d" strokeWidth="2.2" />
      <circle cx="21.5" cy="23" r="2" fill="#facc15" />
      <circle cx="42.5" cy="22" r="2" fill="#38bdf8" />
      <circle cx="32" cy="19.5" r="2" fill="#4ade80" />
      <circle cx="27" cy="27" r="1.8" fill="#ffffff" />
      <circle cx="37" cy="27" r="1.8" fill="#a855f7" />
    </>
  ),
  '🍦': () => (
    <>
      <polygon points="22,33 42,33 32,55" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M21 33 Q19 25 26 24 Q24 16 32 14 Q40 16 38 24 Q45 25 43 33 Z" fill="#10b981" stroke="#047857" strokeWidth="2.4" />
      <path d="M25 24 Q32 20 39 24" fill="none" stroke="#ec4899" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="32" cy="11.5" r="3.8" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
    </>
  ),
  '🍮': () => (
    <>
      <ellipse cx="32" cy="49.5" rx="21" ry="5.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
      <path d="M18 47 L22 23 Q32 19 42 23 L46 47 Z" fill="#facc15" stroke="#b45309" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M21 27 Q22 19 32 19 Q42 19 43 27 Q39 32 35 28 Q31 32 27 28 Q23 31 21 27 Z" fill="#92400e" />
      <circle cx="32" cy="17" r="3.5" fill="#ef4444" />
    </>
  ),
  '🥐': () => (
    <>
      <ellipse cx="32" cy="34" rx="21" ry="12" transform="rotate(-12 32 34)" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
      <path d="M23 25 L26 44 M32 22 L32 45 M41 25 L38 42" stroke="#b45309" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="26" cy="29" rx="3.5" ry="1.8" transform="rotate(-15 26 29)" fill="#fef08a" />
    </>
  ),
  '🍡': () => (
    <>
      <line x1="15" y1="51" x2="49" y2="14" stroke="#92400e" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="42" cy="21" r="7.5" fill="#ec4899" stroke="#9d174d" strokeWidth="2.2" />
      <circle cx="32" cy="32" r="7.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="2.2" />
      <circle cx="22" cy="43" r="7.5" fill="#22c55e" stroke="#15803d" strokeWidth="2.2" />
    </>
  ),
  '🥞': () => (
    <>
      <ellipse cx="32" cy="46" rx="19" ry="6" fill="#d97706" stroke="#78350f" strokeWidth="2.2" />
      <ellipse cx="32" cy="39" rx="19" ry="6" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" />
      <ellipse cx="32" cy="32" rx="18" ry="6" fill="#fbbf24" stroke="#b45309" strokeWidth="2.2" />
      <rect x="27" y="25" width="10" height="6" rx="1.5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.8" />
      <circle cx="39" cy="27" r="3.4" fill="#ef4444" />
    </>
  ),
  '🥧': () => (
    <>
      <polygon points="15,34 49,34 45,49 19,49" fill="#ea580c" stroke="#9a3412" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M13 34 Q18 22 32 22 Q46 22 51 34 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" />
      <circle cx="32" cy="21" r="4.5" fill="#e11d48" stroke="#881337" strokeWidth="1.5" />
    </>
  ),
  '🍭': () => (
    <>
      <line x1="32" y1="38" x2="32" y2="56" stroke="#94a3b8" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="32" cy="26" r="15.5" fill="#ec4899" stroke="#9d174d" strokeWidth="2.5" />
      <path d="M32 26 A6 6 0 0 1 42 26" fill="none" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 26 m-3 0 a3 3 0 1 0 6 0 a6 6 0 1 0 -12 0 a9 9 0 1 0 18 0" fill="none" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  '🍬': () => (
    <>
      <polygon points="10,24 21,32 10,40" fill="#a855f7" stroke="#6b21a8" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="54,24 43,32 54,40" fill="#a855f7" stroke="#6b21a8" strokeWidth="2.2" strokeLinejoin="round" />
      <ellipse cx="32" cy="32" rx="14" ry="10.5" fill="#ec4899" stroke="#9d174d" strokeWidth="2.5" />
      <path d="M26 23 Q32 32 26 41 M36 23 Q41 32 36 41" fill="none" stroke="#facc15" strokeWidth="2.8" />
    </>
  ),
  '🍧': () => (
    <>
      <polygon points="20,35 44,35 38,52 26,52" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M17 35 Q18 17 32 17 Q46 17 47 35 Z" fill="#f43f5e" stroke="#9f1239" strokeWidth="2.4" />
      <path d="M21 35 Q25 22 32 22 Q39 22 43 35" fill="#38bdf8" opacity="0.85" />
      <circle cx="32" cy="14" r="4.2" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
    </>
  ),
  '🍫': () => (
    <>
      <rect x="18" y="13" width="28" height="39" rx="5" fill="#78350f" stroke="#451a03" strokeWidth="2.4" />
      <line x1="32" y1="14" x2="32" y2="33" stroke="#92400e" strokeWidth="2.2" />
      <line x1="19" y1="24" x2="45" y2="24" stroke="#92400e" strokeWidth="2.2" />
      <rect x="17" y="33" width="30" height="20" rx="3" fill="#e11d48" stroke="#881337" strokeWidth="2.2" />
      <rect x="17" y="31" width="30" height="4" fill="#facc15" />
    </>
  ),
  '☕': () => (
    <>
      <path d="M46 28 Q54 28 54 36 Q54 44 45 43" fill="none" stroke="#0369a1" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M16 25 L46 25 L43 48 Q42 52 31 52 Q20 52 19 48 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" />
      <path d="M25 14 Q23 18 26 21 M33 13 Q31 17 34 20 M40 15 Q38 18 41 21" fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M31 41 C31 41 24 36 24 32 C24 29.5 26 28 28.5 29.5 C31 28 33 29.5 33 32 C33 36 31 41 31 41 Z" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.2" />
    </>
  ),
  '🌮': () => (
    <>
      <path d="M12 42 Q12 20 32 20 Q52 20 52 42 Q52 46 32 46 Q12 46 12 42 Z" fill="#facc15" stroke="#b45309" strokeWidth="2.5" />
      <circle cx="24" cy="24.5" r="3.8" fill="#ef4444" />
      <circle cx="32" cy="22.5" r="3.8" fill="#22c55e" />
      <circle cx="40" cy="24.5" r="3.8" fill="#ef4444" />
    </>
  ),
  '🍣': () => (
    <>
      <ellipse cx="32" cy="39" rx="19" ry="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="2.4" />
      <path d="M13 36 Q15 22 32 22 Q49 22 51 36 Q42 40 32 40 Q22 40 13 36 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2.4" />
      <path d="M21 26 L26 36 M30 24 L35 36 M40 26 L44 36" stroke="#fed7aa" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  '🍜': () => (
    <>
      <path d="M13 31 L51 31 Q49 52 32 52 Q15 52 13 31 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.5" />
      <path d="M20 26 Q26 20 32 26 Q38 20 44 26" fill="none" stroke="#facc15" strokeWidth="3.6" strokeLinecap="round" />
      <line x1="16" y1="20" x2="50" y2="14" stroke="#78350f" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="32" cy="27" r="4.2" fill="#ffffff" />
      <circle cx="32" cy="27" r="2.2" fill="#f59e0b" />
    </>
  ),
  '🍓': () => (
    <>
      <path d="M22 17 Q32 10 42 17 L32 23 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.2" />
      <path d="M16 25 Q16 17 32 18 Q48 17 48 25 Q48 45 32 53 Q16 45 16 25 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
      <circle cx="25" cy="29" r="1.7" fill="#fde047" />
      <circle cx="39" cy="29" r="1.7" fill="#fde047" />
      <circle cx="32" cy="36" r="1.7" fill="#fde047" />
      <circle cx="27" cy="43" r="1.7" fill="#fde047" />
      <circle cx="37" cy="43" r="1.7" fill="#fde047" />
    </>
  ),
  '🍉': () => (
    <>
      <path d="M12 24 Q32 58 52 24 Z" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M16 24 Q32 50 48 24 Z" fill="#ef4444" />
      <circle cx="26" cy="31" r="1.9" fill="#0f172a" />
      <circle cx="32" cy="36" r="1.9" fill="#0f172a" />
      <circle cx="38" cy="31" r="1.9" fill="#0f172a" />
    </>
  ),
  '🍊': () => (
    <>
      <path d="M32 16 Q38 9 45 13 Q41 19 32 16 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
      <circle cx="32" cy="35" r="18" fill="#f97316" stroke="#c2410c" strokeWidth="2.5" />
      <ellipse cx="25" cy="26" rx="4.5" ry="2.2" transform="rotate(-30 25 26)" fill="#fde047" />
    </>
  ),
  '🍳': () => (
    <>
      <path d="M14 35 Q12 20 27 18 Q39 14 48 24 Q55 34 45 45 Q35 52 21 47 Q15 44 14 35 Z" fill="#ffffff" stroke="#64748b" strokeWidth="2.5" />
      <circle cx="32" cy="33" r="9.5" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
      <circle cx="29" cy="30" r="2.5" fill="#fef08a" />
    </>
  ),
  '🍵': () => (
    <>
      <rect x="17" y="24" width="30" height="26" rx="8" fill="#10b981" stroke="#065f46" strokeWidth="2.5" />
      <ellipse cx="32" cy="25" rx="14" ry="4" fill="#22c55e" stroke="#065f46" strokeWidth="2" />
      <path d="M26 14 Q24 18 27 21 M36 13 Q34 17 37 20" fill="none" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="39" r="4" fill="#f43f5e" />
    </>
  ),
  '🫖': () => (
    <>
      <path d="M19 36 Q10 31 11 23 Q15 22 17 27 Q19 29 22 30" fill="#10b981" stroke="#065f46" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M44 29 Q54 28 54 37 Q54 45 43 44" fill="none" stroke="#065f46" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="32" cy="37" rx="14.5" ry="13" fill="#10b981" stroke="#065f46" strokeWidth="2.5" />
      <ellipse cx="32" cy="24" rx="9.5" ry="3.2" fill="#34d399" stroke="#065f46" strokeWidth="2.2" />
      <circle cx="32" cy="18.5" r="3" fill="#facc15" stroke="#b45309" strokeWidth="1.8" />
      <path d="M27.5 38.5 Q32 32 37 36.5 Q33 43 27.5 38.5 Z" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.3" />
    </>
  ),
  '🎂': () => (
    <>
      <rect x="29.5" y="12" width="5" height="10" rx="2" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.6" />
      <path d="M32 5 Q36 9 32 12 Q28 9 32 5 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="1.2" />
      <rect x="18" y="22" width="28" height="12" rx="4" fill="#ec4899" stroke="#9d174d" strokeWidth="2.3" />
      <rect x="12" y="34" width="40" height="17" rx="5" fill="#facc15" stroke="#b45309" strokeWidth="2.5" />
      <path d="M13 36 Q18 42 24 36 Q32 42 40 36 Q46 42 51 36" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="22" cy="45" r="2.2" fill="#ef4444" />
      <circle cx="32" cy="45" r="2.2" fill="#38bdf8" />
      <circle cx="42" cy="45" r="2.2" fill="#22c55e" />
    </>
  ),

  // === 十二星座寶石徽章與繽紛星象 ===
  '♈': makeZodiacMedallion('♈', '#e11d48', '#881337'),
  '♉': makeZodiacMedallion('♉', '#16a34a', '#14532d'),
  '♊': makeZodiacMedallion('♊', '#f59e0b', '#92400e'),
  '♋': makeZodiacMedallion('♋', '#0284c7', '#0c4a6e'),
  '♌': makeZodiacMedallion('♌', '#ea580c', '#7c2d12'),
  '♍': makeZodiacMedallion('♍', '#10b981', '#065f46'),
  '♎': makeZodiacMedallion('♎', '#db2777', '#831843'),
  '♏': makeZodiacMedallion('♏', '#7c3aed', '#4c1d95'),
  '♐': makeZodiacMedallion('♐', '#4f46e5', '#312e81'),
  '♑': makeZodiacMedallion('♑', '#0891b2', '#164e63'),
  '♒': makeZodiacMedallion('♒', '#2563eb', '#1e3a8a'),
  '♓': makeZodiacMedallion('♓', '#0d9488', '#134e4a'),
  '🪐': () => (
    <>
      <circle cx="32" cy="32" r="14" fill="#ec4899" stroke="#831843" strokeWidth="2.5" />
      <ellipse cx="32" cy="32" rx="25" ry="7.5" transform="rotate(-22 32 32)" fill="none" stroke="#facc15" strokeWidth="4.2" />
      <ellipse cx="32" cy="32" rx="25" ry="7.5" transform="rotate(-22 32 32)" fill="none" stroke="#06b6d4" strokeWidth="1.6" />
    </>
  ),
  '⭐': () => (
    <>
      <polygon points="32,8 39,23 55,25 43,36 46,52 32,44 18,52 21,36 9,25 25,23" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  '🌟': () => (
    <>
      <polygon points="32,9 38.5,23.5 54,25.5 42.5,36 45.5,51.5 32,44 18.5,51.5 21.5,36 10,25.5 25.5,23.5" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="2.8" fill="#ec4899" />
      <circle cx="51" cy="14" r="2.8" fill="#0ea5e9" />
      <circle cx="52" cy="50" r="2.4" fill="#22c55e" />
    </>
  ),
  '💫': () => (
    <>
      <ellipse cx="32" cy="34" rx="22" ry="10" transform="rotate(-18 32 34)" fill="none" stroke="#ec4899" strokeWidth="3.8" strokeDasharray="36 16" strokeLinecap="round" />
      <polygon points="41,12 44,20 52,23 44,26 41,34 38,26 30,23 38,20" fill="#facc15" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  '🌠': () => (
    <>
      <path d="M12 47 L38 25" stroke="#8b5cf6" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 52 L42 32" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" />
      <polygon points="43,12 47,20 55,21 49,27 50,35 43,31 36,35 37,27 31,21 39,20" fill="#facc15" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  '🌙': () => (
    <>
      <path d="M39 11 A20 20 0 1 0 51 43 A15 15 0 1 1 39 11 Z" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="46" cy="20" r="2.6" fill="#ec4899" />
      <circle cx="52" cy="29" r="2" fill="#38bdf8" />
    </>
  ),
  '☀️': () => (
    <>
      <circle cx="32" cy="32" r="13.5" fill="#facc15" stroke="#c2410c" strokeWidth="2.6" />
      <path d="M32 9 V14 M32 50 V55 M9 32 H14 M50 32 H55 M16 16 L20 20 M44 44 L48 48 M48 16 L44 20 M20 44 L16 48" stroke="#f97316" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  '🔭': () => (
    <>
      <line x1="33" y1="32" x2="21" y2="54" stroke="#334155" strokeWidth="3.4" strokeLinecap="round" />
      <line x1="33" y1="32" x2="45" y2="54" stroke="#334155" strokeWidth="3.4" strokeLinecap="round" />
      <polygon points="15,29 48,14 52,23 19,37" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.4" strokeLinejoin="round" />
      <line x1="43" y1="16" x2="47" y2="25" stroke="#facc15" strokeWidth="3.2" />
    </>
  ),
  '🌻': () => (
    <>
      <circle cx="32" cy="32" r="19" fill="#facc15" stroke="#d97706" strokeWidth="2.6" strokeDasharray="6 3" />
      <circle cx="32" cy="32" r="10.5" fill="#78350f" stroke="#451a03" strokeWidth="2" />
      <circle cx="29" cy="30" r="1.6" fill="#ffffff" />
      <circle cx="35" cy="30" r="1.6" fill="#ffffff" />
      <path d="M29.5 34 Q32 36.8 34.5 34" fill="none" stroke="#facc15" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  '🌿': () => (
    <>
      <path d="M18 50 Q26 30 48 14" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="26" cy="35" rx="8" ry="4.5" transform="rotate(-35 26 35)" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
      <ellipse cx="38" cy="24" rx="7.5" ry="4" transform="rotate(20 38 24)" fill="#10b981" stroke="#065f46" strokeWidth="2" />
      <ellipse cx="44" cy="34" rx="7" ry="4" transform="rotate(40 44 34)" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
    </>
  ),
  '🍃': () => (
    <>
      <path d="M15 44 Q18 18 47 16 Q44 45 15 44 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M14 45 Q29 31 44 19" fill="none" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  '🌊': () => (
    <>
      <path d="M10 38 Q19 19 36 22 Q45 24 41 31 Q35 29 31 34 Q42 40 54 33 L54 48 L10 48 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M16 44 Q28 40 46 44" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  '☁️': () => (
    <>
      <circle cx="44" cy="21" r="8" fill="#facc15" stroke="#d97706" strokeWidth="2" />
      <path d="M17 47 Q9 47 9 39 Q9 32 16 31 Q18 20 30 20 Q41 20 44 29 Q53 29 53 38 Q53 47 44 47 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.6" strokeLinejoin="round" />
    </>
  ),
  '🌫️': () => (
    <>
      <line x1="14" y1="22" x2="46" y2="22" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
      <line x1="18" y1="32" x2="50" y2="32" stroke="#8b5cf6" strokeWidth="5" strokeLinecap="round" />
      <line x1="12" y1="42" x2="44" y2="42" stroke="#ec4899" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
};
