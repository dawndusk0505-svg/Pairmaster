import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Trophy,
  Clock,
  Heart,
  Coins,
  Cloud,
  Pause,
  Play,
  Sparkles,
  Flame,
  Snowflake,
  Zap,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CANDY_SPIRIT_ITEMS } from '../../data/matchThemes';
import { soundFx } from '../../utils/audio';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useKingdomProgress } from '../../hooks/useKingdomProgress';
import { CandySticker } from '../CandyStickers';

export interface CandySliceGameProps {
  isActiveTab?: boolean;
  isFullscreen?: boolean;
  onOpenMyRecords?: () => void;
}

type SliceModeId = 'classic3' | 'arcade60' | 'zen90';
type BladeStyleId = 'peach' | 'gold' | 'mint' | 'rainbow';
type GamePhase = 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface SliceModeConfig {
  id: SliceModeId;
  label: string;
  badge: string;
  desc: string;
  durationSec: number | null;
  maxLives: number | null;
  allowBombs: boolean;
  oneStarScore: number;
  twoStarScore: number;
  threeStarScore: number;
}

const SLICE_MODES: SliceModeConfig[] = [
  {
    id: 'classic3',
    label: '經典 3 命',
    badge: '避炸彈 · 3❤️',
    desc: '切開飛起嘅水果與糖果精靈！漏切 3 次或誤切黑糖炸彈就會結束～',
    durationSec: null,
    maxLives: 3,
    allowBombs: true,
    oneStarScore: 120,
    twoStarScore: 300,
    threeStarScore: 550,
  },
  {
    id: 'arcade60',
    label: '60 秒狂飆',
    badge: '限時 60s · 狂切',
    desc: '60 秒無限連切！漏切唔扣命，誤切炸彈只會扣 30 分，盡情觸發 Fever 狂熱！',
    durationSec: 60,
    maxLives: null,
    allowBombs: true,
    oneStarScore: 180,
    twoStarScore: 400,
    threeStarScore: 700,
  },
  {
    id: 'zen90',
    label: '90 秒禪切',
    badge: '零炸彈 · 90s',
    desc: '全場無炸彈亦唔會扣命，最適合練習多刀連切 Combo 同輕鬆賺星幣！',
    durationSec: 90,
    maxLives: null,
    allowBombs: false,
    oneStarScore: 220,
    twoStarScore: 480,
    threeStarScore: 820,
  },
];

interface BladeStyleMeta {
  id: BladeStyleId;
  label: string;
  coreColor: string;
  glowColor: string;
  swatchClass: string;
}

const BLADE_STYLES: BladeStyleMeta[] = [
  {
    id: 'peach',
    label: '蜜桃粉光',
    coreColor: '#ffffff',
    glowColor: '#ec4899',
    swatchClass: 'from-pink-400 to-rose-500',
  },
  {
    id: 'gold',
    label: '星願金刃',
    coreColor: '#fefce8',
    glowColor: '#f59e0b',
    swatchClass: 'from-amber-300 to-orange-500',
  },
  {
    id: 'mint',
    label: '薄荷冰刃',
    coreColor: '#ecfeff',
    glowColor: '#06b6d4',
    swatchClass: 'from-teal-300 to-sky-500',
  },
  {
    id: 'rainbow',
    label: '極光幻彩',
    coreColor: '#ffffff',
    glowColor: '#a855f7',
    swatchClass: 'from-pink-400 via-amber-300 to-violet-500',
  },
];

type TargetKind =
  | 'watermelon'
  | 'strawberry'
  | 'orange'
  | 'peach'
  | 'kiwi'
  | 'grape'
  | 'spirit'
  | 'fever'
  | 'freeze'
  | 'bomb';

interface FruitKindSpec {
  kind: Exclude<TargetKind, 'spirit' | 'fever' | 'freeze' | 'bomb'>;
  name: string;
  outerHex: string;
  innerHex: string;
  juiceHex: string;
  radius: number;
  points: number;
}

const FRUIT_SPECS: FruitKindSpec[] = [
  {
    kind: 'watermelon',
    name: '紅西瓜',
    outerHex: '#15803d',
    innerHex: '#ef4444',
    juiceHex: '#f43f5e',
    radius: 39,
    points: 12,
  },
  {
    kind: 'strawberry',
    name: '士多啤梨',
    outerHex: '#e11d48',
    innerHex: '#fda4af',
    juiceHex: '#fb7185',
    radius: 31,
    points: 10,
  },
  {
    kind: 'orange',
    name: '香橙',
    outerHex: '#ea580c',
    innerHex: '#fdba74',
    juiceHex: '#fb923c',
    radius: 34,
    points: 10,
  },
  {
    kind: 'peach',
    name: '粉蜜桃',
    outerHex: '#f472b6',
    innerHex: '#fbcfe8',
    juiceHex: '#f9a8d4',
    radius: 35,
    points: 12,
  },
  {
    kind: 'kiwi',
    name: '奇異果',
    outerHex: '#854d0e',
    innerHex: '#84cc16',
    juiceHex: '#a3e635',
    radius: 32,
    points: 11,
  },
  {
    kind: 'grape',
    name: '紫提子',
    outerHex: '#6d28d9',
    innerHex: '#c4b5fd',
    juiceHex: '#a78bfa',
    radius: 32,
    points: 11,
  },
];

interface ActiveTarget {
  id: number;
  kind: TargetKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rot: number;
  rotVel: number;
  points: number;
  outerHex: string;
  innerHex: string;
  juiceHex: string;
  spiritId?: string;
  fromFever?: boolean;
  sliced: boolean;
}

interface SlicedHalf {
  kind: TargetKind;
  side: -1 | 1;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotVel: number;
  sliceAngle: number;
  radius: number;
  outerHex: string;
  innerHex: string;
  juiceHex: string;
  spiritId?: string;
  alpha: number;
}

interface JuiceSplatter {
  x: number;
  y: number;
  radius: number;
  color: string;
  alpha: number;
  blobs: Array<{ dx: number; dy: number; r: number }>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
}

interface FloatingBanner {
  x: number;
  y: number;
  vy: number;
  text: string;
  subtext?: string;
  color: string;
  scale: number;
  age: number;
  duration: number;
}

interface BladePoint {
  x: number;
  y: number;
  t: number;
}

const LOGICAL_W = 560;
const LOGICAL_H = 640;
const GRAVITY = 880; // px / s^2 in logical canvas units

function distPointToSegmentSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) {
    const ox = px - x1;
    const oy = py - y1;
    return ox * ox + oy * oy;
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  const ox = px - projX;
  const oy = py - projY;
  return ox * ox + oy * oy;
}

export const CandySliceGame: React.FC<CandySliceGameProps> = ({
  isActiveTab = true,
  isFullscreen = false,
  onOpenMyRecords,
}) => {
  const { getCloudHighScore, getPublicStageBest, saveGameScore } = useFirebase();
  const { progress, earnCoins, unlockCardFree } = useKingdomProgress();

  const [modeId, setModeId] = useState<SliceModeId>('classic3');
  const [bladeStyleId, setBladeStyleId] = useState<BladeStyleId>('peach');
  const [phase, setPhase] = useState<GamePhase>('READY');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [livesLeft, setLivesLeft] = useState(3);
  const [timeLeftSec, setTimeLeftSec] = useState(60);
  const [slicedCount, setSlicedCount] = useState(0);
  const [maxCombo, setMaxCombo] = useState(1);
  const [feverLeftSec, setFeverLeftSec] = useState(0);
  const [freezeLeftSec, setFreezeLeftSec] = useState(0);
  const [endReason, setEndReason] = useState<'bomb' | 'lives' | 'time'>('time');
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [bonusCardName, setBonusCardName] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'cloud' | 'anonymous' | 'local' | null>(null);
  const [isMuted, setIsMuted] = useState(() => soundFx.getIsMuted());

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spriteMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const mountedRef = useRef(true);

  // Mutable simulation refs for crisp 60fps loop without React re-render overhead
  const phaseRef = useRef<GamePhase>('READY');
  const modeRef = useRef<SliceModeConfig>(SLICE_MODES[0]);
  const bladeStyleRef = useRef<BladeStyleMeta>(BLADE_STYLES[0]);
  const targetsRef = useRef<ActiveTarget[]>([]);
  const halvesRef = useRef<SlicedHalf[]>([]);
  const splattersRef = useRef<JuiceSplatter[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const bannersRef = useRef<FloatingBanner[]>([]);
  const bladePointsRef = useRef<BladePoint[]>([]);
  const isPointerDownRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);

  const nextTargetIdRef = useRef(1);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const timeLeftRef = useRef(60);
  const elapsedRef = useRef(0);
  const slicedCountRef = useRef(0);
  const maxComboRef = useRef(1);
  const waveCooldownRef = useRef(0.6);
  const feverTimerRef = useRef(0);
  const feverFountainCooldownRef = useRef(0);
  const freezeTimerRef = useRef(0);
  const screenShakeRef = useRef(0);
  const flashAlphaRef = useRef(0);
  const flashColorRef = useRef('#ffffff');

  // Combo burst grouping window
  const comboCountRef = useRef(0);
  const comboWindowRef = useRef(0);

  const activeMode = SLICE_MODES.find((m) => m.id === modeId) || SLICE_MODES[0];
  modeRef.current = activeMode;
  bladeStyleRef.current = BLADE_STYLES.find((b) => b.id === bladeStyleId) || BLADE_STYLES[0];

  useEffect(() => {
    mountedRef.current = true;
    const unsub = soundFx.subscribe(setIsMuted);
    // Preload a vibrant subset of Spirit images for Candy Spirit Bonus Orbs
    CANDY_SPIRIT_ITEMS.slice(0, 16).forEach((sp) => {
      if (sp.imageUrl && !spriteMapRef.current.has(sp.id)) {
        const img = new Image();
        img.src = sp.imageUrl;
        spriteMapRef.current.set(sp.id, img);
      }
    });
    return () => {
      mountedRef.current = false;
      unsub();
    };
  }, []);

  // Load local + cloud best for selected mode
  useEffect(() => {
    const localKey = `pairmaster_slice_high_${modeId}_candy-slice`;
    let localBest = 0;
    try {
      localBest = parseInt(localStorage.getItem(localKey) || '0', 10) || 0;
    } catch {
      localBest = 0;
    }
    const cloudBest = getCloudHighScore('slice', modeId, 'candy-slice');
    setHighScore(Math.max(localBest, cloudBest));
  }, [getCloudHighScore, modeId]);

  const publicBest = getPublicStageBest('slice', modeId, 'candy-slice');

  // Lock native browser touch scroll / pull-to-refresh on canvas so mobile slicing never exits fullscreen
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blockTouchGesture = (e: TouchEvent) => {
      if (e.touches.length <= 2 && e.cancelable) {
        e.preventDefault();
      }
    };
    canvas.addEventListener('touchstart', blockTouchGesture, { passive: false });
    canvas.addEventListener('touchmove', blockTouchGesture, { passive: false });
    return () => {
      canvas.removeEventListener('touchstart', blockTouchGesture);
      canvas.removeEventListener('touchmove', blockTouchGesture);
    };
  }, []);

  const resetSimulationRefs = useCallback((cfg: SliceModeConfig) => {
    targetsRef.current = [];
    halvesRef.current = [];
    splattersRef.current = [];
    particlesRef.current = [];
    bannersRef.current = [];
    bladePointsRef.current = [];
    isPointerDownRef.current = false;
    activePointerIdRef.current = null;

    scoreRef.current = 0;
    livesRef.current = cfg.maxLives ?? 3;
    timeLeftRef.current = cfg.durationSec ?? 0;
    elapsedRef.current = 0;
    slicedCountRef.current = 0;
    maxComboRef.current = 1;
    waveCooldownRef.current = 0.35;
    feverTimerRef.current = 0;
    feverFountainCooldownRef.current = 0;
    freezeTimerRef.current = 0;
    screenShakeRef.current = 0;
    flashAlphaRef.current = 0;
    comboCountRef.current = 0;
    comboWindowRef.current = 0;

    setScore(0);
    setLivesLeft(cfg.maxLives ?? 3);
    setTimeLeftSec(cfg.durationSec ?? 0);
    setSlicedCount(0);
    setMaxCombo(1);
    setFeverLeftSec(0);
    setFreezeLeftSec(0);
    setCoinsAwarded(0);
    setBonusCardName(null);
    setSyncStatus(null);
  }, []);

  const finishGame = useCallback(
    (reason: 'bomb' | 'lives' | 'time') => {
      if (phaseRef.current === 'GAME_OVER') return;
      phaseRef.current = 'GAME_OVER';
      setPhase('GAME_OVER');
      setEndReason(reason);

      const finalScore = Math.max(0, Math.round(scoreRef.current));
      const cfg = modeRef.current;
      const stars =
        finalScore >= cfg.threeStarScore ? 3 : finalScore >= cfg.twoStarScore ? 2 : 1;

      const earned = Math.max(3, Math.min(35, Math.floor(finalScore / 40) + (stars === 3 ? 6 : 0)));
      earnCoins(earned);
      setCoinsAwarded(earned);

      if (reason === 'bomb') {
        soundFx.playSliceBomb();
      } else if (finalScore >= cfg.twoStarScore) {
        soundFx.playCrushVictory();
        confetti({
          particleCount: stars === 3 ? 85 : 45,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#ec4899', '#f59e0b', '#fb7185', '#34d399'],
        });
      } else {
        soundFx.playPowerUp();
      }

      if (stars === 3 && finalScore >= cfg.threeStarScore) {
        const locked = CANDY_SPIRIT_ITEMS.filter(
          (item) => !progress.unlockedCardIds.includes(item.id)
        );
        if (locked.length > 0) {
          const chosen = locked[Math.floor(Math.random() * locked.length)];
          if (unlockCardFree(chosen.id)) {
            setBonusCardName(chosen.name);
          }
        }
      }

      const localKey = `pairmaster_slice_high_${cfg.id}_candy-slice`;
      setHighScore((prev) => {
        const next = Math.max(prev, finalScore);
        try {
          localStorage.setItem(localKey, String(next));
        } catch {
          // ignore
        }
        return next;
      });

      void saveGameScore({
        gameMode: 'slice',
        themeId: 'candy-slice',
        themeName: '精靈果園切切樂',
        difficultyId: cfg.id,
        score: finalScore,
        timeSec: Math.max(1, Math.round(elapsedRef.current)),
        maxCombo: Math.max(1, maxComboRef.current),
        stars,
      }).then((res) => {
        if (mountedRef.current) {
          setSyncStatus(res);
        }
      });
    },
    [earnCoins, progress.unlockedCardIds, saveGameScore, unlockCardFree]
  );

  const startGame = useCallback(
    (overrideMode?: SliceModeConfig) => {
      soundFx.playClick();
      const cfg = overrideMode || modeRef.current;
      resetSimulationRefs(cfg);
      phaseRef.current = 'PLAYING';
      setPhase('PLAYING');
    },
    [resetSimulationRefs]
  );

  const spawnTarget = useCallback((forcedKind?: TargetKind, fromSideEdge?: boolean) => {
    const id = nextTargetIdRef.current++;
    const kindPool = FRUIT_SPECS;

    let kind: TargetKind = forcedKind || kindPool[Math.floor(Math.random() * kindPool.length)].kind;
    if (!forcedKind) {
      const roll = Math.random();
      const canBomb = modeRef.current.allowBombs && feverTimerRef.current <= 0 && elapsedRef.current > 2.5;
      if (canBomb && roll < Math.min(0.22, 0.11 + elapsedRef.current * 0.0014)) {
        kind = 'bomb';
      } else if (roll < 0.05 && feverTimerRef.current <= 0) {
        kind = 'fever';
      } else if (roll >= 0.05 && roll < 0.088 && freezeTimerRef.current <= 0) {
        kind = 'freeze';
      } else if (roll >= 0.088 && roll < 0.19) {
        kind = 'spirit';
      }
    }

    let radius = 34;
    let points = 10;
    let outerHex = '#ec4899';
    let innerHex = '#fbcfe8';
    let juiceHex = '#f472b6';
    let spiritId: string | undefined;

    if (kind === 'bomb') {
      radius = 33;
      points = 0;
      outerHex = '#1e293b';
      innerHex = '#ef4444';
      juiceHex = '#475569';
    } else if (kind === 'fever') {
      radius = 35;
      points = 30;
      outerHex = '#f59e0b';
      innerHex = '#fef08a';
      juiceHex = '#facc15';
    } else if (kind === 'freeze') {
      radius = 33;
      points = 20;
      outerHex = '#0284c7';
      innerHex = '#bae6fd';
      juiceHex = '#38bdf8';
    } else if (kind === 'spirit') {
      radius = 37;
      points = 25;
      const sp = CANDY_SPIRIT_ITEMS[Math.floor(Math.random() * 16)];
      spiritId = sp.id;
      outerHex = '#ec4899';
      innerHex = '#fdf2f8';
      juiceHex = '#f472b6';
    } else {
      const spec = FRUIT_SPECS.find((s) => s.kind === kind) || FRUIT_SPECS[0];
      radius = spec.radius;
      points = spec.points;
      outerHex = spec.outerHex;
      innerHex = spec.innerHex;
      juiceHex = spec.juiceHex;
    }

    let x: number;
    let y: number;
    let vx: number;
    let vy: number;

    if (fromSideEdge) {
      const fromLeft = Math.random() < 0.5;
      x = fromLeft ? -20 : LOGICAL_W + 20;
      y = LOGICAL_H * (0.48 + Math.random() * 0.25);
      vx = (fromLeft ? 1 : -1) * (210 + Math.random() * 150);
      vy = -(560 + Math.random() * 190);
    } else {
      x = 75 + Math.random() * (LOGICAL_W - 150);
      y = LOGICAL_H + radius + 12;
      const centerBias = (LOGICAL_W / 2 - x) * (0.35 + Math.random() * 0.45);
      vx = centerBias + (Math.random() - 0.5) * 90;
      // Launch peak cleanly reaches top 18%–42% of canvas
      vy = -(860 + Math.random() * 190);
    }

    targetsRef.current.push({
      id,
      kind,
      x,
      y,
      vx,
      vy,
      radius,
      rot: Math.random() * Math.PI * 2,
      rotVel: (Math.random() - 0.5) * 3.8,
      points,
      outerHex,
      innerHex,
      juiceHex,
      spiritId,
      fromFever: Boolean(fromSideEdge),
      sliced: false,
    });
  }, []);

  const addBurstParticles = useCallback(
    (x: number, y: number, color: string, count: number, speedScale = 1) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (70 + Math.random() * 240) * speedScale;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          radius: 3 + Math.random() * 5,
          color,
          alpha: 1,
          decay: 1.3 + Math.random() * 0.9,
        });
      }
    },
    []
  );

  const sliceTarget = useCallback(
    (target: ActiveTarget, sliceAngle: number, hitDistSq: number) => {
      if (target.sliced || phaseRef.current !== 'PLAYING') return;
      target.sliced = true;

      // Bomb hit handling
      if (target.kind === 'bomb') {
        comboCountRef.current = 0;
        comboWindowRef.current = 0;
        screenShakeRef.current = 0.42;
        flashAlphaRef.current = 0.55;
        flashColorRef.current = '#ef4444';
        addBurstParticles(target.x, target.y, '#f97316', 22, 1.3);
        addBurstParticles(target.x, target.y, '#1e293b', 18, 1.0);

        if (modeRef.current.maxLives !== null) {
          bannersRef.current.push({
            x: target.x,
            y: target.y,
            vy: -45,
            text: '💥 黑糖炸彈！',
            color: '#ef4444',
            scale: 1.25,
            age: 0,
            duration: 0.95,
          });
          finishGame('bomb');
        } else {
          soundFx.playSliceBomb();
          scoreRef.current = Math.max(0, scoreRef.current - 30);
          setScore(scoreRef.current);
          bannersRef.current.push({
            x: target.x,
            y: target.y,
            vy: -55,
            text: '💥 -30 分!',
            subtext: '小心炸彈',
            color: '#ef4444',
            scale: 1.15,
            age: 0,
            duration: 0.9,
          });
        }
        return;
      }

      // Non-bomb fruit/candy/powerup sliced
      slicedCountRef.current += 1;
      setSlicedCount(slicedCountRef.current);

      const isCritical =
        target.kind !== 'fever' &&
        target.kind !== 'freeze' &&
        hitDistSq < (target.radius * 0.24) ** 2 &&
        Math.random() < 0.42;

      const feverMult = feverTimerRef.current > 0 ? 2 : 1;
      const critBonus = isCritical ? target.points : 0;
      const gained = target.points * feverMult + critBonus;

      scoreRef.current += gained;

      // Combo grouping
      comboCountRef.current = comboWindowRef.current > 0 ? comboCountRef.current + 1 : 1;
      comboWindowRef.current = 0.24;

      if (comboCountRef.current > maxComboRef.current) {
        maxComboRef.current = comboCountRef.current;
        setMaxCombo(maxComboRef.current);
      }

      if (comboCountRef.current >= 3) {
        const comboBonus = comboCountRef.current * 4;
        scoreRef.current += comboBonus;
        soundFx.playSliceCombo();
        bannersRef.current.push({
          x: Math.min(LOGICAL_W - 85, Math.max(85, target.x)),
          y: Math.max(70, target.y - 34),
          vy: -60,
          text: `⚡ ${comboCountRef.current} 連切! +${comboBonus}`,
          color: '#ec4899',
          scale: 1.18,
          age: 0,
          duration: 0.85,
        });
      } else {
        soundFx.playSliceJuicy();
      }

      // Special powerups
      if (target.kind === 'fever') {
        feverTimerRef.current = 6.5;
        feverFountainCooldownRef.current = 0.1;
        setFeverLeftSec(7);
        flashAlphaRef.current = 0.35;
        flashColorRef.current = '#fde047';
        soundFx.playSliceFever();
        bannersRef.current.push({
          x: LOGICAL_W / 2,
          y: Math.max(110, target.y),
          vy: -40,
          text: '🌟 彩虹狂熱 2× FEVER!',
          subtext: '連環果園噴泉啟動！',
          color: '#d97706',
          scale: 1.25,
          age: 0,
          duration: 1.2,
        });
      } else if (target.kind === 'freeze') {
        freezeTimerRef.current = 5.5;
        setFreezeLeftSec(6);
        flashAlphaRef.current = 0.28;
        flashColorRef.current = '#bae6fd';
        soundFx.playCrushPowerup();
        bannersRef.current.push({
          x: target.x,
          y: Math.max(95, target.y - 10),
          vy: -40,
          text: '❄️ 冰封慢動作!',
          subtext: '精準連切更輕鬆',
          color: '#0284c7',
          scale: 1.15,
          age: 0,
          duration: 1.0,
        });
      } else if (isCritical) {
        bannersRef.current.push({
          x: target.x,
          y: Math.max(75, target.y - 18),
          vy: -55,
          text: `✨ 會心正中! +${gained}`,
          color: '#f59e0b',
          scale: 1.12,
          age: 0,
          duration: 0.8,
        });
      } else if (target.kind === 'spirit') {
        bannersRef.current.push({
          x: target.x,
          y: Math.max(75, target.y - 12),
          vy: -55,
          text: `💖 糖果精靈 +${gained}`,
          color: '#db2777',
          scale: 1.05,
          age: 0,
          duration: 0.75,
        });
      } else {
        bannersRef.current.push({
          x: target.x,
          y: Math.max(75, target.y - 10),
          vy: -48,
          text: `+${gained}`,
          color: '#be185d',
          scale: 0.95,
          age: 0,
          duration: 0.65,
        });
      }

      setScore(scoreRef.current);

      // Juice splatter on board backdrop (capped at 14 for fast rendering)
      splattersRef.current.push({
        x: target.x,
        y: target.y,
        radius: target.radius * 1.15,
        color: target.juiceHex,
        alpha: 0.34,
        blobs: Array.from({ length: 6 }, () => ({
          dx: (Math.random() - 0.5) * target.radius * 1.8,
          dy: (Math.random() - 0.5) * target.radius * 1.8,
          r: 4 + Math.random() * 10,
        })),
      });
      if (splattersRef.current.length > 14) {
        splattersRef.current.shift();
      }

      // Split into two tumbling halves perpendicular to slice angle
      const perpX = -Math.sin(sliceAngle);
      const perpY = Math.cos(sliceAngle);
      const splitSpeed = 95;
      ([-1, 1] as const).forEach((side) => {
        halvesRef.current.push({
          kind: target.kind,
          side,
          x: target.x + perpX * side * 8,
          y: target.y + perpY * side * 8,
          vx: target.vx * 0.6 + perpX * side * splitSpeed,
          vy: Math.min(target.vy * 0.55, -60) + perpY * side * 45,
          rot: target.rot,
          rotVel: side * (2.6 + Math.random() * 2.2),
          sliceAngle,
          radius: target.radius,
          outerHex: target.outerHex,
          innerHex: target.innerHex,
          juiceHex: target.juiceHex,
          spiritId: target.spiritId,
          alpha: 1,
        });
      });

      addBurstParticles(target.x, target.y, target.juiceHex, 14, 1);
      addBurstParticles(target.x, target.y, '#ffffff', 5, 0.7);
    },
    [addBurstParticles, finishGame]
  );

  // Convert client coordinates into logical canvas space and test collisions against recent blade segments
  const pushBladePoint = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = ((clientX - rect.left) * LOGICAL_W) / rect.width;
      const y = ((clientY - rect.top) * LOGICAL_H) / rect.height;
      const now = performance.now();

      const pts = bladePointsRef.current;
      const prev = pts[pts.length - 1];
      pts.push({ x, y, t: now });
      if (pts.length > 16) pts.shift();

      if (phaseRef.current !== 'PLAYING' || !prev) return;
      const segDx = x - prev.x;
      const segDy = y - prev.y;
      const segLenSq = segDx * segDx + segDy * segDy;
      if (segLenSq < 9) return; // require minimal swipe delta (>= 3px) so resting touch doesn't auto-cut

      const angle = Math.atan2(segDy, segDx);
      for (const target of targetsRef.current) {
        if (target.sliced) continue;
        const hitRadius = target.radius * (target.kind === 'bomb' ? 0.88 : 1.15);
        const distSq = distPointToSegmentSq(target.x, target.y, prev.x, prev.y, x, y);
        if (distSq <= hitRadius * hitRadius) {
          sliceTarget(target, angle, distSq);
        }
      }
    },
    [sliceTarget]
  );

  // Main 60fps simulation & Canvas renderer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;

    const drawFruitBody = (
      c: CanvasRenderingContext2D,
      item: {
        kind: TargetKind;
        radius: number;
        outerHex: string;
        innerHex: string;
        spiritId?: string;
      },
      nowSec: number
    ) => {
      const r = item.radius;

      if (item.kind === 'bomb') {
        // Dark charcoal bomb with crimson hazard ring & sparking fuse
        const grad = c.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r);
        grad.addColorStop(0, '#475569');
        grad.addColorStop(0.55, '#1e293b');
        grad.addColorStop(1, '#090d16');
        c.fillStyle = grad;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();

        c.lineWidth = 3;
        c.strokeStyle = '#ef4444';
        c.stroke();

        // Fuse stem & animated spark
        c.beginPath();
        c.moveTo(0, -r + 2);
        c.quadraticCurveTo(10, -r - 12, 16, -r - 10);
        c.lineWidth = 4;
        c.strokeStyle = '#fbbf24';
        c.stroke();

        const sparkPulse = 5 + Math.sin(nowSec * 24) * 2.2;
        c.fillStyle = '#f97316';
        c.beginPath();
        c.arc(17, -r - 10, sparkPulse, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(17, -r - 10, sparkPulse * 0.5, 0, Math.PI * 2);
        c.fill();

        // Bold X danger emblem
        c.strokeStyle = '#fca5a5';
        c.lineWidth = 4.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-11, -11);
        c.lineTo(11, 11);
        c.moveTo(11, -11);
        c.lineTo(-11, 11);
        c.stroke();
        return;
      }

      if (item.kind === 'spirit') {
        // Sugar bubble housing Candy Spirit avatar
        c.fillStyle = '#fdf2f8';
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();

        const img = item.spiritId ? spriteMapRef.current.get(item.spiritId) : undefined;
        if (img && img.complete && img.naturalWidth > 0) {
          c.save();
          c.beginPath();
          c.arc(0, 0, r - 4, 0, Math.PI * 2);
          c.clip();
          c.drawImage(img, -(r - 4), -(r - 4), (r - 4) * 2, (r - 4) * 2);
          c.restore();
        }

        c.lineWidth = 3.5;
        c.strokeStyle = '#ec4899';
        c.beginPath();
        c.arc(0, 0, r - 1.5, 0, Math.PI * 2);
        c.stroke();

        // Glossy sugar bubble highlight
        c.fillStyle = 'rgba(255,255,255,0.52)';
        c.beginPath();
        c.ellipse(-r * 0.34, -r * 0.36, r * 0.28, r * 0.14, -0.6, 0, Math.PI * 2);
        c.fill();
        return;
      }

      if (item.kind === 'fever') {
        // Golden glowing starfruit
        c.fillStyle = 'rgba(250, 204, 21, 0.28)';
        c.beginPath();
        c.arc(0, 0, r + 7 + Math.sin(nowSec * 12) * 2, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#f59e0b';
        c.strokeStyle = '#fef08a';
        c.lineWidth = 3;
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const ang = (i * Math.PI) / 5 - Math.PI / 2;
          const rad = i % 2 === 0 ? r : r * 0.48;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fill();
        c.stroke();
        return;
      }

      if (item.kind === 'freeze') {
        // Icy blueberry orb with snowflake ring
        const grad = c.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
        grad.addColorStop(0, '#e0f2fe');
        grad.addColorStop(0.6, '#38bdf8');
        grad.addColorStop(1, '#0284c7');
        c.fillStyle = grad;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = '#ffffff';
        c.lineWidth = 2.5;
        for (let a = 0; a < 3; a++) {
          const th = (a * Math.PI) / 3;
          c.beginPath();
          c.moveTo(Math.cos(th) * (-r * 0.52), Math.sin(th) * (-r * 0.52));
          c.lineTo(Math.cos(th) * (r * 0.52), Math.sin(th) * (r * 0.52));
          c.stroke();
        }
        return;
      }

      // Standard colorful Kingdom fruits
      const grad = c.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r);
      grad.addColorStop(0, item.innerHex);
      grad.addColorStop(0.75, item.outerHex);
      grad.addColorStop(1, item.outerHex);

      c.fillStyle = grad;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();

      c.lineWidth = 2.5;
      c.strokeStyle = 'rgba(255,255,255,0.45)';
      c.stroke();

      if (item.kind === 'watermelon') {
        // Pale rind + crimson inner flesh + seeds
        c.fillStyle = '#dcfce7';
        c.beginPath();
        c.arc(0, 0, r * 0.84, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#ef4444';
        c.beginPath();
        c.arc(0, 0, r * 0.74, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#1e293b';
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3;
          c.beginPath();
          c.ellipse(
            Math.cos(ang) * r * 0.42,
            Math.sin(ang) * r * 0.42,
            2.4,
            4,
            ang,
            0,
            Math.PI * 2
          );
          c.fill();
        }
      } else if (item.kind === 'orange') {
        c.strokeStyle = 'rgba(255,247,237,0.75)';
        c.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 4;
          c.beginPath();
          c.moveTo(Math.cos(ang) * -r * 0.8, Math.sin(ang) * -r * 0.8);
          c.lineTo(Math.cos(ang) * r * 0.8, Math.sin(ang) * r * 0.8);
          c.stroke();
        }
      } else if (item.kind === 'kiwi') {
        c.fillStyle = '#84cc16';
        c.beginPath();
        c.arc(0, 0, r * 0.82, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ecfccb';
        c.beginPath();
        c.arc(0, 0, r * 0.34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#1e293b';
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          c.beginPath();
          c.arc(Math.cos(ang) * r * 0.52, Math.sin(ang) * r * 0.52, 1.9, 0, Math.PI * 2);
          c.fill();
        }
      } else if (item.kind === 'strawberry') {
        // Golden strawberry seeds + leafy top crown
        c.fillStyle = '#fef08a';
        for (let i = 0; i < 7; i++) {
          const ang = i * 1.1;
          const dist = (i % 2 === 0 ? 0.34 : 0.6) * r;
          c.beginPath();
          c.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, 1.8, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#22c55e';
        c.beginPath();
        c.ellipse(0, -r + 4, 11, 5, 0, 0, Math.PI * 2);
        c.fill();
      } else if (item.kind === 'peach') {
        // Cute leaf on top
        c.fillStyle = '#34d399';
        c.beginPath();
        c.ellipse(8, -r + 3, 10, 5, -0.4, 0, Math.PI * 2);
        c.fill();
      } else if (item.kind === 'grape') {
        c.fillStyle = 'rgba(255,255,255,0.45)';
        c.beginPath();
        c.arc(-r * 0.25, -r * 0.25, r * 0.22, 0, Math.PI * 2);
        c.fill();
      }

      // Glossy top-left shine
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.beginPath();
      c.ellipse(-r * 0.34, -r * 0.34, r * 0.26, r * 0.13, -0.6, 0, Math.PI * 2);
      c.fill();
    };

    const tick = (now: number) => {
      const rawDt = Math.min(0.04, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const nowSec = now / 1000;

      // Clean expired blade points (> 150ms)
      bladePointsRef.current = bladePointsRef.current.filter((p) => now - p.t <= 150);

      if (phaseRef.current === 'PLAYING' && isActiveTab && !document.hidden) {
        elapsedRef.current += rawDt;

        // Countdown timers
        if (modeRef.current.durationSec !== null) {
          timeLeftRef.current = Math.max(0, timeLeftRef.current - rawDt);
          if (timeLeftRef.current <= 0) {
            setTimeLeftSec(0);
            finishGame('time');
          }
        }

        if (feverTimerRef.current > 0) {
          feverTimerRef.current = Math.max(0, feverTimerRef.current - rawDt);
          feverFountainCooldownRef.current -= rawDt;
          if (feverFountainCooldownRef.current <= 0) {
            feverFountainCooldownRef.current = 0.22;
            spawnTarget(undefined, true);
          }
        }

        if (freezeTimerRef.current > 0) {
          freezeTimerRef.current = Math.max(0, freezeTimerRef.current - rawDt);
        }

        if (comboWindowRef.current > 0) {
          comboWindowRef.current = Math.max(0, comboWindowRef.current - rawDt);
          if (comboWindowRef.current === 0) {
            comboCountRef.current = 0;
          }
        }

        if (screenShakeRef.current > 0) {
          screenShakeRef.current = Math.max(0, screenShakeRef.current - rawDt);
        }
        if (flashAlphaRef.current > 0) {
          flashAlphaRef.current = Math.max(0, flashAlphaRef.current - rawDt * 1.4);
        }

        const simScale = freezeTimerRef.current > 0 ? 0.5 : 1;
        const dt = rawDt * simScale;

        // Wave spawner (scales gently over time)
        waveCooldownRef.current -= rawDt;
        if (waveCooldownRef.current <= 0 && feverTimerRef.current <= 0) {
          const progressRamp = Math.min(1, elapsedRef.current / 55);
          const minCount = progressRamp > 0.55 ? 2 : 1;
          const maxCount = Math.min(5, 2 + Math.floor(progressRamp * 3));
          const burstCount = minCount + Math.floor(Math.random() * (maxCount - minCount + 1));
          for (let i = 0; i < burstCount; i++) {
            spawnTarget();
          }
          waveCooldownRef.current = Math.max(0.85, 1.85 - progressRamp * 0.72 + Math.random() * 0.45);
        }

        // Update active fruits
        const nextTargets: ActiveTarget[] = [];
        for (const t of targetsRef.current) {
          if (t.sliced) continue;
          t.x += t.vx * dt;
          t.y += t.vy * dt;
          t.vy += GRAVITY * dt;
          t.rot += t.rotVel * dt;

          // Side wall bounce keeps fruits cleanly inside playfield
          if (t.x < t.radius + 6 && t.vx < 0) {
            t.x = t.radius + 6;
            t.vx = Math.abs(t.vx) * 0.75;
          } else if (t.x > LOGICAL_W - t.radius - 6 && t.vx > 0) {
            t.x = LOGICAL_W - t.radius - 6;
            t.vx = -Math.abs(t.vx) * 0.75;
          }

          if (t.y > LOGICAL_H + t.radius + 40 && t.vy > 0) {
            // Missed non-bomb, non-powerup fruit in Classic 3-lives mode costs 1 heart
            if (
              modeRef.current.maxLives !== null &&
              t.kind !== 'bomb' &&
              t.kind !== 'fever' &&
              t.kind !== 'freeze' &&
              !t.fromFever
            ) {
              livesRef.current = Math.max(0, livesRef.current - 1);
              setLivesLeft(livesRef.current);
              soundFx.playMismatch();
              bannersRef.current.push({
                x: Math.min(LOGICAL_W - 60, Math.max(60, t.x)),
                y: LOGICAL_H - 42,
                vy: -42,
                text: '💔 漏切!',
                color: '#e11d48',
                scale: 1,
                age: 0,
                duration: 0.75,
              });
              if (livesRef.current <= 0) {
                finishGame('lives');
              }
            }
            continue;
          }
          nextTargets.push(t);
        }
        targetsRef.current = nextTargets;

        // Sync lightweight HUD timers at ~4Hz
        hudSyncAccum += rawDt;
        if (hudSyncAccum >= 0.25) {
          hudSyncAccum = 0;
          if (modeRef.current.durationSec !== null) {
            setTimeLeftSec(Math.ceil(timeLeftRef.current));
          }
          setFeverLeftSec(feverTimerRef.current > 0 ? Math.ceil(feverTimerRef.current) : 0);
          setFreezeLeftSec(freezeTimerRef.current > 0 ? Math.ceil(freezeTimerRef.current) : 0);
        }
      }

      // Update sliced halves, splatters, particles, and floating banners even in READY/GAME_OVER
      const simDelta = phaseRef.current === 'PAUSED' ? 0 : rawDt;
      if (simDelta > 0) {
        halvesRef.current = halvesRef.current.filter((h) => {
          h.x += h.vx * simDelta;
          h.y += h.vy * simDelta;
          h.vy += GRAVITY * simDelta;
          h.rot += h.rotVel * simDelta;
          h.alpha = Math.max(0, h.alpha - simDelta * 0.45);
          return h.y < LOGICAL_H + 80 && h.alpha > 0.02;
        });

        splattersRef.current = splattersRef.current.filter((s) => {
          s.alpha -= simDelta * 0.09;
          return s.alpha > 0.01;
        });

        particlesRef.current = particlesRef.current.filter((p) => {
          p.x += p.vx * simDelta;
          p.y += p.vy * simDelta;
          p.vy += GRAVITY * 0.45 * simDelta;
          p.alpha -= p.decay * simDelta;
          return p.alpha > 0.02;
        });

        bannersRef.current = bannersRef.current.filter((b) => {
          b.age += simDelta;
          b.y += b.vy * simDelta;
          return b.age < b.duration;
        });
      }

      // --- RENDER SCENE ---
      ctx.save();
      ctx.scale(dpr, dpr);

      if (screenShakeRef.current > 0) {
        const mag = screenShakeRef.current * 18;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // Warm Pastel Candy-Wood Orchard Arena Background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      if (feverTimerRef.current > 0) {
        bgGrad.addColorStop(0, '#fef3c7');
        bgGrad.addColorStop(0.5, '#fce7f3');
        bgGrad.addColorStop(1, '#fde68a');
      } else if (freezeTimerRef.current > 0) {
        bgGrad.addColorStop(0, '#e0f2fe');
        bgGrad.addColorStop(0.55, '#f0f9ff');
        bgGrad.addColorStop(1, '#dbeafe');
      } else {
        bgGrad.addColorStop(0, '#fff5f8');
        bgGrad.addColorStop(0.55, '#ffe8f1');
        bgGrad.addColorStop(1, '#ffd9e8');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle pastel wooden cutting-board planks texture
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.12)';
      ctx.lineWidth = 2;
      for (let py = 80; py < LOGICAL_H; py += 80) {
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(LOGICAL_W, py);
        ctx.stroke();
      }

      // Soft decorative orchard frame border
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.18)';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, LOGICAL_W - 20, LOGICAL_H - 20);

      // Juice splatters on background
      for (const sp of splattersRef.current) {
        ctx.save();
        ctx.globalAlpha = sp.alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius * 0.68, 0, Math.PI * 2);
        ctx.fill();
        for (const b of sp.blobs) {
          ctx.beginPath();
          ctx.arc(sp.x + b.dx, sp.y + b.dy, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Sliced tumbling halves
      for (const h of halvesRef.current) {
        ctx.save();
        ctx.globalAlpha = h.alpha;
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.beginPath();
        if (h.side === -1) {
          ctx.rect(-h.radius - 12, -h.radius - 12, h.radius * 2 + 24, h.radius + 12);
        } else {
          ctx.rect(-h.radius - 12, 0, h.radius * 2 + 24, h.radius + 12);
        }
        ctx.clip();
        drawFruitBody(ctx, h, nowSec);
        ctx.restore();
      }

      // Active whole fruits & bombs
      for (const t of targetsRef.current) {
        ctx.save();
        ctx.translate(t.x, t.y);
        // Subtle drop shadow
        ctx.fillStyle = 'rgba(136, 19, 55, 0.12)';
        ctx.beginPath();
        ctx.arc(4, 7, t.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(t.rot);
        drawFruitBody(ctx, t, nowSec);
        ctx.restore();
      }

      // Juicy droplet particles
      for (const p of particlesRef.current) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Blade ribbon trail
      const pts = bladePointsRef.current;
      if (pts.length >= 2) {
        const style = bladeStyleRef.current;
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const ratio = i / (pts.length - 1);
          const strokeColor =
            style.id === 'rainbow'
              ? `hsl(${(nowSec * 360 + i * 24) % 360}, 90%, 60%)`
              : style.glowColor;

          // Outer colored glow ribbon
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(2, ratio * 15);
          ctx.strokeStyle = strokeColor;
          ctx.globalAlpha = ratio * 0.72;
          ctx.stroke();

          // Inner bright white core
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineWidth = Math.max(1, ratio * 6);
          ctx.strokeStyle = style.coreColor;
          ctx.globalAlpha = ratio * 0.95;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Floating combo & score popups
      for (const b of bannersRef.current) {
        const progress = b.age / b.duration;
        const alpha = progress < 0.7 ? 1 : Math.max(0, (1 - progress) / 0.3);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.textAlign = 'center';
        ctx.font = `900 ${Math.round(22 * b.scale)}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(b.text, b.x, b.y);
        ctx.fillStyle = b.color;
        ctx.fillText(b.text, b.x, b.y);
        if (b.subtext) {
          ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.strokeText(b.subtext, b.x, b.y + 18);
          ctx.fillStyle = '#475569';
          ctx.fillText(b.subtext, b.x, b.y + 18);
        }
        ctx.restore();
      }

      // Fever / Bomb screen flash overlay
      if (flashAlphaRef.current > 0) {
        ctx.save();
        ctx.globalAlpha = flashAlphaRef.current;
        ctx.fillStyle = flashColorRef.current;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishGame, isActiveTab, spawnTarget]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'PLAYING') return;
    isPointerDownRef.current = true;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore capture issues
    }
    bladePointsRef.current = [];
    pushBladePoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDownRef.current) return;
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;
    pushBladePoint(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;
    isPointerDownRef.current = false;
    activePointerIdRef.current = null;
  };

  const togglePause = () => {
    if (phase === 'PLAYING') {
      soundFx.playClick();
      phaseRef.current = 'PAUSED';
      setPhase('PAUSED');
    } else if (phase === 'PAUSED') {
      soundFx.playClick();
      phaseRef.current = 'PLAYING';
      setPhase('PLAYING');
    }
  };

  const toggleSound = () => {
    const next = soundFx.toggleMute();
    setIsMuted(next);
    if (!next) soundFx.playClick();
  };

  const finalStars =
    score >= activeMode.threeStarScore ? 3 : score >= activeMode.twoStarScore ? 2 : 1;

  return (
    <div
      className={
        isFullscreen
          ? 'w-full max-w-4xl mx-auto px-2 sm:px-4 pt-1 pb-2 flex flex-col items-center gap-1.5 select-none overscroll-none'
          : 'max-w-4xl mx-auto px-3 sm:px-6 pb-8 space-y-3 select-none'
      }
    >
      {/* Top HUD Bar */}
      <div
        className={`w-full bg-white/95 border border-pink-200 rounded-3xl shadow-xs ${
          isFullscreen ? 'px-3 py-1.5' : 'p-3 sm:p-4'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="flex items-center gap-1.5">
              <CandySticker symbol="🍉" className="w-6 h-6 shrink-0" />
              <div className="leading-tight">
                <p className="text-[10px] font-bold text-slate-500">目前得分</p>
                <p className="text-lg sm:text-xl font-black text-pink-600 font-mono tabular-nums">
                  {score}
                </p>
              </div>
            </div>

            <div className="h-7 w-px bg-pink-100" aria-hidden="true" />

            <div className="leading-tight">
              <p className="text-[10px] font-bold text-slate-500">個人最佳</p>
              <p className="text-sm sm:text-base font-black text-slate-800 font-mono tabular-nums">
                {highScore}
              </p>
            </div>

            {publicBest && (
              <>
                <div className="hidden sm:block h-7 w-px bg-pink-100" aria-hidden="true" />
                <div className="hidden sm:block leading-tight">
                  <p className="text-[10px] font-bold text-amber-600">全服榜首</p>
                  <p className="text-xs font-black text-slate-700 font-mono tabular-nums truncate max-w-[120px]">
                    {publicBest.highScore} · {publicBest.displayName}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Right Live Status: Hearts/Timer + Powerup Status + Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {activeMode.maxLives !== null ? (
              <div
                className="flex items-center gap-0.5 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200"
                aria-label={`剩餘生命 ${livesLeft} 顆`}
              >
                {[0, 1, 2].map((idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 transition-transform ${
                      idx < livesLeft
                        ? 'text-rose-500 fill-rose-500 scale-100'
                        : 'text-slate-300 fill-slate-200 scale-90'
                    }`}
                  />
                ))}
              </div>
            ) : (
              <div
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border font-mono tabular-nums text-xs font-black ${
                  timeLeftSec <= 10 && phase === 'PLAYING'
                    ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                    : 'bg-pink-50 border-pink-200 text-pink-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{timeLeftSec}s</span>
              </div>
            )}

            {feverLeftSec > 0 && (
              <span className="px-2 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-black flex items-center gap-1 whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>2× {feverLeftSec}s</span>
              </span>
            )}

            {freezeLeftSec > 0 && (
              <span className="px-2 py-1 rounded-xl bg-sky-100 border border-sky-300 text-sky-800 text-[11px] font-black flex items-center gap-1 whitespace-nowrap">
                <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                <span>{freezeLeftSec}s</span>
              </span>
            )}

            {!isFullscreen && (
              <button
                type="button"
                onClick={toggleSound}
                aria-label={isMuted ? '開啟音效' : '靜音'}
                className="p-2 rounded-xl border border-pink-200 bg-white hover:bg-pink-50 text-pink-600 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}

            {(phase === 'PLAYING' || phase === 'PAUSED') && (
              <button
                type="button"
                onClick={togglePause}
                className="px-2.5 py-1.5 rounded-xl border border-pink-200 bg-white hover:bg-pink-50 text-slate-700 text-xs font-black flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                {phase === 'PAUSED' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{phase === 'PAUSED' ? '繼續' : '暫停'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => startGame()}
              className="px-2.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-700 text-xs font-black flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重開</span>
            </button>
          </div>
        </div>

        {/* Blade Style Selector */}
        {!isFullscreen && (
          <div className="mt-2.5 pt-2.5 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">刀光顏色：</span>
              {BLADE_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setBladeStyleId(style.id);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                    bladeStyleId === style.id
                      ? 'bg-pink-500 text-white border-pink-500 shadow-xs'
                      : 'bg-white text-slate-600 border-pink-200 hover:border-pink-300'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${style.swatchClass} border border-white/80`}
                    aria-hidden="true"
                  />
                  <span>{style.label}</span>
                </button>
              ))}
            </div>

            <div className="text-[11px] font-bold text-slate-500 flex items-center gap-2 whitespace-nowrap">
              <span>已切 {slicedCount} 顆</span>
              <span aria-hidden="true">·</span>
              <span>最高 {maxCombo} 連切</span>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Canvas Arena */}
      <div className="relative w-full flex justify-center">
        <div
          className={`relative rounded-3xl overflow-hidden border-2 border-pink-300 shadow-lg bg-[#fff5f8] touch-none overscroll-none ${
            isFullscreen
              ? 'h-[calc(100dvh-132px)] max-w-[96vw] aspect-[7/8]'
              : 'w-full max-w-[540px] aspect-[7/8] max-h-[68dvh]'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="w-full h-full block touch-none overscroll-none select-none cursor-crosshair"
          />

          {/* READY / TITLE MENU OVERLAY */}
          {phase === 'READY' && (
            <div className="absolute inset-0 bg-white/88 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
              <div className="max-w-sm w-full space-y-4 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-400 text-white flex items-center justify-center shadow-md">
                  <CandySticker symbol="🍉" className="w-9 h-9" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900">精靈果園切切樂</h3>
                  <p className="text-xs font-bold text-slate-500 leading-relaxed">
                    用手指或滑鼠喺畫面快速劃過，一刀連切 3 粒以上即觸發 Combo 加分！
                  </p>
                </div>

                {/* Mode Picker */}
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-pink-50 border border-pink-200 rounded-2xl">
                  {SLICE_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setModeId(m.id);
                        setLivesLeft(m.maxLives ?? 3);
                        setTimeLeftSec(m.durationSec ?? 0);
                      }}
                      className={`py-2 px-1.5 rounded-xl text-center transition-all cursor-pointer ${
                        modeId === m.id
                          ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-white shadow-xs'
                          : 'text-slate-600 hover:text-pink-700'
                      }`}
                    >
                      <p className="text-xs font-black whitespace-nowrap">{m.label}</p>
                      <p
                        className={`text-[10px] font-bold truncate ${
                          modeId === m.id ? 'text-pink-100' : 'text-slate-400'
                        }`}
                      >
                        {m.badge}
                      </p>
                    </button>
                  ))}
                </div>

                <p className="text-xs font-bold text-slate-600 bg-pink-50/80 border border-pink-100 rounded-2xl px-3 py-2 leading-relaxed">
                  {activeMode.desc}
                </p>

                <div className="flex items-center justify-center gap-3 text-[11px] font-bold text-slate-600">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>🌟 狂熱 2×</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1">
                    <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                    <span>❄️ 慢動作</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-pink-500" />
                    <span>糖果精靈 +25</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => startGame(activeMode)}
                  className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-400 to-amber-400 hover:from-pink-600 hover:to-amber-500 text-white text-sm font-black shadow-md cursor-pointer active:scale-95 transition-transform"
                >
                  開始切切樂
                </button>
              </div>
            </div>
          )}

          {/* PAUSED OVERLAY */}
          {phase === 'PAUSED' && (
            <div className="absolute inset-0 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-6">
              <div className="bg-white border-2 border-pink-200 rounded-3xl p-6 max-w-xs w-full text-center space-y-4 shadow-xl">
                <h3 className="text-lg font-black text-slate-900">遊戲已暫停</h3>
                <p className="text-xs font-bold text-slate-500">
                  目前累積得分 <span className="text-pink-600 font-mono">{score}</span> 分
                </p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={togglePause}
                    className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 text-white text-xs font-black cursor-pointer"
                  >
                    繼續切切樂
                  </button>
                  <button
                    type="button"
                    onClick={() => startGame()}
                    className="w-full py-2 px-4 rounded-2xl bg-pink-50 border border-pink-200 text-pink-700 text-xs font-bold cursor-pointer"
                  >
                    重新開始本局
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* GAME OVER SUMMARY OVERLAY */}
          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-pink-950/45 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white border-2 border-pink-300 rounded-3xl p-5 sm:p-6 max-w-sm w-full text-center space-y-3.5 shadow-2xl">
                <div className="flex items-center justify-center gap-1.5">
                  {[1, 2, 3].map((s) => (
                    <span
                      key={s}
                      className={`text-2xl ${s <= finalStars ? 'opacity-100' : 'opacity-25 grayscale'}`}
                    >
                      ⭐
                    </span>
                  ))}
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900">
                    {endReason === 'bomb'
                      ? '哎呀！切中黑糖炸彈啦 💥'
                      : endReason === 'lives'
                        ? '果園挑戰結束！'
                        : '時間到！大豐收！🍉'}
                  </h3>
                  <p className="text-xs font-bold text-slate-500">
                    {activeMode.label} · 切開 {slicedCount} 個目標 · 最高 {maxCombo} 連切
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-2xl bg-pink-50 border border-pink-200">
                    <p className="text-[10px] font-bold text-slate-500">本局得分</p>
                    <p className="text-xl font-black text-pink-600 font-mono tabular-nums">
                      {score}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200">
                    <p className="text-[10px] font-bold text-amber-700">獲得星幣</p>
                    <p className="text-xl font-black text-amber-600 font-mono tabular-nums flex items-center justify-center gap-1">
                      <Coins className="w-4 h-4" />
                      +{coinsAwarded}
                    </p>
                  </div>
                </div>

                {bonusCardName && (
                  <div className="px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-50 to-pink-50 border border-amber-300 text-xs font-black text-amber-800">
                    🎁 三星額外解鎖閃卡：《{bonusCardName}》
                  </div>
                )}

                {syncStatus && (
                  <p className="text-[11px] font-bold text-slate-400 flex items-center justify-center gap-1">
                    <Cloud className="w-3.5 h-3.5 text-pink-400" />
                    <span>
                      {syncStatus === 'cloud'
                        ? '已同步至雲端紀錄與榮譽排行榜'
                        : syncStatus === 'anonymous'
                          ? '已記錄至公開排行榜（登入 Google 可保留個人戰績）'
                          : '已儲存至本機最高紀錄'}
                    </span>
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startGame()}
                    className="flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-xs font-black shadow-md cursor-pointer whitespace-nowrap"
                  >
                    再切一局
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      resetSimulationRefs(activeMode);
                      phaseRef.current = 'READY';
                      setPhase('READY');
                    }}
                    className="py-2.5 px-3.5 rounded-2xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-700 text-xs font-black cursor-pointer whitespace-nowrap"
                  >
                    切換模式
                  </button>
                  {onOpenMyRecords && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        onOpenMyRecords();
                      }}
                      className="py-2.5 px-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-xs font-black flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>榜單</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandySliceGame;
