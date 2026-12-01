import React from 'react';

type SvgRenderer = () => React.ReactNode;

export const UI_AND_MAGIC_STICKERS: Record<string, SvgRenderer> = {
  // === 奇幻魔法寶物（高飽滿實色） ===
  '🧪': () => (
    <>
      <rect x="27" y="10" width="10" height="6" rx="2" fill="#d97706" stroke="#78350f" strokeWidth="2" />
      <rect x="26" y="16" width="12" height="9" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
      <path d="M26 25 L14 45 Q12 52 20 52 L44 52 Q52 52 50 45 L38 25 Z" fill="#10b981" stroke="#065f46" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="28" cy="42" r="2.8" fill="#fde047" />
      <circle cx="38" cy="37" r="2.3" fill="#f472b6" />
    </>
  ),
  '🪄': () => (
    <>
      <line x1="14" y1="50" x2="42" y2="22" stroke="#7e22ce" strokeWidth="5.4" strokeLinecap="round" />
      <line x1="14" y1="50" x2="42" y2="22" stroke="#ec4899" strokeWidth="2.4" strokeLinecap="round" />
      <polygon points="44,10 47,18 55,20 47,23 44,31 41,23 33,20 41,18" fill="#facc15" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="25" cy="19" r="2.6" fill="#ec4899" />
      <circle cx="50" cy="36" r="2.4" fill="#0ea5e9" />
      <circle cx="19" cy="31" r="2.2" fill="#22c55e" />
    </>
  ),
  '🔮': () => (
    <>
      <rect x="20" y="45" width="24" height="8" rx="3" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" />
      <circle cx="32" cy="29" r="18" fill="#9333ea" stroke="#581c87" strokeWidth="2.5" />
      <ellipse cx="25" cy="22" rx="5.2" ry="2.8" transform="rotate(-30 25 22)" fill="#38bdf8" />
      <polygon points="35,23 37.5,29 43,31 37.5,33 35,39 32.5,33 27,31 32.5,29" fill="#facc15" />
    </>
  ),
  '⚔️': () => (
    <>
      <path d="M16 48 L48 16 M48 48 L16 16" stroke="#38bdf8" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M16 48 L48 16 M48 48 L16 16" stroke="#0369a1" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15 39 L25 49 M39 49 L49 39" stroke="#f59e0b" strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="16" cy="48" r="3" fill="#ef4444" />
      <circle cx="48" cy="48" r="3" fill="#ef4444" />
    </>
  ),
  '📜': () => (
    <>
      <rect x="16" y="14" width="32" height="36" rx="5" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5" />
      <ellipse cx="32" cy="14" rx="18" ry="4" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" />
      <ellipse cx="32" cy="50" rx="18" ry="4" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" />
      <line x1="23" y1="26" x2="41" y2="26" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="23" y1="34" x2="41" y2="34" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="23" y1="41" x2="35" y2="41" stroke="#e11d48" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  '🛡️': () => (
    <>
      <path d="M14 16 L32 10 L50 16 V32 Q50 47 32 54 Q14 47 14 32 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M32 16 V48 M20 29 H44" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="29" r="3.5" fill="#ef4444" />
    </>
  ),
  '👑': () => (
    <>
      <polygon points="12,44 10,20 22,31 32,14 42,31 54,20 52,44" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="12" y="44" width="40" height="7" rx="3" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" />
      <circle cx="32" cy="33" r="3.3" fill="#ef4444" />
      <circle cx="20" cy="36" r="2.5" fill="#0ea5e9" />
      <circle cx="44" cy="36" r="2.5" fill="#10b981" />
    </>
  ),
  '💍': () => (
    <>
      <circle cx="32" cy="37" r="15" fill="none" stroke="#f59e0b" strokeWidth="5.4" />
      <circle cx="32" cy="37" r="15" fill="none" stroke="#92400e" strokeWidth="1.6" />
      <polygon points="24,18 32,10 40,18 32,25" fill="#06b6d4" stroke="#164e63" strokeWidth="2.2" strokeLinejoin="round" />
    </>
  ),
  '🗝️': () => (
    <>
      <circle cx="22" cy="24" r="10" fill="#facc15" stroke="#92400e" strokeWidth="2.5" />
      <circle cx="22" cy="24" r="3.5" fill="#fffbeb" />
      <path d="M29 31 L50 52 M41 43 L47 37 M46 48 L52 42" stroke="#d97706" strokeWidth="4.4" strokeLinecap="round" />
    </>
  ),
  '🪶': () => (
    <>
      <path d="M16 50 Q22 24 48 12 Q48 34 26 42 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M26 26 Q35 20 45 16" fill="none" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M14 52 Q30 33 46 15" fill="none" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  '🪙': () => (
    <>
      <circle cx="32" cy="32" r="20" fill="#facc15" stroke="#b45309" strokeWidth="2.8" />
      <circle cx="32" cy="32" r="14" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
      <polygon points="32,22 35,29 42,30 36,35 38,42 32,38 26,42 28,35 22,30 29,29" fill="#ffffff" />
    </>
  ),
  '🏆': () => (
    <>
      <path d="M16 18 H48 V29 Q48 41 32 41 Q16 41 16 29 Z" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M16 21 H10 Q10 31 17 31 M48 21 H54 Q54 31 47 31" fill="none" stroke="#b45309" strokeWidth="2.6" />
      <rect x="28" y="41" width="8" height="8" fill="#f59e0b" />
      <rect x="21" y="48" width="22" height="6" rx="2" fill="#b45309" />
      <circle cx="32" cy="28" r="3" fill="#ef4444" />
    </>
  ),
  '🥇': () => (
    <>
      <polygon points="20,10 28,10 32,24 24,24" fill="#ef4444" />
      <polygon points="44,10 36,10 32,24 40,24" fill="#2563eb" />
      <circle cx="32" cy="37" r="16" fill="#facc15" stroke="#b45309" strokeWidth="2.5" />
      <text x="32" y="44" textAnchor="middle" fontSize="19" fontWeight="900" fill="#92400e">1</text>
    </>
  ),
  '🪕': () => (
    <>
      <line x1="36" y1="28" x2="50" y2="12" stroke="#78350f" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="27" cy="39" r="14" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
      <circle cx="27" cy="39" r="4.8" fill="#78350f" />
    </>
  ),
  '⏳': () => (
    <>
      <rect x="17" y="12" width="30" height="5" rx="2" fill="#92400e" />
      <rect x="17" y="47" width="30" height="5" rx="2" fill="#92400e" />
      <path d="M21 17 H43 L34 32 L43 47 H21 L30 32 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="24,46 40,46 32,36" fill="#facc15" />
    </>
  ),
  '💎': () => (
    <>
      <polygon points="20,15 44,15 53,27 32,51 11,27" fill="#06b6d4" stroke="#0e7490" strokeWidth="2.5" strokeLinejoin="round" />
      <polyline points="11,27 53,27" stroke="#ffffff" strokeWidth="2" />
      <polyline points="20,15 26,27 32,51 38,27 44,15" fill="none" stroke="#ffffff" strokeWidth="2" />
    </>
  ),
  '🏮': () => (
    <>
      <rect x="25" y="11" width="14" height="5" rx="2" fill="#451a03" />
      <ellipse cx="32" cy="32" rx="16" ry="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2.4" />
      <rect x="25" y="47" width="14" height="5" rx="2" fill="#451a03" />
      <line x1="32" y1="52" x2="32" y2="57" stroke="#facc15" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="32" cy="32" rx="8" ry="15" fill="none" stroke="#fde047" strokeWidth="1.6" />
    </>
  ),
  '🧿': () => (
    <>
      <circle cx="32" cy="32" r="21" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="13.5" fill="#ffffff" />
      <circle cx="32" cy="32" r="8.5" fill="#0ea5e9" />
      <circle cx="32" cy="32" r="4.2" fill="#0f172a" />
    </>
  ),
  '🧭': () => (
    <>
      <circle cx="32" cy="32" r="21" fill="#10b981" stroke="#065f46" strokeWidth="2.6" />
      <circle cx="32" cy="32" r="16" fill="#ffffff" />
      <polygon points="32,16 37,32 32,32 27,32" fill="#ef4444" />
      <polygon points="32,48 37,32 32,32 27,32" fill="#334155" />
      <circle cx="32" cy="32" r="3" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
    </>
  ),

  // === 愛心、慶祝與繽紛互動 ===
  '💖': () => (
    <>
      <path d="M32 52 C32 52 11 39 11 24 C11 16 17 11 24 11 C28 11 31 14 32 17 C33 14 36 11 40 11 C47 11 53 16 53 24 C53 39 32 52 32 52 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2.5" />
      <polygon points="46,11 48,16 53,18 48,20 46,25 44,20 39,18 44,16" fill="#facc15" />
      <ellipse cx="21" cy="21" rx="4" ry="2" transform="rotate(-30 21 21)" fill="#ffffff" />
    </>
  ),
  '💕': () => (
    <>
      <path d="M25 46 C25 46 11 36 11 26 C11 20 15 16 20 16 C23 16 25 18 25 20 C26 18 28 16 31 16 C36 16 40 20 40 26 C40 36 25 46 25 46 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2.2" />
      <path d="M43 34 C43 34 33 27 33 20 C33 16 36 13 39 13 C41 13 43 15 43 16.5 C43.5 15 45 13 47 13 C50 13 53 16 53 20 C53 27 43 34 43 34 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
    </>
  ),
  '💘': () => (
    <>
      <line x1="11" y1="51" x2="52" y2="12" stroke="#f59e0b" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M32 49 C32 49 14 37 14 25 C14 18 19 13 25 13 C28.5 13 31 15.5 32 18 C33 15.5 35.5 13 39 13 C45 13 50 18 50 25 C50 37 32 49 32 49 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.4" />
      <polygon points="48,10 54,10 52,16" fill="#facc15" />
    </>
  ),
  '💞': () => (
    <>
      <ellipse cx="32" cy="33" rx="23" ry="14" transform="rotate(-15 32 33)" fill="none" stroke="#facc15" strokeWidth="2.8" strokeDasharray="5 4" />
      <path d="M25 42 C25 42 14 34 14 26 C14 21 18 18 22 18 C24 18 25 20 25 21.5 C26 20 27 18 29 18 C33 18 37 21 37 26 C37 34 25 42 25 42 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
      <path d="M43 37 C43 37 34 30 34 23 C34 19 37 17 40 17 C41.5 17 43 18 43 19.5 C43.5 18 45 17 46.5 17 C49.5 17 52 19 52 23 C52 30 43 37 43 37 Z" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="2" />
    </>
  ),
  '❤️': () => (
    <>
      <path d="M32 51 C32 51 12 38 12 24 C12 16 18 12 24 12 C28 12 31 15 32 18 C33 15 36 12 40 12 C46 12 52 16 52 24 C52 38 32 51 32 51 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.4" />
      <ellipse cx="21.5" cy="21" rx="3.8" ry="2" transform="rotate(-30 21.5 21)" fill="#ffffff" />
    </>
  ),
  '♥': () => (
    <path d="M32 51 C32 51 12 38 12 24 C12 16 18 12 24 12 C28 12 31 15 32 18 C33 15 36 12 40 12 C46 12 52 16 52 24 C52 38 32 51 32 51 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.4" />
  ),
  '💔': () => (
    <>
      <path d="M32 51 C32 51 12 38 12 24 C12 16 18 12 24 12 C28 12 31 15 32 18 C33 15 36 12 40 12 C46 12 52 16 52 24 C52 38 32 51 32 51 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.4" />
      <polyline points="32,18 28,28 36,34 30,45" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  '🌸': () => (
    <>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="32"
          cy="18"
          rx="8"
          ry="11.5"
          transform={`rotate(${deg} 32 32)`}
          fill="#f472b6"
          stroke="#be185d"
          strokeWidth="2.2"
        />
      ))}
      <circle cx="32" cy="32" r="6.5" fill="#facc15" stroke="#b45309" strokeWidth="1.8" />
    </>
  ),
  '🌹': () => (
    <>
      <path d="M32 34 V54" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="25" cy="44" rx="6.2" ry="3.4" transform="rotate(-25 25 44)" fill="#22c55e" stroke="#15803d" strokeWidth="1.8" />
      <path d="M19 22 Q19 12 32 12 Q45 12 45 22 Q45 35 32 36 Q19 35 19 22 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.4" />
      <path d="M26 21 Q32 16 37 22 Q33 28 27 25" fill="none" stroke="#fda4af" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  '🎀': () => (
    <>
      <path d="M29 30 L12 18 Q10 30 14 38 L29 33 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M35 30 L52 18 Q54 30 50 38 L35 33 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2.3" strokeLinejoin="round" />
      <polygon points="28,34 18,52 26,49" fill="#f43f5e" stroke="#9f1239" strokeWidth="2" />
      <polygon points="36,34 46,52 38,49" fill="#f43f5e" stroke="#9f1239" strokeWidth="2" />
      <circle cx="32" cy="31" r="6" fill="#facc15" stroke="#b45309" strokeWidth="2.2" />
    </>
  ),
  '🎁': () => (
    <>
      <rect x="14" y="25" width="36" height="27" rx="5" fill="#e11d48" stroke="#881337" strokeWidth="2.5" />
      <rect x="11" y="19" width="42" height="9" rx="3" fill="#ec4899" stroke="#9d174d" strokeWidth="2.3" />
      <rect x="29" y="19" width="6" height="33" fill="#facc15" />
      <path d="M32 19 Q23 9 19 15 Q19 19 32 19 Q45 19 45 15 Q41 9 32 19 Z" fill="#facc15" stroke="#b45309" strokeWidth="2" />
    </>
  ),
  '🎈': () => (
    <>
      <path d="M32 42 Q34 49 29 55" fill="none" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="32" cy="26" rx="15" ry="17.5" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
      <ellipse cx="25" cy="20" rx="4" ry="6" transform="rotate(-20 25 20)" fill="#ffffff" opacity="0.65" />
    </>
  ),
  '🎉': () => (
    <>
      <polygon points="13,51 24,22 42,40" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="39" cy="18" r="3.4" fill="#ec4899" />
      <circle cx="49" cy="26" r="3.2" fill="#0ea5e9" />
      <circle cx="48" cy="14" r="2.8" fill="#22c55e" />
      <path d="M31 18 Q34 11 40 12" fill="none" stroke="#8b5cf6" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  '🎊': () => (
    <>
      <path d="M18 16 Q32 28 46 16 L40 42 Q32 48 24 42 Z" fill="#facc15" stroke="#b45309" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="20" cy="48" r="3.4" fill="#ec4899" />
      <circle cx="45" cy="48" r="3.4" fill="#0ea5e9" />
      <circle cx="32" cy="52" r="3.4" fill="#22c55e" />
    </>
  ),
  '🎶': () => (
    <>
      <path d="M23 43 V16 L46 12 V39" fill="none" stroke="#ec4899" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19" cy="44" r="5.8" fill="#f43f5e" stroke="#9f1239" strokeWidth="2" />
      <circle cx="42" cy="40" r="5.8" fill="#8b5cf6" stroke="#5b21b6" strokeWidth="2" />
    </>
  ),
  '🎵': () => (
    <>
      <path d="M28 44 V14 L44 19 V26 L28 21" fill="#4f46e5" stroke="#312e81" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="23" cy="45" r="6.2" fill="#6366f1" stroke="#312e81" strokeWidth="2.2" />
    </>
  ),
  '💌': () => (
    <>
      <rect x="11" y="18" width="42" height="29" rx="5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.6" />
      <polyline points="12,19 32,35 52,19" fill="none" stroke="#e11d48" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 39 C32 39 24.5 34 24.5 29 C24.5 26 26.8 24 29.5 24 C31 24 32 25.5 32 26.5 C32 25.5 33 24 34.5 24 C37.2 24 39.5 26 39.5 29 C39.5 34 32 39 32 39 Z" fill="#ef4444" />
    </>
  ),
  '🃏': () => (
    <>
      <rect x="16" y="10" width="32" height="44" rx="6" fill="#ec4899" stroke="#9d174d" strokeWidth="2.6" />
      <rect x="20" y="14" width="24" height="36" rx="4" fill="#ffffff" />
      <path d="M32 41 C32 41 21 33 21 26 C21 21 25 18 28.5 18 C30.5 18 32 20 32 21.5 C32 20 33.5 18 35.5 18 C39 18 43 21 43 26 C43 33 32 41 32 41 Z" fill="#ef4444" />
    </>
  ),
  '🔗': () => (
    <>
      <rect x="13" y="25" width="22" height="12" rx="6" transform="rotate(-35 24 31)" fill="none" stroke="#ec4899" strokeWidth="4.8" />
      <rect x="29" y="27" width="22" height="12" rx="6" transform="rotate(-35 40 33)" fill="none" stroke="#0ea5e9" strokeWidth="4.8" />
    </>
  ),
  '🫧': () => (
    <>
      <circle cx="27" cy="36" r="14" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.4" />
      <circle cx="44" cy="21" r="8" fill="#ec4899" stroke="#9d174d" strokeWidth="2.2" />
      <circle cx="46" cy="45" r="6" fill="#a855f7" stroke="#6b21a8" strokeWidth="2" />
      <ellipse cx="22" cy="30" rx="3.5" ry="2" transform="rotate(-35 22 30)" fill="#ffffff" />
    </>
  ),
  '🎮': () => (
    <>
      <rect x="10" y="20" width="44" height="24" rx="12" fill="#14b8a6" stroke="#0f766e" strokeWidth="2.5" />
      <path d="M21 27 V37 M16 32 H26" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="41" cy="28" r="2.6" fill="#ef4444" />
      <circle cx="47" cy="34" r="2.6" fill="#facc15" />
      <circle cx="38" cy="34" r="2.4" fill="#38bdf8" />
    </>
  ),
  '🧁': () => (
    <>
      <polygon points="18,34 46,34 41,52 23,52" fill="#e11d48" stroke="#881337" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M16 34 Q16 22 32 20 Q48 22 48 34 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2.4" />
      <path d="M22 25 Q24 14 32 14 Q40 14 42 25" fill="#f472b6" stroke="#9d174d" strokeWidth="2.2" />
      <circle cx="24" cy="28" r="1.8" fill="#facc15" />
      <circle cx="39" cy="28" r="1.8" fill="#38bdf8" />
      <circle cx="32" cy="11.5" r="4.2" fill="#ef4444" stroke="#991b1b" strokeWidth="1.8" />
    </>
  ),
  '🏰': () => (
    <>
      <rect x="14" y="28" width="36" height="24" rx="3" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="2.4" />
      <rect x="13" y="20" width="8" height="10" fill="#a78bfa" stroke="#4c1d95" strokeWidth="2" />
      <rect x="43" y="20" width="8" height="10" fill="#a78bfa" stroke="#4c1d95" strokeWidth="2" />
      <polygon points="24,28 32,12 40,28" fill="#ec4899" stroke="#9d174d" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M27 52 V41 Q32 36 37 41 V52 Z" fill="#facc15" stroke="#b45309" strokeWidth="2" />
    </>
  ),
  '📷': () => (
    <>
      <rect x="23" y="15" width="18" height="7" rx="2" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
      <rect x="12" y="20" width="40" height="28" rx="6" fill="#f43f5e" stroke="#9f1239" strokeWidth="2.5" />
      <circle cx="32" cy="34" r="9.5" fill="#ffffff" stroke="#9f1239" strokeWidth="2.3" />
      <circle cx="32" cy="34" r="5.2" fill="#0ea5e9" />
    </>
  ),
  '📸': () => (
    <>
      <rect x="12" y="21" width="40" height="27" rx="6" fill="#ec4899" stroke="#9d174d" strokeWidth="2.5" />
      <circle cx="32" cy="34" r="9" fill="#ffffff" stroke="#9d174d" strokeWidth="2.2" />
      <circle cx="32" cy="34" r="4.8" fill="#0ea5e9" />
      <polygon points="18,10 21,15 26,17 21,19 18,24 15,19 10,17 15,15" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
    </>
  ),
  '🎬': () => (
    <>
      <rect x="13" y="26" width="38" height="24" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2.4" />
      <rect x="13" y="16" width="38" height="10" rx="2" fill="#ec4899" stroke="#9d174d" strokeWidth="2.2" />
      <line x1="22" y1="16" x2="26" y2="26" stroke="#facc15" strokeWidth="3.2" />
      <line x1="34" y1="16" x2="38" y2="26" stroke="#38bdf8" strokeWidth="3.2" />
    </>
  ),
  '🎨': () => (
    <>
      <path d="M32 13 C18 13 11 23 11 33 C11 44 21 51 32 50 C37 50 38 45 36 42 C34 39 38 37 43 38 C49 39 53 34 53 27 C53 19 44 13 32 13 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" />
      <circle cx="23" cy="25" r="3.8" fill="#ef4444" />
      <circle cx="34" cy="21" r="3.8" fill="#facc15" />
      <circle cx="44" cy="27" r="3.8" fill="#0ea5e9" />
      <circle cx="21" cy="36" r="3.8" fill="#22c55e" />
    </>
  ),
  '🎯': () => (
    <>
      <circle cx="32" cy="32" r="21" fill="#ef4444" stroke="#991b1b" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="13.5" fill="#ffffff" />
      <circle cx="32" cy="32" r="6.8" fill="#ef4444" />
    </>
  ),
  '⚡': () => (
    <polygon points="36,10 17,34 31,34 27,54 47,29 33,29" fill="#facc15" stroke="#b45309" strokeWidth="2.4" strokeLinejoin="round" />
  ),
  '🌐': () => (
    <>
      <circle cx="32" cy="32" r="20" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.4" />
      <ellipse cx="32" cy="32" rx="9" ry="20" fill="none" stroke="#ffffff" strokeWidth="2.2" />
      <line x1="12" y1="32" x2="52" y2="32" stroke="#ffffff" strokeWidth="2.2" />
    </>
  ),
  '🔥': () => (
    <>
      <path d="M33 10 Q46 24 46 37 A14 14 0 1 1 18 37 Q18 26 26 20 Q26 27 31 28 Q30 18 33 10 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M32 30 Q39 36 39 43 A7 7 0 1 1 25 43 Q25 37 32 30 Z" fill="#facc15" />
    </>
  ),
  '💡': () => (
    <>
      <path d="M21 26 A11 11 0 1 1 43 26 Q43 34 38 38 V43 H26 V38 Q21 34 21 26 Z" fill="#facc15" stroke="#b45309" strokeWidth="2.4" />
      <rect x="26" y="45" width="12" height="6" rx="2" fill="#475569" />
    </>
  ),
  '✅': () => (
    <>
      <circle cx="32" cy="32" r="20" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
      <polyline points="22,33 29,40 43,24" fill="none" stroke="#ffffff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  '⚠️': () => (
    <>
      <polygon points="32,12 53,49 11,49" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="32" y1="25" x2="32" y2="37" stroke="#78350f" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="32" cy="43" r="2.4" fill="#78350f" />
    </>
  ),
  '🛠️': () => (
    <>
      <path d="M16 48 L42 22 M20 18 L46 44" stroke="#475569" strokeWidth="5.4" strokeLinecap="round" />
      <circle cx="44" cy="20" r="6.2" fill="#f97316" stroke="#9a3412" strokeWidth="2.2" />
    </>
  ),
  '💬': () => (
    <>
      <path d="M13 28 Q13 15 32 15 Q51 15 51 28 Q51 41 34 41 L22 50 L24 41 Q13 39 13 28 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="28" r="2.6" fill="#ffffff" />
      <circle cx="32" cy="28" r="2.6" fill="#facc15" />
      <circle cx="40" cy="28" r="2.6" fill="#ffffff" />
    </>
  ),
  '✍️': () => (
    <>
      <polygon points="15,49 19,37 42,14 50,22 27,45" fill="#facc15" stroke="#b45309" strokeWidth="2.3" strokeLinejoin="round" />
      <polygon points="39,17 42,14 50,22 47,25" fill="#ec4899" />
      <line x1="12" y1="51" x2="50" y2="51" stroke="#0ea5e9" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  '📱': () => (
    <>
      <rect x="20" y="10" width="24" height="44" rx="5" fill="#4f46e5" stroke="#312e81" strokeWidth="2.5" />
      <rect x="24" y="15" width="16" height="30" rx="2" fill="#38bdf8" />
      <circle cx="32" cy="30" r="4" fill="#facc15" />
      <circle cx="32" cy="49" r="2.2" fill="#ffffff" />
    </>
  ),
  '📅': () => (
    <>
      <rect x="13" y="16" width="38" height="36" rx="5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.5" />
      <rect x="13" y="16" width="38" height="11" rx="3" fill="#e11d48" stroke="#9f1239" strokeWidth="2" />
      <circle cx="24" cy="36" r="2.8" fill="#ec4899" />
      <circle cx="32" cy="36" r="2.8" fill="#0ea5e9" />
      <circle cx="40" cy="36" r="2.8" fill="#22c55e" />
    </>
  ),
  '✨': () => (
    <>
      <polygon points="27,10 31,23 44,27 31,31 27,44 23,31 10,27 23,23" fill="#facc15" stroke="#b45309" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="46,35 48,41 54,43 48,45 46,51 44,45 38,43 44,41" fill="#ec4899" stroke="#9d174d" strokeWidth="1.6" strokeLinejoin="round" />
    </>
  ),
  '🤫': () => (
    <>
      <circle cx="32" cy="32" r="19" fill="#facc15" stroke="#b45309" strokeWidth="2.4" />
      <circle cx="25" cy="27" r="2.6" fill="#0f172a" />
      <circle cx="39" cy="27" r="2.6" fill="#0f172a" />
      <rect x="29.5" y="31" width="5" height="16" rx="2.5" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
    </>
  ),
  '👇': () => (
    <path d="M26 14 H38 V34 H45 L32 50 L19 34 H26 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
  ),
  '👉': () => (
    <path d="M14 26 V38 H34 V45 L50 32 L34 19 V26 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
  ),
  '🧵': () => (
    <>
      <rect x="20" y="18" width="24" height="28" rx="3" fill="#ec4899" stroke="#9d174d" strokeWidth="2.3" />
      <rect x="17" y="13" width="30" height="6" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
      <rect x="17" y="45" width="30" height="6" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
      <line x1="21" y1="26" x2="43" y2="26" stroke="#fde047" strokeWidth="2.2" />
      <line x1="21" y1="34" x2="43" y2="34" stroke="#38bdf8" strokeWidth="2.2" />
    </>
  ),
  '📘': () => (
    <>
      <rect x="16" y="12" width="32" height="40" rx="5" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.4" />
      <rect x="23" y="21" width="18" height="8" rx="2" fill="#ffffff" />
      <line x1="23" y1="36" x2="41" y2="36" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  '🧗‍♂️': () => (
    <>
      <circle cx="32" cy="18" r="7" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
      <path d="M22 46 L27 29 L37 29 L42 46" fill="none" stroke="#0ea5e9" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  '⛩️': () => (
    <>
      <path d="M12 20 Q32 15 52 20" fill="none" stroke="#ef4444" strokeWidth="4.8" strokeLinecap="round" />
      <line x1="16" y1="28" x2="48" y2="28" stroke="#dc2626" strokeWidth="3.8" />
      <line x1="21" y1="20" x2="21" y2="50" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="43" y1="20" x2="43" y2="50" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="round" />
    </>
  ),
  '✈️': () => (
    <path d="M52 14 L12 30 L26 36 L30 50 L36 39 L48 45 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.4" strokeLinejoin="round" />
  ),
  '🎸': () => (
    <>
      <line x1="36" y1="28" x2="50" y2="14" stroke="#78350f" strokeWidth="4.4" strokeLinecap="round" />
      <ellipse cx="26" cy="39" rx="13" ry="11" transform="rotate(-35 26 39)" fill="#e11d48" stroke="#881337" strokeWidth="2.4" />
      <circle cx="27" cy="38" r="3.8" fill="#facc15" />
    </>
  ),
};
