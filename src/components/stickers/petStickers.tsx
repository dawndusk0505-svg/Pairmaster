import React from 'react';

type SvgRenderer = () => React.ReactNode;

const KawaiiFace = ({
  eyeY = 34,
  cheekY = 38,
  nose = 'pink',
  smile = true,
}: {
  eyeY?: number;
  cheekY?: number;
  nose?: 'pink' | 'brown' | 'red' | 'none';
  smile?: boolean;
}) => (
  <>
    <circle cx="24" cy={eyeY} r="3" fill="#1e1b2e" />
    <circle cx="40" cy={eyeY} r="3" fill="#1e1b2e" />
    <circle cx="23" cy={eyeY - 1} r="1.1" fill="#ffffff" />
    <circle cx="39" cy={eyeY - 1} r="1.1" fill="#ffffff" />
    <ellipse cx="18.8" cy={cheekY} rx="3.8" ry="2.3" fill="#f43f5e" />
    <ellipse cx="45.2" cy={cheekY} rx="3.8" ry="2.3" fill="#f43f5e" />
    {nose === 'pink' && <ellipse cx="32" cy={eyeY + 2.5} rx="2.6" ry="1.8" fill="#ec4899" />}
    {nose === 'brown' && <ellipse cx="32" cy={eyeY + 2.5} rx="2.7" ry="1.9" fill="#451a03" />}
    {nose === 'red' && <circle cx="32" cy={eyeY + 2.2} r="3.2" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />}
    {smile && (
      <path
        d={`M28 ${eyeY + 5.2} Q32 ${eyeY + 9} 36 ${eyeY + 5.2}`}
        fill="none"
        stroke="#271724"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    )}
  </>
);

export const PET_STICKERS: Record<string, SvgRenderer> = {
  '🐰': () => (
    <>
      <ellipse cx="22.5" cy="17" rx="6.2" ry="14" transform="rotate(-8 22.5 17)" fill="#f472b6" stroke="#be185d" strokeWidth="2.4" />
      <ellipse cx="41.5" cy="17" rx="6.2" ry="14" transform="rotate(8 41.5 17)" fill="#f472b6" stroke="#be185d" strokeWidth="2.4" />
      <ellipse cx="22.5" cy="17" rx="3" ry="9" transform="rotate(-8 22.5 17)" fill="#ffe4e6" />
      <ellipse cx="41.5" cy="17" rx="3" ry="9" transform="rotate(8 41.5 17)" fill="#ffe4e6" />
      <ellipse cx="32" cy="40" rx="19" ry="16" fill="#f9a8d4" stroke="#be185d" strokeWidth="2.5" />
      <ellipse cx="32" cy="44" rx="11" ry="8" fill="#fff1f2" />
      <KawaiiFace eyeY={37} cheekY={42} nose="pink" />
      <polygon points="26,53 32,50 32,56" fill="#0ea5e9" stroke="#0369a1" strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="38,53 32,50 32,56" fill="#0ea5e9" stroke="#0369a1" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="32" cy="53" r="2.3" fill="#facc15" />
    </>
  ),
  '🐱': () => (
    <>
      <path d="M16 32 L14 13 L29 24 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M48 32 L50 13 L35 24 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M17.5 28 L17 18 L26 24 Z" fill="#fb7185" />
      <path d="M46.5 28 L47 18 L38 24 Z" fill="#fb7185" />
      <ellipse cx="32" cy="39" rx="19" ry="16" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" />
      <ellipse cx="32" cy="44" rx="11" ry="8" fill="#fef3c7" />
      <path d="M27.5 24 L27.5 28.5 M32 23 L32 29 M36.5 24 L36.5 28.5" stroke="#c2410c" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 38 L17 39 M11 43 L17 42 M53 38 L47 39 M53 43 L47 42" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
      <KawaiiFace eyeY={37} cheekY={42} nose="pink" />
      <path d="M22 52 Q32 56 42 52" fill="none" stroke="#10b981" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="32" cy="54.5" r="3" fill="#fde047" stroke="#b45309" strokeWidth="1.3" />
    </>
  ),
  '🐕': () => (
    <>
      <path d="M16 28 L13 13 L27 22 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M48 28 L51 13 L37 22 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="2.3" strokeLinejoin="round" />
      <ellipse cx="32" cy="39" rx="19" ry="16.5" fill="#f59e0b" stroke="#9a3412" strokeWidth="2.5" />
      <ellipse cx="32" cy="45.5" rx="13.5" ry="9.5" fill="#fef3c7" />
      <circle cx="24" cy="29.5" r="2.4" fill="#fef3c7" />
      <circle cx="40" cy="29.5" r="2.4" fill="#fef3c7" />
      <KawaiiFace eyeY={35} cheekY={41} nose="brown" />
      <path d="M23 53 Q32 57 41 53" fill="none" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
  '🐶': () => (
    <>
      <ellipse cx="13.5" cy="36" rx="6.8" ry="12.5" transform="rotate(14 13.5 36)" fill="#b45309" stroke="#78350f" strokeWidth="2.3" />
      <ellipse cx="50.5" cy="36" rx="6.8" ry="12.5" transform="rotate(-14 50.5 36)" fill="#b45309" stroke="#78350f" strokeWidth="2.3" />
      <ellipse cx="32" cy="37" rx="17" ry="16.5" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5" />
      <ellipse cx="32" cy="43" rx="10.5" ry="7.5" fill="#fffbeb" />
      <KawaiiFace eyeY={34} cheekY={39} nose="brown" />
      <rect x="24" y="51" width="16" height="4.5" rx="2.2" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1.2" />
    </>
  ),
  '🐻': () => (
    <>
      <circle cx="16.5" cy="20.5" r="7.2" fill="#d97706" stroke="#78350f" strokeWidth="2.3" />
      <circle cx="47.5" cy="20.5" r="7.2" fill="#d97706" stroke="#78350f" strokeWidth="2.3" />
      <circle cx="16.5" cy="20.5" r="3.6" fill="#fde68a" />
      <circle cx="47.5" cy="20.5" r="3.6" fill="#fde68a" />
      <ellipse cx="32" cy="38" rx="19" ry="17" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
      <ellipse cx="32" cy="43.5" rx="9" ry="6.8" fill="#fef3c7" />
      <KawaiiFace eyeY={34} cheekY={40} nose="brown" />
      <polygon points="26,53 32,50 32,56" fill="#ef4444" />
      <polygon points="38,53 32,50 32,56" fill="#ef4444" />
    </>
  ),
  '🐼': () => (
    <>
      <circle cx="16.5" cy="19.5" r="7" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="47.5" cy="19.5" r="7" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
      <ellipse cx="32" cy="38" rx="19" ry="16.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
      <ellipse cx="23.5" cy="35" rx="5.5" ry="6.2" transform="rotate(-18 23.5 35)" fill="#1e293b" />
      <ellipse cx="40.5" cy="35" rx="5.5" ry="6.2" transform="rotate(18 40.5 35)" fill="#1e293b" />
      <circle cx="24" cy="34.5" r="2" fill="#ffffff" />
      <circle cx="40" cy="34.5" r="2" fill="#ffffff" />
      <ellipse cx="17.5" cy="43" rx="3.8" ry="2.2" fill="#fb7185" />
      <ellipse cx="46.5" cy="43" rx="3.8" ry="2.2" fill="#fb7185" />
      <ellipse cx="32" cy="40" rx="2.9" ry="1.9" fill="#0f172a" />
      <path d="M28.5 44 Q32 47.5 35.5 44" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M47 49 L55 34" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="52" cy="38" rx="4.5" ry="2.2" transform="rotate(-30 52 38)" fill="#22c55e" />
    </>
  ),
  '🦊': () => (
    <>
      <path d="M14 33 L12 12 L28 23 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M50 33 L52 12 L36 23 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M16 27 L15 16 L24 22 Z" fill="#fef08a" />
      <path d="M48 27 L49 16 L40 22 Z" fill="#fef08a" />
      <ellipse cx="32" cy="39" rx="19.5" ry="16" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
      <path d="M13 38 Q22 36 32 52 Q42 36 51 38 Q48 54 32 55 Q16 54 13 38 Z" fill="#fffbeb" />
      <KawaiiFace eyeY={35} cheekY={41} nose="brown" />
    </>
  ),
  '🐧': () => (
    <>
      <ellipse cx="32" cy="36" rx="18.5" ry="20" fill="#4338ca" stroke="#1e1b4b" strokeWidth="2.5" />
      <path d="M17 39 Q17 24 25 24 Q32 28 32 28 Q32 28 39 24 Q47 24 47 39 Q47 54 32 54 Q17 54 17 39 Z" fill="#ffffff" />
      <KawaiiFace eyeY={33} cheekY={38} nose="none" smile={false} />
      <polygon points="27.5,38.5 36.5,38.5 32,44.5" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M18 49 Q32 54 46 49" fill="none" stroke="#ef4444" strokeWidth="4.2" strokeLinecap="round" />
    </>
  ),
  '🐥': () => (
    <>
      <path d="M28 15 Q32 7 36 14 Q40 9 39 17" fill="#facc15" stroke="#b45309" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="32" cy="37" rx="18" ry="17.5" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
      <ellipse cx="14" cy="39" rx="4.5" ry="6.5" transform="rotate(15 14 39)" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
      <ellipse cx="50" cy="39" rx="4.5" ry="6.5" transform="rotate(-15 50 39)" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
      <KawaiiFace eyeY={34} cheekY={39} nose="none" smile={false} />
      <ellipse cx="32" cy="39" rx="4.2" ry="2.8" fill="#f97316" stroke="#c2410c" strokeWidth="1.4" />
    </>
  ),
  '🐸': () => (
    <>
      <circle cx="20.5" cy="21.5" r="7.8" fill="#22c55e" stroke="#15803d" strokeWidth="2.4" />
      <circle cx="43.5" cy="21.5" r="7.8" fill="#22c55e" stroke="#15803d" strokeWidth="2.4" />
      <ellipse cx="32" cy="39" rx="20" ry="15.5" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" />
      <ellipse cx="32" cy="45.5" rx="13.5" ry="8" fill="#fef08a" />
      <circle cx="20.5" cy="21.5" r="3.4" fill="#0f172a" />
      <circle cx="43.5" cy="21.5" r="3.4" fill="#0f172a" />
      <circle cx="19.5" cy="20.4" r="1.2" fill="#ffffff" />
      <circle cx="42.5" cy="20.4" r="1.2" fill="#ffffff" />
      <ellipse cx="17.5" cy="39" rx="3.8" ry="2.4" fill="#f43f5e" />
      <ellipse cx="46.5" cy="39" rx="3.8" ry="2.4" fill="#f43f5e" />
      <path d="M25 38 Q32 43.5 39 38" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
      <polygon points="27,23 29,15 32,20 35,15 37,23" fill="#facc15" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),
  '🐑': () => (
    <>
      <ellipse cx="14.5" cy="33" rx="6.2" ry="4" transform="rotate(-15 14.5 33)" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
      <ellipse cx="49.5" cy="33" rx="6.2" ry="4" transform="rotate(15 49.5 33)" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
      <circle cx="22" cy="21.5" r="9.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
      <circle cx="42" cy="21.5" r="9.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
      <circle cx="32" cy="17.5" r="10.2" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
      <circle cx="17.5" cy="39" r="9.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
      <circle cx="46.5" cy="39" r="9.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
      <circle cx="32" cy="44" r="11" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
      <ellipse cx="32" cy="37" rx="13.5" ry="11.5" fill="#fb7185" stroke="#be123c" strokeWidth="2.2" />
      <KawaiiFace eyeY={35} cheekY={40} nose="pink" />
    </>
  ),
  '🦕': () => (
    <>
      <path d="M18 47 Q13 30 22 18 Q28 11 36 14 Q42 17 41 26 L46 31 Q52 38 49 48 Q45 54 33 54 Q21 54 18 47 Z" fill="#14b8a6" stroke="#0f766e" strokeWidth="2.5" />
      <circle cx="24.5" cy="14" r="2.8" fill="#facc15" stroke="#b45309" strokeWidth="1" />
      <circle cx="18.5" cy="22" r="2.8" fill="#f43f5e" stroke="#9f1239" strokeWidth="1" />
      <circle cx="16.5" cy="31" r="2.8" fill="#38bdf8" stroke="#0369a1" strokeWidth="1" />
      <circle cx="32" cy="22" r="2.8" fill="#0f172a" />
      <circle cx="31.2" cy="21" r="1" fill="#ffffff" />
      <ellipse cx="36" cy="26.5" rx="3.2" ry="2" fill="#f43f5e" />
      <path d="M27 27.5 Q31 30.5 34 27.5" fill="none" stroke="#042f2e" strokeWidth="2.1" strokeLinecap="round" />
    </>
  ),
  '🐢': () => (
    <>
      <circle cx="48" cy="35" r="7.8" fill="#4ade80" stroke="#15803d" strokeWidth="2.3" />
      <ellipse cx="29" cy="39" rx="16.5" ry="13.5" fill="#10b981" stroke="#065f46" strokeWidth="2.5" />
      <path d="M19 36 L29 30 L39 36 L34 46 L24 46 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
      <ellipse cx="21" cy="51" rx="4.6" ry="3.2" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
      <ellipse cx="37" cy="51" rx="4.6" ry="3.2" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
      <circle cx="50" cy="33" r="2.3" fill="#0f172a" />
      <ellipse cx="48" cy="37.5" rx="2.6" ry="1.6" fill="#f43f5e" />
    </>
  ),
  '🐳': () => (
    <>
      <path d="M31 19 Q27 10 20 12 M33 19 Q37 10 44 12" fill="none" stroke="#06b6d4" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M14 40 Q14 23 32 23 Q50 23 50 38 Q50 48 56 44 Q55 52 46 51 Q39 53 32 53 Q14 53 14 40 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
      <ellipse cx="31" cy="47.5" rx="13" ry="5" fill="#e0f2fe" />
      <KawaiiFace eyeY={37} cheekY={41} nose="none" />
      <circle cx="20" cy="12" r="2.2" fill="#38bdf8" />
      <circle cx="44" cy="12" r="2.2" fill="#38bdf8" />
    </>
  ),
  '🦭': () => (
    <>
      <ellipse cx="32" cy="40" rx="19" ry="15.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
      <ellipse cx="32" cy="44.5" rx="10" ry="6" fill="#e0f2fe" />
      <path d="M14 43 L20 42 M14 47 L20 45 M50 43 L44 42 M50 47 L44 45" stroke="#0c4a6e" strokeWidth="2" strokeLinecap="round" />
      <KawaiiFace eyeY={36} cheekY={41} nose="brown" />
      <polygon points="32,14 34,19 39,20 35,23 36,28 32,25 28,28 29,23 25,20 30,19" fill="#facc15" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),
  '🐘': () => (
    <>
      <ellipse cx="14" cy="34" rx="9.2" ry="13.2" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2.4" />
      <ellipse cx="50" cy="34" rx="9.2" ry="13.2" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2.4" />
      <ellipse cx="14" cy="34" rx="5" ry="8" fill="#f472b6" />
      <ellipse cx="50" cy="34" rx="5" ry="8" fill="#f472b6" />
      <ellipse cx="32" cy="35" rx="15" ry="14.5" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2.5" />
      <path d="M29 38 Q29 52 38 51 Q41 50 39 46" fill="none" stroke="#1d4ed8" strokeWidth="5" strokeLinecap="round" />
      <KawaiiFace eyeY={32} cheekY={37} nose="none" smile={false} />
      <polygon points="27,21 29,14 32,18 35,14 37,21" fill="#facc15" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),
  '🦔': () => (
    <>
      <path d="M13 38 L10 28 L19 25 L21 15 L31 19 L40 14 L44 24 L53 26 L51 37 Q52 52 32 52 Q12 52 13 38 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.4" strokeLinejoin="round" />
      <ellipse cx="32" cy="41" rx="14.5" ry="11.5" fill="#fdba74" stroke="#c2410c" strokeWidth="2.2" />
      <KawaiiFace eyeY={39} cheekY={43} nose="brown" />
      <circle cx="43" cy="18" r="4" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
    </>
  ),
  '🦄': () => (
    <>
      <polygon points="32,7 26.5,24 37.5,24" fill="#facc15" stroke="#b45309" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M17 29 L14 15 L25 23 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
      <path d="M47 29 L50 15 L39 23 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
      <ellipse cx="32" cy="39" rx="18" ry="15.5" fill="#e879f9" stroke="#86198f" strokeWidth="2.5" />
      <path d="M20 25 Q26 21 32 25" fill="none" stroke="#38bdf8" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M32 25 Q38 21 44 25" fill="none" stroke="#facc15" strokeWidth="4.2" strokeLinecap="round" />
      <KawaiiFace eyeY={37} cheekY={42} nose="pink" />
    </>
  ),
  '🦌': () => (
    <>
      <path d="M23 23 L17 10 M19 17 L12 15 M41 23 L47 10 M45 17 L52 15" fill="none" stroke="#78350f" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="32" cy="39" rx="17" ry="15" fill="#d97706" stroke="#78350f" strokeWidth="2.4" />
      <ellipse cx="32" cy="45" rx="9.5" ry="6.5" fill="#fef3c7" />
      <KawaiiFace eyeY={36} cheekY={41} nose="red" />
    </>
  ),
  '🐿️': () => (
    <>
      <path d="M43 49 Q57 44 55 26 Q53 16 44 21 Q40 26 42 38" fill="#c2410c" stroke="#7c2d12" strokeWidth="2.4" />
      <circle cx="21" cy="21" r="5.2" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
      <circle cx="39" cy="21" r="5.2" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
      <ellipse cx="30" cy="38" rx="16" ry="15" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" />
      <ellipse cx="30" cy="43" rx="9" ry="6.5" fill="#fef3c7" />
      <KawaiiFace eyeY={35} cheekY={40} nose="brown" />
    </>
  ),
  '🪼': () => (
    <>
      <path d="M21 38 Q19 48 22 54" fill="none" stroke="#ec4899" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M28 39 Q27 49 30 55" fill="none" stroke="#06b6d4" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M36 39 Q37 49 34 55" fill="none" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M43 38 Q45 48 42 54" fill="none" stroke="#a855f7" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M14 35 Q14 14 32 14 Q50 14 50 35 Q50 40 32 40 Q14 40 14 35 Z" fill="#8b5cf6" stroke="#5b21b6" strokeWidth="2.5" />
      <KawaiiFace eyeY={28} cheekY={33} nose="none" />
    </>
  ),
  '🦁': () => (
    <>
      <circle cx="32" cy="35" r="21" fill="#ea580c" stroke="#9a3412" strokeWidth="2.6" strokeDasharray="7 3" />
      <circle cx="32" cy="36" r="14.5" fill="#facc15" stroke="#b45309" strokeWidth="2.3" />
      <KawaiiFace eyeY={34} cheekY={39} nose="brown" />
    </>
  ),
  '🦉': () => (
    <>
      <path d="M16 24 L13 13 L25 20 Z M48 24 L51 13 L39 20 Z" fill="#4f46e5" stroke="#312e81" strokeWidth="2.2" strokeLinejoin="round" />
      <ellipse cx="32" cy="37" rx="18" ry="18" fill="#6366f1" stroke="#312e81" strokeWidth="2.5" />
      <ellipse cx="32" cy="46" rx="11" ry="8" fill="#c7d2fe" />
      <circle cx="24" cy="32" r="6.8" fill="#ffffff" stroke="#312e81" strokeWidth="2" />
      <circle cx="40" cy="32" r="6.8" fill="#ffffff" stroke="#312e81" strokeWidth="2" />
      <circle cx="24" cy="32" r="3" fill="#0f172a" />
      <circle cx="40" cy="32" r="3" fill="#0f172a" />
      <polygon points="28.5,37 35.5,37 32,42.5" fill="#f59e0b" stroke="#b45309" strokeWidth="1.4" />
    </>
  ),
  '🦦': () => (
    <>
      <circle cx="17" cy="24" r="5.2" fill="#92400e" stroke="#451a03" strokeWidth="2" />
      <circle cx="47" cy="24" r="5.2" fill="#92400e" stroke="#451a03" strokeWidth="2" />
      <ellipse cx="32" cy="38" rx="18" ry="16" fill="#d97706" stroke="#78350f" strokeWidth="2.4" />
      <ellipse cx="32" cy="40" rx="13" ry="10" fill="#fde68a" />
      <KawaiiFace eyeY={34} cheekY={39} nose="brown" />
    </>
  ),
  '🐨': () => (
    <>
      <circle cx="14" cy="30" r="8.8" fill="#64748b" stroke="#334155" strokeWidth="2.3" />
      <circle cx="50" cy="30" r="8.8" fill="#64748b" stroke="#334155" strokeWidth="2.3" />
      <circle cx="14" cy="30" r="4.2" fill="#fb7185" />
      <circle cx="50" cy="30" r="4.2" fill="#fb7185" />
      <ellipse cx="32" cy="37" rx="16.5" ry="15.5" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
      <KawaiiFace eyeY={34} cheekY={39} nose="none" smile={false} />
      <ellipse cx="32" cy="37.5" rx="3.6" ry="5.2" fill="#1e293b" />
      <ellipse cx="46" cy="49" rx="5" ry="2.6" transform="rotate(-25 46 49)" fill="#22c55e" stroke="#15803d" strokeWidth="1.4" />
    </>
  ),
  '🐹': () => (
    <>
      <circle cx="18" cy="21" r="6" fill="#f97316" stroke="#c2410c" strokeWidth="2.2" />
      <circle cx="46" cy="21" r="6" fill="#f97316" stroke="#c2410c" strokeWidth="2.2" />
      <ellipse cx="32" cy="38" rx="19" ry="16.5" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" />
      <ellipse cx="32" cy="44.5" rx="12" ry="9" fill="#fff7ed" />
      <KawaiiFace eyeY={35} cheekY={40} nose="pink" />
    </>
  ),
  '🦫': () => (
    <>
      <circle cx="18" cy="23" r="4.8" fill="#92400e" stroke="#451a03" strokeWidth="2" />
      <circle cx="46" cy="23" r="4.8" fill="#92400e" stroke="#451a03" strokeWidth="2" />
      <ellipse cx="32" cy="39" rx="19" ry="15.5" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
      <ellipse cx="32" cy="44" rx="9" ry="5.5" fill="#fde68a" />
      <ellipse cx="32" cy="21.5" rx="6.5" ry="3.8" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
      <KawaiiFace eyeY={35} cheekY={40} nose="brown" />
    </>
  ),
  '🦙': () => (
    <>
      <ellipse cx="23" cy="17" rx="4.5" ry="10.2" fill="#fb7185" stroke="#be123c" strokeWidth="2.2" />
      <ellipse cx="41" cy="17" rx="4.5" ry="10.2" fill="#fb7185" stroke="#be123c" strokeWidth="2.2" />
      <ellipse cx="32" cy="38" rx="17" ry="16" fill="#fde047" stroke="#ca8a04" strokeWidth="2.4" />
      <ellipse cx="32" cy="43" rx="9.5" ry="6.8" fill="#fffbeb" />
      <KawaiiFace eyeY={35} cheekY={40} nose="pink" />
      <path d="M21 52 Q32 56 43 52" fill="none" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  '🐬': () => (
    <>
      <path d="M14 42 Q18 22 36 21 Q48 20 53 31 Q46 33 44 37 Q51 44 43 49 Q34 52 24 46 Q17 50 14 42 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="38" cy="29" r="2.5" fill="#0f172a" />
      <ellipse cx="34" cy="33" rx="2.8" ry="1.6" fill="#f43f5e" />
      <circle cx="48" cy="17" r="2.5" fill="#facc15" />
    </>
  ),
  '🦝': () => (
    <>
      <path d="M15 28 L13 13 L26 22 Z M49 28 L51 13 L38 22 Z" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="2.2" />
      <ellipse cx="32" cy="38" rx="18.5" ry="15.5" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
      <ellipse cx="23" cy="35" rx="6.2" ry="4.8" fill="#1e293b" />
      <ellipse cx="41" cy="35" rx="6.2" ry="4.8" fill="#1e293b" />
      <circle cx="23.5" cy="35" r="2" fill="#ffffff" />
      <circle cx="40.5" cy="35" r="2" fill="#ffffff" />
      <ellipse cx="32" cy="41" rx="2.8" ry="1.9" fill="#0f172a" />
      <ellipse cx="18" cy="42" rx="3.3" ry="2" fill="#f43f5e" />
      <ellipse cx="46" cy="42" rx="3.3" ry="2" fill="#f43f5e" />
    </>
  ),
  '🐾': () => (
    <>
      <ellipse cx="17" cy="24" rx="5.2" ry="6.8" transform="rotate(-15 17 24)" fill="#ec4899" stroke="#9d174d" strokeWidth="2.2" />
      <ellipse cx="32" cy="18" rx="5.4" ry="7" fill="#f59e0b" stroke="#b45309" strokeWidth="2.2" />
      <ellipse cx="47" cy="24" rx="5.2" ry="6.8" transform="rotate(15 47 24)" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
      <path d="M18 42 Q18 31 32 31 Q46 31 46 42 Q46 52 32 51 Q18 52 18 42 Z" fill="#f43f5e" stroke="#9f1239" strokeWidth="2.5" />
      <ellipse cx="32" cy="41.5" rx="7" ry="5" fill="#fde047" />
    </>
  ),
  '🩵': () => (
    <>
      <path d="M32 52 C32 52 11 39 11 24 C11 16 17 11 24 11 C28 11 31 14 32 17 C33 14 36 11 40 11 C47 11 53 16 53 24 C53 39 32 52 32 52 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" />
      <ellipse cx="22" cy="21" rx="4.5" ry="2.2" transform="rotate(-30 22 21)" fill="#ffffff" />
      <circle cx="44" cy="14" r="2.5" fill="#facc15" />
    </>
  ),
};
