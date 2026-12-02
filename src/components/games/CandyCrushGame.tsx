import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Trophy,
  Clock,
  Coins,
  Cloud,
  Shuffle,
  Lightbulb,
  Pause,
  Play,
  Zap,
  Target,
  Star,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Crown,
  LogIn,
  CheckCircle2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundFx } from '../../utils/audio';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useKingdomProgress } from '../../hooks/useKingdomProgress';
import { CANDY_SPIRIT_ITEMS } from '../../data/matchThemes';
import { CandySticker } from '../CandyStickers';
import {
  CANDY_KINDS,
  CandyKindMeta,
  CandySpecial,
  CandySpriteBank,
  CandyLegendIcon,
  loadCandySprites,
} from './CandyCrushPieces';

export interface CandyCrushGameProps {
  isActiveTab?: boolean;
  isFullscreen?: boolean;
  onOpenMyRecords?: () => void;
}

const GRID_SIZE = 8;

type CellOverlayType = 'none' | 'ice' | 'jelly';

interface CellOverlay {
  type: CellOverlayType;
  hp: number;
}

interface CrushChapterMeta {
  chapterIndex: number;
  name: string;
  badge: string;
  desc: string;
  nextUnlockHint: string;
  gravityDir: 'down' | 'up';
  iceCount: number;
  jellyCount: number;
  lockCount: number;
  preSpawnSpecials: number;
  fourMatchBonus: number;
  isBossStage: boolean;
  boardTintA: string;
  boardTintB: string;
}

interface SimTile {
  uid: number;
  kind: number; // 0..5 for 3D sculpted candies, -1 for rainbow chocolate truffle
  special: CandySpecial;
  locked?: boolean;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vy: number;
  scaleX: number;
  scaleY: number;
  zBoost: number;
  spawnPop: number;
}

interface DyingTile {
  kind: number;
  special: CandySpecial;
  x: number;
  y: number;
  age: number;
  duration: number;
}

interface ParticleFx {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  age: number;
  duration: number;
}

interface BeamFx {
  dir: 'h' | 'v';
  index: number;
  color: string;
  age: number;
  duration: number;
}

interface ShockwaveFx {
  x: number;
  y: number;
  color: string;
  age: number;
  duration: number;
}

interface LightningFx {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  age: number;
  duration: number;
}

interface FloatScoreFx {
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  duration: number;
}

interface PraiseFx {
  text: string;
  subtext: string;
  age: number;
  duration: number;
}

interface CrushModeConfig {
  id: 'level' | 'sweet' | 'fever' | 'blitz60';
  label: string;
  shortDesc: string;
  movesLimit: number | null;
  timeLimitSec: number | null;
  oneStarScore: number;
  targetScore: number;
  threeStarScore: number;
  scoreMultiplier: number;
  activeKindCount: number;
  levelNumber?: number;
  levelTitle?: string;
  guardian?: CandyKindMeta;
  chapter: CrushChapterMeta;
}

const DEFAULT_CLASSIC_CHAPTER: CrushChapterMeta = {
  chapterIndex: 1,
  name: '🌸 甜心自由競技場',
  badge: '自由模式',
  desc: '經典純粹 60fps 三消配對體驗！',
  nextUnlockHint: '',
  gravityDir: 'down',
  iceCount: 0,
  jellyCount: 0,
  lockCount: 0,
  preSpawnSpecials: 0,
  fourMatchBonus: 0,
  isBossStage: false,
  boardTintA: 'rgba(255, 224, 238, 0.92)',
  boardTintB: 'rgba(255, 249, 252, 0.96)',
};

const STATIC_MODES: Array<Omit<CrushModeConfig, 'levelNumber' | 'levelTitle' | 'guardian'>> = [
  {
    id: 'sweet',
    label: '甜蜜 20 步',
    shortDesc: '過關目標 1,800 分 · 輕鬆連消體驗',
    movesLimit: 20,
    timeLimitSec: null,
    oneStarScore: 1000,
    targetScore: 1800,
    threeStarScore: 3000,
    scoreMultiplier: 1,
    activeKindCount: 6,
    chapter: DEFAULT_CLASSIC_CHAPTER,
  },
  {
    id: 'fever',
    label: '狂熱 25 步',
    shortDesc: '過關目標 3,800 分 · 連消倍率 1.25×',
    movesLimit: 25,
    timeLimitSec: null,
    oneStarScore: 2000,
    targetScore: 3800,
    threeStarScore: 5600,
    scoreMultiplier: 1.25,
    activeKindCount: 6,
    chapter: { ...DEFAULT_CLASSIC_CHAPTER, preSpawnSpecials: 1 },
  },
  {
    id: 'blitz60',
    label: '60 秒狂飆',
    shortDesc: '無限步數限時搶分 · 手速連消衝榜',
    movesLimit: null,
    timeLimitSec: 60,
    oneStarScore: 1200,
    targetScore: 2200,
    threeStarScore: 4200,
    scoreMultiplier: 1.15,
    activeKindCount: 6,
    chapter: DEFAULT_CLASSIC_CHAPTER,
  },
];

const MODE_TABS: Array<{ id: CrushModeConfig['id']; label: string }> = [
  { id: 'level', label: '闖關升級' },
  { id: 'sweet', label: '甜蜜 20 步' },
  { id: 'fever', label: '狂熱 25 步' },
  { id: 'blitz60', label: '60 秒狂飆' },
];

function getLevelChapterConfig(level: number): CrushChapterMeta {
  const safeLv = Math.max(1, Math.floor(level));
  const chapterIndex = Math.floor((safeLv - 1) / 10) + 1;
  const posInChapter = ((safeLv - 1) % 10) + 1; // 1..10
  const isBossStage = safeLv % 10 === 0;

  if (chapterIndex === 1) {
    return {
      chapterIndex,
      name: '🌸 第 1 章 · 甜心初遇草園',
      badge: isBossStage ? '👑 Boss 雙特效開局' : '經典糖果三消',
      desc: isBossStage
        ? '第 10 關里程碑 Boss 關！開局贈送彩虹星願球＋條紋精靈，爽快衝爆高分！'
        : '熟悉 4 連條紋、T/L 包裝與 5 連彩虹球，滿分通關準備迎接新機關！',
      nextUnlockHint: isBossStage
        ? '下一關第 11 關解鎖新變化：「🧊 霜糖冰晶谷（破冰機關）」'
        : '第 10 關：👑 Boss 狂歡 · 第 11 關解鎖「🧊 霜糖冰格」',
      gravityDir: 'down',
      iceCount: 0,
      jellyCount: 0,
      lockCount: 0,
      preSpawnSpecials: isBossStage ? 2 : 0,
      fourMatchBonus: 0,
      isBossStage,
      boardTintA: 'rgba(255, 224, 238, 0.92)',
      boardTintB: 'rgba(255, 249, 252, 0.96)',
    };
  }

  if (chapterIndex === 2) {
    return {
      chapterIndex,
      name: '🧊 第 2 章 · 霜糖冰晶谷',
      badge: isBossStage ? '🧊👑 冰晶 Boss 關' : '新機關：霜糖冰格',
      desc: '部分格子覆蓋霜糖冰晶！喺冰格上面三消或用特效掃過即可碎冰＋160 分，全清再獎 +600！',
      nextUnlockHint: '第 21 關解鎖新變化：「🍓 果凍夾心派對（雙層果凍）」',
      gravityDir: 'down',
      iceCount: Math.min(14, 6 + posInChapter),
      jellyCount: 0,
      lockCount: 0,
      preSpawnSpecials: isBossStage ? 2 : 1,
      fourMatchBonus: 0,
      isBossStage,
      boardTintA: 'rgba(216, 243, 255, 0.92)',
      boardTintB: 'rgba(244, 251, 255, 0.96)',
    };
  }

  if (chapterIndex === 3) {
    return {
      chapterIndex,
      name: '🍓 第 3 章 · 果凍夾心派對',
      badge: isBossStage ? '🍓👑 果凍 Boss 關' : '新機關：雙層果凍墊',
      desc: '粉嫩草莓果凍進駐棋盤！在果凍格連消得分加碼，消除兩層果凍觸發 Juicy 爆分！',
      nextUnlockHint: '第 31 關解鎖新變化：「🍯 焦糖鎖鏈 ＋ 4 連消狂熱」',
      gravityDir: 'down',
      iceCount: 0,
      jellyCount: Math.min(14, 6 + posInChapter),
      lockCount: 0,
      preSpawnSpecials: isBossStage ? 2 : 1,
      fourMatchBonus: 60,
      isBossStage,
      boardTintA: 'rgba(255, 212, 233, 0.94)',
      boardTintB: 'rgba(255, 242, 248, 0.96)',
    };
  }

  if (chapterIndex === 4) {
    return {
      chapterIndex,
      name: '🍯 第 4 章 · 焦糖鎖鏈殿堂',
      badge: isBossStage ? '🍯👑 鎖鏈 Boss 關' : '新機關：焦糖鎖 ＋ 4 連加分',
      desc: '金色焦糖絲鎖住精靈無法直接拖動，須靠旁邊三消或特效炸開！每造出特殊糖果額外＋120 分！',
      nextUnlockHint: '第 41 關解鎖新變化：「🎈 星雲反重力浮城（向上飄浮）」',
      gravityDir: 'down',
      iceCount: 0,
      jellyCount: 0,
      lockCount: Math.min(10, 4 + Math.floor(posInChapter * 0.7)),
      preSpawnSpecials: isBossStage ? 2 : 1,
      fourMatchBonus: 120,
      isBossStage,
      boardTintA: 'rgba(254, 236, 200, 0.90)',
      boardTintB: 'rgba(255, 251, 240, 0.96)',
    };
  }

  if (chapterIndex === 5) {
    return {
      chapterIndex,
      name: '🎈 第 5 章 · 星雲反重力浮城',
      badge: isBossStage ? '🎈👑 反重力 Boss 關' : '新變化：糖果向上飄浮！',
      desc: '奇蹟反重力啟動！新糖果從底部升起向上飄浮填補空位，搭配霜糖冰格體驗全新逆向手感！',
      nextUnlockHint: '第 51 關解鎖進階章節：「👑 冰封焦糖城堡（雙機關）」',
      gravityDir: 'up',
      iceCount: Math.min(10, 5 + Math.floor(posInChapter * 0.5)),
      jellyCount: 0,
      lockCount: 0,
      preSpawnSpecials: isBossStage ? 2 : 1,
      fourMatchBonus: 120,
      isBossStage,
      boardTintA: 'rgba(232, 224, 255, 0.92)',
      boardTintB: 'rgba(248, 245, 255, 0.96)',
    };
  }

  // Chapter 6+ (Lv 51+): Rich escalating hybrid twists every 10 levels!
  const cycle = (chapterIndex - 6) % 3;
  if (cycle === 0) {
    return {
      chapterIndex,
      name: `👑 第 ${chapterIndex} 章 · 冰封焦糖城堡`,
      badge: isBossStage ? '👑 雙重 Boss 關' : '雙機關：霜冰 ＋ 焦糖鎖',
      desc: '冰晶與焦糖鎖鏈雙重來襲！善用連鎖特效一炮雙響，清場獎賞更豐厚！',
      nextUnlockHint: `第 ${chapterIndex * 10 + 1} 關切換：「🌠 浮空果凍星河（反重力）」`,
      gravityDir: 'down',
      iceCount: 8,
      jellyCount: 0,
      lockCount: 6,
      preSpawnSpecials: isBossStage ? 2 : 1,
      fourMatchBonus: 150,
      isBossStage,
      boardTintA: 'rgba(219, 234, 254, 0.92)',
      boardTintB: 'rgba(254, 249, 235, 0.96)',
    };
  }
  if (cycle === 1) {
    return {
      chapterIndex,
      name: `🌠 第 ${chapterIndex} 章 · 浮空果凍星河`,
      badge: isBossStage ? '🌠 反重力 Boss 關' : '雙重變化：反重力 ＋ 果凍',
      desc: '糖果向上飄浮配搭雙層草莓果凍墊！逆向連消節奏超爽快～',
      nextUnlockHint: `第 ${chapterIndex * 10 + 1} 關切換：「💎 皇家全能奇蹟陣」`,
      gravityDir: 'up',
      iceCount: 0,
      jellyCount: 10,
      lockCount: 0,
      preSpawnSpecials: isBossStage ? 2 : 1,
      fourMatchBonus: 160,
      isBossStage,
      boardTintA: 'rgba(243, 224, 255, 0.92)',
      boardTintB: 'rgba(255, 240, 249, 0.96)',
    };
  }
  return {
    chapterIndex,
    name: `💎 第 ${chapterIndex} 章 · 皇家全能奇蹟陣`,
    badge: isBossStage ? '💎 終極 Boss 關' : '全能挑戰：冰＋凍＋鎖',
    desc: '三大王國機關齊聚！開局附送雙特效糖果，盡情引爆滿屏彩虹連消！',
    nextUnlockHint: `第 ${chapterIndex * 10 + 1} 關切換：「👑 冰封焦糖城堡」`,
    gravityDir: 'down',
    iceCount: 6,
    jellyCount: 6,
    lockCount: 4,
    preSpawnSpecials: 2,
    fourMatchBonus: 180,
    isBossStage,
    boardTintA: 'rgba(209, 250, 229, 0.90)',
    boardTintB: 'rgba(245, 253, 250, 0.96)',
  };
}

function getLevelRankTitle(level: number): string {
  if (level <= 1) return '糖果見習生';
  if (level === 2) return '甜心新星';
  if (level <= 4) return '蜂蜜探險家';
  if (level <= 7) return '條紋指揮官';
  if (level <= 10) return '彩豆魔導師';
  if (level <= 20) return '冰晶守護使';
  if (level <= 30) return '果凍派對王';
  if (level <= 40) return '焦糖破鎖師';
  if (level <= 50) return '星雲浮空神';
  return '傳說精靈神';
}

function getCrushLevelConfig(level: number): CrushModeConfig {
  const safeLv = Math.max(1, Math.floor(level));
  const chapter = getLevelChapterConfig(safeLv);
  const activeKindCount = safeLv <= 2 ? 5 : 6;
  const movesLimit =
    safeLv === 1
      ? 20
      : safeLv <= 3
      ? 22
      : Math.min(28, 22 + Math.floor((safeLv - 3) / 3)) + (chapter.isBossStage ? 2 : 0);
  const targetScore =
    safeLv === 1
      ? 1400
      : safeLv === 2
      ? 2000
      : Math.round(2300 + (safeLv - 3) * 520 + (chapter.isBossStage ? 350 : 0));
  const oneStarScore = Math.round(targetScore * 0.58);
  const threeStarScore = Math.round(targetScore * 1.48);
  const scoreMultiplier = Number(
    (1 + Math.min(0.65, (safeLv - 1) * 0.04) + (chapter.isBossStage ? 0.25 : 0)).toFixed(2)
  );
  const guardian = CANDY_KINDS[(safeLv - 1) % CANDY_KINDS.length];
  const levelTitle = getLevelRankTitle(safeLv);

  return {
    id: 'level',
    label: `第 ${safeLv} 關 · ${levelTitle}`,
    shortDesc: `第 ${safeLv} 關目標 ${targetScore.toLocaleString()} 分（${chapter.badge} · ${scoreMultiplier}× 倍率）`,
    movesLimit,
    timeLimitSec: null,
    oneStarScore,
    targetScore,
    threeStarScore,
    scoreMultiplier,
    activeKindCount,
    levelNumber: safeLv,
    levelTitle,
    guardian,
    chapter,
  };
}

let nextUid = 1;
function makeSimTile(kind: number, special: CandySpecial, r: number, c: number): SimTile {
  nextUid += 1;
  return {
    uid: nextUid,
    kind,
    special,
    locked: false,
    x: c,
    y: r,
    targetX: c,
    targetY: r,
    vy: 0,
    scaleX: 1,
    scaleY: 1,
    zBoost: 0,
    spawnPop: 1,
  };
}

function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

function parseKey(k: string): [number, number] {
  const [r, c] = k.split(',').map(Number);
  return [r, c];
}

function randomKind(exclude: number[] = [], activeKindCount = CANDY_KINDS.length): number {
  const limit = Math.max(4, Math.min(CANDY_KINDS.length, activeKindCount));
  const pool = CANDY_KINDS.slice(0, limit)
    .map((k) => k.kind)
    .filter((k) => !exclude.includes(k));
  if (pool.length === 0) {
    return Math.floor(Math.random() * limit);
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

interface MatchRun {
  dir: 'h' | 'v';
  kind: number;
  cells: Array<[number, number]>;
}

interface MatchAnalysis {
  matchedKeys: Set<string>;
  spawns: Array<{ r: number; c: number; kind: number; special: CandySpecial }>;
  matchLabel: string | null;
}

function analyzeBoardMatches(
  board: (SimTile | null)[][],
  preferA?: [number, number],
  preferB?: [number, number]
): MatchAnalysis {
  const runs: MatchRun[] = [];

  for (let r = 0; r < GRID_SIZE; r += 1) {
    let c = 0;
    while (c < GRID_SIZE) {
      const tile = board[r][c];
      if (!tile || tile.kind < 0) {
        c += 1;
        continue;
      }
      let end = c + 1;
      while (end < GRID_SIZE && board[r][end]?.kind === tile.kind) {
        end += 1;
      }
      if (end - c >= 3) {
        const cells: Array<[number, number]> = [];
        for (let k = c; k < end; k += 1) cells.push([r, k]);
        runs.push({ dir: 'h', kind: tile.kind, cells });
      }
      c = end;
    }
  }

  for (let c = 0; c < GRID_SIZE; c += 1) {
    let r = 0;
    while (r < GRID_SIZE) {
      const tile = board[r][c];
      if (!tile || tile.kind < 0) {
        r += 1;
        continue;
      }
      let end = r + 1;
      while (end < GRID_SIZE && board[end][c]?.kind === tile.kind) {
        end += 1;
      }
      if (end - r >= 3) {
        const cells: Array<[number, number]> = [];
        for (let k = r; k < end; k += 1) cells.push([k, c]);
        runs.push({ dir: 'v', kind: tile.kind, cells });
      }
      r = end;
    }
  }

  const matchedKeys = new Set<string>();
  if (runs.length === 0) {
    return { matchedKeys, spawns: [], matchLabel: null };
  }

  const hRunIdxByCell = new Map<string, number>();
  const vRunIdxByCell = new Map<string, number>();
  runs.forEach((run, idx) => {
    for (const [rr, cc] of run.cells) {
      const k = keyOf(rr, cc);
      matchedKeys.add(k);
      if (run.dir === 'h') hRunIdxByCell.set(k, idx);
      else vRunIdxByCell.set(k, idx);
    }
  });

  const parent = runs.map((_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  for (const [cellKey, hIdx] of hRunIdxByCell.entries()) {
    const vIdx = vRunIdxByCell.get(cellKey);
    if (vIdx !== undefined && runs[hIdx].kind === runs[vIdx].kind) {
      union(hIdx, vIdx);
    }
  }

  const groups = new Map<number, MatchRun[]>();
  runs.forEach((run, idx) => {
    const root = find(idx);
    const arr = groups.get(root) || [];
    arr.push(run);
    groups.set(root, arr);
  });

  const spawns: Array<{ r: number; c: number; kind: number; special: CandySpecial }> = [];
  let matchLabel: string | null = null;

  for (const groupRuns of groups.values()) {
    const kind = groupRuns[0].kind;
    const cellSet = new Set<string>();
    let hasH = false;
    let hasV = false;
    let maxLineLen = 0;
    let longestDir: 'h' | 'v' = 'h';

    for (const r of groupRuns) {
      if (r.dir === 'h') hasH = true;
      else hasV = true;
      if (r.cells.length > maxLineLen) {
        maxLineLen = r.cells.length;
        longestDir = r.dir;
      }
      for (const [rr, cc] of r.cells) cellSet.add(keyOf(rr, cc));
    }

    let spawnSpecial: CandySpecial | null = null;
    if (maxLineLen >= 5) {
      spawnSpecial = 'color-bomb';
      matchLabel = 'COLOR BOMB!';
    } else if (hasH && hasV) {
      spawnSpecial = 'wrapped';
      if (!matchLabel) matchLabel = 'WRAPPED!';
    } else if (maxLineLen === 4) {
      spawnSpecial = longestDir === 'h' ? 'striped-v' : 'striped-h';
      if (!matchLabel) matchLabel = 'STRIPED!';
    }

    if (spawnSpecial) {
      let pivot: [number, number] | null = null;
      if (preferA && cellSet.has(keyOf(preferA[0], preferA[1]))) {
        pivot = preferA;
      } else if (preferB && cellSet.has(keyOf(preferB[0], preferB[1]))) {
        pivot = preferB;
      } else if (hasH && hasV) {
        for (const ck of cellSet) {
          if (hRunIdxByCell.has(ck) && vRunIdxByCell.has(ck)) {
            pivot = parseKey(ck);
            break;
          }
        }
      }
      if (!pivot) {
        const longestRun = groupRuns.find((gr) => gr.cells.length === maxLineLen) || groupRuns[0];
        pivot = longestRun.cells[Math.floor(longestRun.cells.length / 2)];
      }
      spawns.push({
        r: pivot[0],
        c: pivot[1],
        kind: spawnSpecial === 'color-bomb' ? -1 : kind,
        special: spawnSpecial,
      });
    }
  }

  return { matchedKeys, spawns, matchLabel };
}

function findFirstValidMove(board: (SimTile | null)[][]): [[number, number], [number, number]] | null {
  const dirs: Array<[number, number]> = [
    [0, 1],
    [1, 0],
  ];

  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      const a = board[r][c];
      if (!a || a.locked) continue;

      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= GRID_SIZE || nc >= GRID_SIZE) continue;
        const b = board[nr][nc];
        if (!b || b.locked) continue;

        if (a.special === 'color-bomb' || b.special === 'color-bomb') {
          return [
            [r, c],
            [nr, nc],
          ];
        }
        if (a.special !== 'normal' && b.special !== 'normal') {
          return [
            [r, c],
            [nr, nc],
          ];
        }
        if (a.kind === b.kind) continue;

        board[r][c] = b;
        board[nr][nc] = a;
        const res = analyzeBoardMatches(board);
        board[r][c] = a;
        board[nr][nc] = b;

        if (res.matchedKeys.size > 0) {
          return [
            [r, c],
            [nr, nc],
          ];
        }
      }
    }
  }
  return null;
}

function emptyOverlaysGrid(): CellOverlay[][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, (): CellOverlay => ({ type: 'none', hp: 0 }))
  );
}

function countBoardObstacles(board: (SimTile | null)[][], overlays: CellOverlay[][]): number {
  let total = 0;
  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      if (overlays[r]?.[c]?.type !== 'none' && overlays[r][c].hp > 0) total += 1;
      if (board[r]?.[c]?.locked) total += 1;
    }
  }
  return total;
}

function buildFreshBoard(activeKindCount = CANDY_KINDS.length): SimTile[][] {
  const limit = Math.max(4, Math.min(CANDY_KINDS.length, activeKindCount));
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const grid: SimTile[][] = [];
    for (let r = 0; r < GRID_SIZE; r += 1) {
      const row: SimTile[] = [];
      for (let c = 0; c < GRID_SIZE; c += 1) {
        const forbidden: number[] = [];
        if (c >= 2 && row[c - 1].kind === row[c - 2].kind) {
          forbidden.push(row[c - 1].kind);
        }
        if (r >= 2 && grid[r - 1][c].kind === grid[r - 2][c].kind) {
          forbidden.push(grid[r - 1][c].kind);
        }
        row.push(makeSimTile(randomKind(forbidden, limit), 'normal', r, c));
      }
      grid.push(row);
    }
    if (findFirstValidMove(grid)) {
      return grid;
    }
  }

  const fallback: SimTile[][] = [];
  for (let r = 0; r < GRID_SIZE; r += 1) {
    const row: SimTile[] = [];
    for (let c = 0; c < GRID_SIZE; c += 1) {
      row.push(makeSimTile((r * 2 + c) % limit, 'normal', r, c));
    }
    fallback.push(row);
  }
  return fallback;
}

function buildSymmetricCoords(patternSeed: number): Array<[number, number]> {
  const coords: Array<[number, number]> = [];
  const variant = Math.abs(patternSeed) % 4;
  if (variant === 0) {
    // Center diamond + inner ring
    for (let r = 1; r <= 6; r += 1) {
      for (let c = 1; c <= 6; c += 1) {
        const dist = Math.abs(r - 3.5) + Math.abs(c - 3.5);
        if (dist <= 3.1 && dist >= 1.0) coords.push([r, c]);
      }
    }
  } else if (variant === 1) {
    // Twin vertical ribbons
    for (let r = 1; r <= 6; r += 1) {
      coords.push([r, 2], [r, 5]);
    }
  } else if (variant === 2) {
    // Checkerboard center garden
    for (let r = 2; r <= 5; r += 1) {
      for (let c = 2; c <= 5; c += 1) {
        if ((r + c) % 2 === 0) coords.push([r, c]);
      }
    }
    coords.push([1, 1], [1, 6], [6, 1], [6, 6]);
  } else {
    // Cross & corners
    for (let i = 1; i <= 6; i += 1) {
      coords.push([3, i], [4, i]);
    }
  }
  // Deduplicate & preserve order
  const seen = new Set<string>();
  return coords.filter(([r, c]) => {
    const k = keyOf(r, c);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function buildChapterStageSetup(
  activeKindCount: number,
  chapter: CrushChapterMeta,
  levelNumber = 1
): { board: SimTile[][]; overlays: CellOverlay[][]; obstacleTotal: number } {
  const board = buildFreshBoard(activeKindCount);
  const overlays = emptyOverlaysGrid();
  const candidates = buildSymmetricCoords(levelNumber);

  // Place Frosting (Ice) cells
  let placedIce = 0;
  for (let i = 0; i < candidates.length && placedIce < chapter.iceCount; i += 1) {
    const [r, c] = candidates[i];
    overlays[r][c] = { type: 'ice', hp: 1 };
    placedIce += 1;
  }

  // Place Berry Jelly cells (every second cell gets 2 layers!)
  let placedJelly = 0;
  for (let i = candidates.length - 1; i >= 0 && placedJelly < chapter.jellyCount; i -= 1) {
    const [r, c] = candidates[i];
    if (overlays[r][c].type === 'none') {
      overlays[r][c] = { type: 'jelly', hp: placedJelly % 2 === 0 ? 2 : 1 };
      placedJelly += 1;
    }
  }

  // Place Pre-spawned Special Candies (Chapter perks / Boss 10th-level fiesta!)
  const specialSpots: Array<[number, number]> = [
    [2, 2],
    [5, 5],
    [2, 5],
    [5, 2],
  ];
  for (let s = 0; s < Math.min(chapter.preSpawnSpecials, specialSpots.length); s += 1) {
    const [sr, sc] = specialSpots[s];
    const tile = board[sr][sc];
    if (tile) {
      if (chapter.isBossStage && s === 0) {
        tile.kind = -1;
        tile.special = 'color-bomb';
      } else {
        tile.special = s % 2 === 0 ? 'striped-h' : 'wrapped';
      }
      tile.spawnPop = 0.25;
    }
  }

  // Place Caramel Ribbon Locks on normal non-special tiles, ensuring a valid move remains
  const lockPool = [
    [1, 3],
    [1, 4],
    [6, 3],
    [6, 4],
    [3, 1],
    [4, 1],
    [3, 6],
    [4, 6],
    [3, 3],
    [4, 4],
  ];
  const lockedCoords: Array<[number, number]> = [];
  for (let i = 0; i < lockPool.length && lockedCoords.length < chapter.lockCount; i += 1) {
    const [lr, lc] = lockPool[(i + levelNumber) % lockPool.length];
    const t = board[lr][lc];
    if (t && t.special === 'normal' && !t.locked) {
      t.locked = true;
      lockedCoords.push([lr, lc]);
    }
  }

  // Guarantee board still starts with a legal unlocked swap
  while (!findFirstValidMove(board) && lockedCoords.length > 0) {
    const [ur, uc] = lockedCoords.pop()!;
    const t = board[ur][uc];
    if (t) t.locked = false;
  }

  return {
    board,
    overlays,
    obstacleTotal: countBoardObstacles(board, overlays),
  };
}

function shuffleExistingBoard(
  board: (SimTile | null)[][],
  activeKindCount = CANDY_KINDS.length,
  gravityDir: 'down' | 'up' = 'down'
): SimTile[][] {
  const lockedPositions = new Set<string>();
  const unlockedPool: Array<{ kind: number; special: CandySpecial }> = [];
  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      const t = board[r][c];
      if (!t) continue;
      if (t.locked) {
        lockedPositions.add(keyOf(r, c));
      } else {
        unlockedPool.push({ kind: t.kind, special: t.special });
      }
    }
  }

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const shuffled = [...unlockedPool].sort(() => Math.random() - 0.5);
    const next: SimTile[][] = [];
    let idx = 0;
    for (let r = 0; r < GRID_SIZE; r += 1) {
      const row: SimTile[] = [];
      for (let c = 0; c < GRID_SIZE; c += 1) {
        const existing = board[r][c];
        if (lockedPositions.has(keyOf(r, c)) && existing) {
          const kept = makeSimTile(existing.kind, existing.special, r, c);
          kept.locked = true;
          row.push(kept);
        } else {
          const spec = shuffled[idx++] || {
            kind: randomKind([], activeKindCount),
            special: 'normal' as CandySpecial,
          };
          const tile = makeSimTile(spec.kind, spec.special, r, c);
          tile.y = gravityDir === 'up' ? r + 0.65 : r - 0.65;
          tile.vy = gravityDir === 'up' ? -2 : 2;
          row.push(tile);
        }
      }
      next.push(row);
    }
    if (analyzeBoardMatches(next).matchedKeys.size === 0 && findFirstValidMove(next)) {
      return next;
    }
  }
  return buildFreshBoard(activeKindCount);
}

interface ExpandBlastResult {
  cleared: Set<string>;
  triggeredSpecials: Array<{ r: number; c: number; special: CandySpecial; color: string }>;
}

function expandClearQueue(
  board: (SimTile | null)[][],
  initialKeys: Set<string>,
  spawnCellsToKeep: Set<string>
): ExpandBlastResult {
  const cleared = new Set<string>();
  const triggeredSpecials: Array<{ r: number; c: number; special: CandySpecial; color: string }> = [];
  const queue: string[] = [];

  for (const k of initialKeys) {
    if (!spawnCellsToKeep.has(k)) {
      cleared.add(k);
      queue.push(k);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const curKey = queue[head];
    head += 1;
    const [r, c] = parseKey(curKey);
    const tile = board[r][c];
    if (!tile) continue;

    const tileColor =
      tile.kind >= 0 ? CANDY_KINDS[tile.kind]?.accentHex || '#ec4899' : '#fbbf24';

    const addCell = (rr: number, cc: number) => {
      if (rr < 0 || rr >= GRID_SIZE || cc < 0 || cc >= GRID_SIZE) return;
      const nk = keyOf(rr, cc);
      if (spawnCellsToKeep.has(nk) || cleared.has(nk)) return;
      cleared.add(nk);
      queue.push(nk);
    };

    if (tile.special === 'striped-h') {
      triggeredSpecials.push({ r, c, special: 'striped-h', color: tileColor });
      for (let cc = 0; cc < GRID_SIZE; cc += 1) addCell(r, cc);
    } else if (tile.special === 'striped-v') {
      triggeredSpecials.push({ r, c, special: 'striped-v', color: tileColor });
      for (let rr = 0; rr < GRID_SIZE; rr += 1) addCell(rr, c);
    } else if (tile.special === 'wrapped') {
      triggeredSpecials.push({ r, c, special: 'wrapped', color: tileColor });
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          addCell(r + dr, c + dc);
        }
      }
    } else if (tile.special === 'color-bomb') {
      triggeredSpecials.push({ r, c, special: 'color-bomb', color: '#fbbf24' });
      const counts = new Array(CANDY_KINDS.length).fill(0);
      for (let rr = 0; rr < GRID_SIZE; rr += 1) {
        for (let cc = 0; cc < GRID_SIZE; cc += 1) {
          const t = board[rr][cc];
          if (t && t.kind >= 0) counts[t.kind] += 1;
        }
      }
      let bestKind = 0;
      for (let k = 1; k < counts.length; k += 1) {
        if (counts[k] > counts[bestKind]) bestKind = k;
      }
      for (let rr = 0; rr < GRID_SIZE; rr += 1) {
        for (let cc = 0; cc < GRID_SIZE; cc += 1) {
          if (board[rr][cc]?.kind === bestKind) addCell(rr, cc);
        }
      }
    }
  }

  return { cleared, triggeredSpecials };
}

function getCandyPraise(comboNum: number, clearedCount: number): { text: string; subtext: string } | null {
  if (comboNum >= 5 || clearedCount >= 18) return { text: 'Sugar Crush!', subtext: '夢幻連消大爆發' };
  if (comboNum === 4 || clearedCount >= 13) return { text: 'Divine!', subtext: '超神糖果連鎖' };
  if (comboNum === 3 || clearedCount >= 9) return { text: 'Delicious!', subtext: '極致美味連擊' };
  if (comboNum === 2 || clearedCount >= 6) return { text: 'Tasty!', subtext: '甜蜜雙重連擊' };
  return null;
}

function drawRoundedRectPath(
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

function drawCandySprite(
  ctx: CanvasRenderingContext2D,
  sprites: CandySpriteBank | null,
  kind: number,
  special: CandySpecial,
  cx: number,
  cy: number,
  size: number,
  scaleX: number,
  scaleY: number,
  alpha: number,
  rotRad: number = 0
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(cx, cy);
  if (rotRad !== 0) ctx.rotate(rotRad);
  ctx.scale(scaleX, scaleY);

  // Subtle drop shadow directly underneath each floating candy
  ctx.save();
  ctx.fillStyle = 'rgba(90, 20, 48, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.36, size * 0.32, size * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (sprites) {
    let spriteCanvas: HTMLCanvasElement;
    if (special === 'color-bomb' || kind < 0) {
      spriteCanvas = sprites.colorBomb;
    } else if (special === 'striped-h') {
      spriteCanvas = sprites.stripedH[kind] || sprites.normal[0];
    } else if (special === 'striped-v') {
      spriteCanvas = sprites.stripedV[kind] || sprites.normal[0];
    } else if (special === 'wrapped') {
      spriteCanvas = sprites.wrapped[kind] || sprites.normal[0];
    } else {
      spriteCanvas = sprites.normal[kind] || sprites.normal[0];
    }
    ctx.drawImage(spriteCanvas, -size / 2, -size / 2, size, size);
  } else {
    // Instant glossy sphere fallback during initial ~30ms sprite decode
    const color = kind >= 0 ? CANDY_KINDS[kind]?.accentHex || '#ec4899' : '#4a2511';
    const r = size * 0.38;
    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, color);
    grad.addColorStop(1, color);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.restore();
}

export const CandyCrushGame: React.FC<CandyCrushGameProps> = ({
  isActiveTab = true,
  isFullscreen = false,
  onOpenMyRecords,
}) => {
  const {
    getCloudHighScore,
    getPublicStageBest,
    saveGameScore,
    isVerifiedGoogleUser,
    signInWithGoogle,
    isAuthBusy,
    crushProgress,
    saveCrushLevelProgress,
  } = useFirebase();
  const { progress, earnCoins, unlockCardFree } = useKingdomProgress();

  const [modeId, setModeId] = useState<CrushModeConfig['id']>('level');
  const [playingLevel, setPlayingLevel] = useState<number>(() =>
    Math.max(1, crushProgress.level)
  );
  const activeMode = useMemo<CrushModeConfig>(() => {
    if (modeId === 'level') {
      return getCrushLevelConfig(playingLevel);
    }
    return STATIC_MODES.find((m) => m.id === modeId) || STATIC_MODES[0];
  }, [modeId, playingLevel]);

  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState<number>(activeMode.movesLimit ?? 20);
  const [timeLeft, setTimeLeft] = useState<number>(activeMode.timeLimitSec ?? 60);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(1);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [isLockedAnimating, setIsLockedAnimating] = useState(false);

  const [hintCharges, setHintCharges] = useState(3);
  const [shuffleCharges, setShuffleCharges] = useState(2);

  const [highScore, setHighScore] = useState(0);
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [syncStatus, setSyncStatus] = useState<'cloud' | 'anonymous' | 'local' | null>(null);
  const [levelSyncStatus, setLevelSyncStatus] = useState<'cloud' | 'local' | null>(null);
  const [bonusCardName, setBonusCardName] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundFx.getIsMuted());

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const spritesRef = useRef<CandySpriteBank | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const tray = trayRef.current;
    if (!canvas && !tray) return;

    const blockTouchGesture = (e: TouchEvent) => {
      const target = e.target;
      if (target instanceof Element && target.closest('button, a, input, select, textarea')) {
        return;
      }
      if (e.touches.length <= 1 && e.cancelable) {
        e.preventDefault();
      }
    };

    if (canvas) {
      canvas.addEventListener('touchstart', blockTouchGesture, { passive: false });
      canvas.addEventListener('touchmove', blockTouchGesture, { passive: false });
    }
    if (tray) {
      tray.addEventListener('touchstart', blockTouchGesture, { passive: false });
      tray.addEventListener('touchmove', blockTouchGesture, { passive: false });
    }

    return () => {
      if (canvas) {
        canvas.removeEventListener('touchstart', blockTouchGesture);
        canvas.removeEventListener('touchmove', blockTouchGesture);
      }
      if (tray) {
        tray.removeEventListener('touchstart', blockTouchGesture);
        tray.removeEventListener('touchmove', blockTouchGesture);
      }
    };
  }, []);

  const [initialStage] = useState(() =>
    buildChapterStageSetup(activeMode.activeKindCount, activeMode.chapter, activeMode.levelNumber)
  );
  const [obstacleTotal, setObstacleTotal] = useState<number>(initialStage.obstacleTotal);
  const [obstacleRemaining, setObstacleRemaining] = useState<number>(initialStage.obstacleTotal);

  const scoreRef = useRef(0);
  const movesLeftRef = useRef(activeMode.movesLimit ?? 20);
  const elapsedRef = useRef(0);
  const maxComboRef = useRef(1);
  const obstacleTotalRef = useRef(initialStage.obstacleTotal);
  obstacleTotalRef.current = obstacleTotal;
  const obstaclesClearedBonusRef = useRef(false);
  const activeModeRef = useRef(activeMode);
  activeModeRef.current = activeMode;
  const playingLevelRef = useRef(playingLevel);
  playingLevelRef.current = playingLevel;
  const crushProgressRef = useRef(crushProgress);
  crushProgressRef.current = crushProgress;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const isGameOverRef = useRef(isGameOver);
  isGameOverRef.current = isGameOver;
  const isActiveTabRef = useRef(isActiveTab);
  isActiveTabRef.current = isActiveTab;
  const finalizedRef = useRef(false);

  // Self-contained 60fps simulation engine state (never triggers per-frame React re-renders!)
  const engineRef = useRef<{
    board: (SimTile | null)[][];
    overlays: CellOverlay[][];
    phase: 'idle' | 'swapping' | 'reverting' | 'falling';
    phaseTimer: number;
    pendingSwap: {
      r1: number;
      c1: number;
      r2: number;
      c2: number;
      tileA: SimTile;
      tileB: SimTile;
    } | null;
    comboChain: number;
    selectedCell: [number, number] | null;
    activeHint: [[number, number], [number, number]] | null;
    activeHintTimer: number;
    idleHint: [[number, number], [number, number]] | null;
    lastMoveAt: number;
    drag: {
      active: boolean;
      r: number;
      c: number;
      startX: number;
      startY: number;
      dx: number;
      dy: number;
    } | null;
    dyingTiles: DyingTile[];
    particles: ParticleFx[];
    beams: BeamFx[];
    shockwaves: ShockwaveFx[];
    lightnings: LightningFx[];
    floatScores: FloatScoreFx[];
    praise: PraiseFx | null;
  }>({
    board: initialStage.board,
    overlays: initialStage.overlays,
    phase: 'idle',
    phaseTimer: 0,
    pendingSwap: null,
    comboChain: 0,
    selectedCell: null,
    activeHint: null,
    activeHintTimer: 0,
    idleHint: null,
    lastMoveAt: performance.now(),
    drag: null,
    dyingTiles: [],
    particles: [],
    beams: [],
    shockwaves: [],
    lightnings: [],
    floatScores: [],
    praise: null,
  });

  // Preload & process the 6 Kingdom Spirit glossy candy medallions once
  useEffect(() => {
    mountedRef.current = true;
    const unsubscribeAudio = soundFx.subscribe(setIsMuted);
    void loadCandySprites().then((bank) => {
      if (mountedRef.current) {
        spritesRef.current = bank;
      }
    });
    return () => {
      mountedRef.current = false;
      unsubscribeAudio();
    };
  }, []);

  // Load saved local & cloud high score per mode
  useEffect(() => {
    let localBest = 0;
    try {
      const saved = localStorage.getItem(`pairmaster_crush_high_${modeId}_candy-crush`);
      if (saved) localBest = parseInt(saved, 10) || 0;
    } catch {
      // ignore
    }
    const cloudBest = getCloudHighScore('crush', modeId, 'candy-crush');
    setHighScore(Math.max(localBest, cloudBest));
  }, [modeId, getCloudHighScore]);

  // If cloud crushProgress loads higher after signing in while idle on level mode, sync cleanly
  useEffect(() => {
    if (
      modeId === 'level' &&
      !hasStarted &&
      !isGameOver &&
      engineRef.current.phase === 'idle' &&
      crushProgress.level > playingLevel
    ) {
      const targetCfg = getCrushLevelConfig(crushProgress.level);
      setPlayingLevel(crushProgress.level);
      movesLeftRef.current = targetCfg.movesLimit ?? 20;
      setMovesLeft(targetCfg.movesLimit ?? 20);
      const setup = buildChapterStageSetup(
        targetCfg.activeKindCount,
        targetCfg.chapter,
        targetCfg.levelNumber
      );
      engineRef.current.board = setup.board;
      engineRef.current.overlays = setup.overlays;
      obstaclesClearedBonusRef.current = false;
      setObstacleTotal(setup.obstacleTotal);
      setObstacleRemaining(setup.obstacleTotal);
    }
  }, [crushProgress.level, hasStarted, isGameOver, modeId, playingLevel]);

  const finishRound = useCallback(
    (finalScoreValue: number, won: boolean, surplusMoves = 0) => {
      if (finalizedRef.current) return;
      finalizedRef.current = true;

      const mode = activeModeRef.current;
      const moveBonus = won && surplusMoves > 0 ? surplusMoves * 120 : 0;
      const grandTotal = finalScoreValue + moveBonus;

      if (moveBonus > 0) {
        setScore(grandTotal);
        scoreRef.current = grandTotal;
      }

      setIsGameOver(true);
      setIsVictory(won);
      setIsLockedAnimating(false);

      if (won) {
        soundFx.playCrushVictory();
        confetti({ particleCount: 95, spread: 80, origin: { y: 0.6 } });
      } else {
        soundFx.playCrushMatch(2);
      }

      const stars =
        grandTotal >= mode.threeStarScore
          ? 3
          : grandTotal >= mode.targetScore
          ? 2
          : grandTotal >= mode.oneStarScore
          ? 1
          : 0;

      const baseEarned = Math.max(8, Math.round(grandTotal / 140) + (won ? 12 : 0));
      const earned = mode.chapter.isBossStage ? Math.round(baseEarned * 1.5) : baseEarned;
      setCoinsAwarded(earned);
      earnCoins(earned);

      if (mode.id === 'level' && won) {
        const curProg = crushProgressRef.current;
        const curLv = playingLevelRef.current;
        const nextLevelUnlocked = Math.max(curProg.level, curLv + 1);
        void saveCrushLevelProgress({
          level: nextLevelUnlocked,
          totalStars: curProg.totalStars + Math.max(1, stars),
          clearedCount: curProg.clearedCount + 1,
        }).then((lvRes) => {
          if (mountedRef.current) {
            setLevelSyncStatus(lvRes);
          }
        });
      }

      if (won && stars === 3) {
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

      const storageKey = `pairmaster_crush_high_${mode.id}_candy-crush`;
      setHighScore((prev) => {
        const next = Math.max(prev, grandTotal);
        try {
          localStorage.setItem(storageKey, String(next));
        } catch {
          // ignore
        }
        return next;
      });

      void saveGameScore({
        gameMode: 'crush',
        themeId: 'candy-crush',
        themeName: '精靈星願碰碰樂',
        difficultyId: mode.id,
        score: grandTotal,
        timeSec: Math.max(1, elapsedRef.current),
        maxCombo: Math.max(1, maxComboRef.current),
        stars: Math.max(1, stars),
      }).then((syncRes) => {
        if (mountedRef.current) {
          setSyncStatus(syncRes);
        }
      });
    },
    [earnCoins, progress.unlockedCardIds, saveCrushLevelProgress, saveGameScore, unlockCardFree]
  );

  const triggerClearAndFall = useCallback(
    (
      forcedKeys?: Set<string>,
      preferA?: [number, number],
      preferB?: [number, number],
      extraLightnings?: LightningFx[],
      overridePraise?: { text: string; subtext: string } | null
    ): boolean => {
      const eng = engineRef.current;
      const board = eng.board;

      let toClear = forcedKeys;
      let spawns: Array<{ r: number; c: number; kind: number; special: CandySpecial }> = [];
      let spawnSet = new Set<string>();
      let triggeredSpecials: ExpandBlastResult['triggeredSpecials'] = [];
      let labelPraise: { text: string; subtext: string } | null = overridePraise ?? null;

      if (!toClear || toClear.size === 0) {
        const analysis = analyzeBoardMatches(board, preferA, preferB);
        if (analysis.matchedKeys.size === 0) {
          return false;
        }
        spawns = analysis.spawns;
        spawnSet = new Set(spawns.map((s) => keyOf(s.r, s.c)));
        const expanded = expandClearQueue(board, analysis.matchedKeys, spawnSet);
        toClear = expanded.cleared;
        triggeredSpecials = expanded.triggeredSpecials;
        for (const k of analysis.matchedKeys) toClear.add(k);
        if (!labelPraise && analysis.matchLabel) {
          labelPraise = { text: analysis.matchLabel, subtext: '特殊糖果誕生！' };
        }
      } else {
        const expanded = expandClearQueue(board, toClear, new Set());
        toClear = expanded.cleared;
        triggeredSpecials = expanded.triggeredSpecials;
      }

      eng.comboChain += 1;
      const nextCombo = eng.comboChain;
      setCombo(nextCombo);
      if (nextCombo > maxComboRef.current) {
        maxComboRef.current = nextCombo;
        setMaxCombo(nextCombo);
      }

      soundFx.playCrushMatch(Math.min(nextCombo, 6));
      if (triggeredSpecials.length > 0 || spawns.length > 0) {
        soundFx.playCrushPowerup();
      }

      const chapter = activeModeRef.current.chapter;
      const basePoints =
        toClear.size * 35 + spawns.length * (100 + chapter.fourMatchBonus);
      const clearCoords = Array.from(toClear).map(parseKey);
      let obstacleBonus = 0;

      // Damage Ice & Berry Jelly cell overlays on all cleared/blasted cells
      for (const [rr, cc] of clearCoords) {
        const ov = eng.overlays[rr]?.[cc];
        if (ov && ov.type !== 'none' && ov.hp > 0) {
          const hitType = ov.type;
          ov.hp -= 1;
          obstacleBonus += 160;
          if (ov.hp <= 0) {
            eng.overlays[rr][cc] = { type: 'none', hp: 0 };
          }
          const ovPalette =
            hitType === 'ice'
              ? ['#e0f2fe', '#7dd3fc', '#38bdf8']
              : ['#ffe4e6', '#fb7185', '#f43f5e'];
          for (let s = 0; s < 5; s += 1) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2.0 + Math.random() * 3.6;
            eng.particles.push({
              x: cc + 0.5,
              y: rr + 0.5,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 0.8,
              radius: 0.055 + Math.random() * 0.05,
              color: ovPalette[s % ovPalette.length],
              age: 0,
              duration: 0.34 + Math.random() * 0.14,
            });
          }
        }
      }

      // Compute centroid & spawn canvas FX
      const sumR = clearCoords.reduce((acc, [rr]) => acc + rr, 0);
      const sumC = clearCoords.reduce((acc, [, cc]) => acc + cc, 0);
      const midR = clearCoords.length > 0 ? sumR / clearCoords.length : 3.5;
      const midC = clearCoords.length > 0 ? sumC / clearCoords.length : 3.5;

      for (const spec of triggeredSpecials) {
        if (spec.special === 'striped-h') {
          eng.beams.push({ dir: 'h', index: spec.r, color: spec.color, age: 0, duration: 0.3 });
        } else if (spec.special === 'striped-v') {
          eng.beams.push({ dir: 'v', index: spec.c, color: spec.color, age: 0, duration: 0.3 });
        } else if (spec.special === 'wrapped') {
          eng.shockwaves.push({
            x: spec.c + 0.5,
            y: spec.r + 0.5,
            color: spec.color,
            age: 0,
            duration: 0.36,
          });
        }
      }

      if (extraLightnings && extraLightnings.length > 0) {
        eng.lightnings.push(...extraLightnings);
      }

      // Pop cleared candies or break caramel ribbon locks
      const sparksPerTile = clearCoords.length > 14 ? 3 : 4;
      for (const ck of toClear) {
        if (spawnSet.has(ck)) continue;
        const [rr, cc] = parseKey(ck);
        const tile = board[rr][cc];
        if (tile) {
          if (tile.locked) {
            tile.locked = false;
            tile.scaleX = 1.24;
            tile.scaleY = 0.82;
            obstacleBonus += 220;
            const goldPalette = ['#fef08a', '#fbbf24', '#f59e0b'];
            for (let s = 0; s < 6; s += 1) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 2.2 + Math.random() * 3.8;
              eng.particles.push({
                x: cc + 0.5,
                y: rr + 0.5,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 0.9,
                radius: 0.06 + Math.random() * 0.05,
                color: goldPalette[s % goldPalette.length],
                age: 0,
                duration: 0.38 + Math.random() * 0.14,
              });
            }
            continue;
          }

          eng.dyingTiles.push({
            kind: tile.kind,
            special: tile.special,
            x: tile.x,
            y: tile.y,
            age: 0,
            duration: 0.16,
          });
          const palette =
            tile.kind >= 0
              ? CANDY_KINDS[tile.kind]?.sparkColors || ['#ff4d6d', '#ffffff']
              : ['#fbbf24', '#38bdf8', '#ff4d8d'];
          for (let s = 0; s < sparksPerTile; s += 1) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2.4 + Math.random() * 4.2;
            eng.particles.push({
              x: cc + 0.5,
              y: rr + 0.5,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 1.0,
              radius: 0.06 + Math.random() * 0.055,
              color: palette[s % palette.length],
              age: 0,
              duration: 0.36 + Math.random() * 0.14,
            });
          }
        }
        board[rr][cc] = null;
      }

      // Place newly formed special candies on spawn cells
      for (const sp of spawns) {
        const created = makeSimTile(sp.kind, sp.special, sp.r, sp.c);
        created.spawnPop = 0.2;
        board[sp.r][sp.c] = created;
      }

      const remObs = countBoardObstacles(board, eng.overlays);
      setObstacleRemaining(remObs);
      if (obstacleTotalRef.current > 0 && remObs === 0 && !obstaclesClearedBonusRef.current) {
        obstaclesClearedBonusRef.current = true;
        obstacleBonus += 600;
        labelPraise = { text: 'All Clear!', subtext: '全盤機關突破！額外 +600！' };
        confetti({ particleCount: 55, spread: 75, origin: { y: 0.6 } });
      }

      const gained =
        Math.round(
          basePoints * (1 + (nextCombo - 1) * 0.45) * activeModeRef.current.scoreMultiplier
        ) + obstacleBonus;
      scoreRef.current += gained;
      setScore(scoreRef.current);

      if (nextCombo >= 3 || triggeredSpecials.length > 0) {
        confetti({
          particleCount: Math.min(45, 14 + nextCombo * 7),
          spread: 56,
          origin: { y: 0.65 },
        });
      }

      eng.floatScores.push({
        x: midC + 0.5,
        y: midR + 0.5,
        text: `+${gained}`,
        color: nextCombo >= 3 ? '#f59e0b' : '#ec4899',
        age: 0,
        duration: 0.78,
      });

      const praiseChoice = labelPraise?.text === 'All Clear!'
        ? labelPraise
        : getCandyPraise(nextCombo, toClear.size) || labelPraise;
      if (praiseChoice) {
        eng.praise = {
          text: praiseChoice.text,
          subtext: praiseChoice.subtext,
          age: 0,
          duration: 0.85,
        };
      }

      // Bidirectional column gravity (skips pinned caramel-locked tiles)
      const gravityDir = chapter.gravityDir;
      for (let c = 0; c < GRID_SIZE; c += 1) {
        const openRows: number[] = [];
        const survivors: SimTile[] = [];
        if (gravityDir === 'down') {
          for (let r = GRID_SIZE - 1; r >= 0; r -= 1) {
            const t = board[r][c];
            if (t?.locked) {
              t.targetX = c;
              t.targetY = r;
              continue;
            }
            openRows.push(r);
            if (t) survivors.push(t);
          }
        } else {
          for (let r = 0; r < GRID_SIZE; r += 1) {
            const t = board[r][c];
            if (t?.locked) {
              t.targetX = c;
              t.targetY = r;
              continue;
            }
            openRows.push(r);
            if (t) survivors.push(t);
          }
        }

        for (let idx = 0; idx < openRows.length; idx += 1) {
          const targetRow = openRows[idx];
          if (idx < survivors.length) {
            const tile = survivors[idx];
            tile.targetX = c;
            tile.targetY = targetRow;
            board[targetRow][c] = tile;
          } else {
            const spawnIdx = idx - survivors.length;
            const newTile = makeSimTile(
              randomKind([], activeModeRef.current.activeKindCount),
              'normal',
              targetRow,
              c
            );
            if (gravityDir === 'down') {
              newTile.y = -0.9 - spawnIdx * 0.98;
              newTile.vy = 2.5 + c * 0.35;
            } else {
              newTile.y = GRID_SIZE - 0.1 + spawnIdx * 0.98;
              newTile.vy = -(2.5 + c * 0.35);
            }
            board[targetRow][c] = newTile;
          }
        }
      }

      eng.phase = 'falling';
      return true;
    },
    []
  );

  const initiateSwap = useCallback(
    (r1: number, c1: number, r2: number, c2: number) => {
      const eng = engineRef.current;
      if (eng.phase !== 'idle' || isGameOverRef.current || isPausedRef.current) return;
      if (r2 < 0 || r2 >= GRID_SIZE || c2 < 0 || c2 >= GRID_SIZE) return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

      const tileA = eng.board[r1][c1];
      const tileB = eng.board[r2][c2];
      if (!tileA || !tileB) return;

      if (tileA.locked || tileB.locked) {
        soundFx.playCrushMismatch();
        eng.selectedCell = null;
        eng.drag = null;
        setStatusNotice('焦糖鎖住咗精靈！試下在旁邊三連消或用特效炸開佢～');
        window.setTimeout(() => {
          if (mountedRef.current) setStatusNotice(null);
        }, 1500);
        return;
      }

      if (!hasStarted) setHasStarted(true);
      soundFx.unlockAudio();
      soundFx.playCrushSwap();
      eng.lastMoveAt = performance.now();
      eng.selectedCell = null;
      eng.activeHint = null;
      eng.activeHintTimer = 0;
      eng.idleHint = null;
      eng.drag = null;

      // Swap inside logical board + set visual target coordinates
      eng.board[r1][c1] = tileB;
      eng.board[r2][c2] = tileA;
      tileA.targetX = c2;
      tileA.targetY = r2;
      tileA.zBoost = 1;
      tileB.targetX = c1;
      tileB.targetY = r1;
      tileB.zBoost = 0;

      eng.pendingSwap = { r1, c1, r2, c2, tileA, tileB };
      eng.phase = 'swapping';
      eng.phaseTimer = 0.13;
      setIsLockedAnimating(true);
    },
    [hasStarted]
  );

  const startNewGame = useCallback(
    (targetModeId: CrushModeConfig['id'] = modeId, targetLevelOverride?: number) => {
      const safeTargetLv =
        targetLevelOverride !== undefined
          ? Math.max(1, Math.min(crushProgressRef.current.level, targetLevelOverride))
          : Math.max(1, Math.min(crushProgressRef.current.level, playingLevelRef.current));
      const targetMode: CrushModeConfig =
        targetModeId === 'level'
          ? getCrushLevelConfig(safeTargetLv)
          : STATIC_MODES.find((m) => m.id === targetModeId) || STATIC_MODES[0];

      finalizedRef.current = false;

      if (targetModeId === 'level') {
        setPlayingLevel(safeTargetLv);
        playingLevelRef.current = safeTargetLv;
      }

      const eng = engineRef.current;
      const stage = buildChapterStageSetup(
        targetMode.activeKindCount,
        targetMode.chapter,
        targetMode.levelNumber
      );
      eng.board = stage.board;
      eng.overlays = stage.overlays;
      obstaclesClearedBonusRef.current = false;
      setObstacleTotal(stage.obstacleTotal);
      setObstacleRemaining(stage.obstacleTotal);
      eng.phase = 'idle';
      eng.phaseTimer = 0;
      eng.pendingSwap = null;
      eng.comboChain = 0;
      eng.selectedCell = null;
      eng.activeHint = null;
      eng.activeHintTimer = 0;
      eng.idleHint = null;
      eng.lastMoveAt = performance.now();
      eng.drag = null;
      eng.dyingTiles = [];
      eng.particles = [];
      eng.beams = [];
      eng.shockwaves = [];
      eng.lightnings = [];
      eng.floatScores = [];
      eng.praise = null;

      setModeId(targetModeId);
      scoreRef.current = 0;
      setScore(0);
      movesLeftRef.current = targetMode.movesLimit ?? 20;
      setMovesLeft(targetMode.movesLimit ?? 20);
      setTimeLeft(targetMode.timeLimitSec ?? 60);
      elapsedRef.current = 0;
      setElapsedSec(0);
      setCombo(0);
      maxComboRef.current = 1;
      setMaxCombo(1);
      setHasStarted(false);
      setIsPaused(false);
      setIsGameOver(false);
      setIsVictory(false);
      setIsLockedAnimating(false);
      setHintCharges(3);
      setShuffleCharges(2);
      setCoinsAwarded(0);
      setSyncStatus(null);
      setLevelSyncStatus(null);
      setBonusCardName(null);
      setStatusNotice(null);
    },
    [modeId]
  );

  // Elapsed timer & 60s Blitz countdown
  useEffect(() => {
    if (!hasStarted || isPaused || isGameOver || !isActiveTab) return;

    const timer = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSec(elapsedRef.current);
      if (activeMode.timeLimitSec !== null) {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (engineRef.current.phase === 'idle' && !finalizedRef.current) {
              const sc = scoreRef.current;
              finishRound(sc, sc >= activeMode.targetScore, 0);
            }
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [hasStarted, isPaused, isGameOver, isActiveTab, activeMode, finishRound]);

  // Finalize 60s Blitz once cascades finish if clock hit 0 mid-cascade
  useEffect(() => {
    if (
      activeMode.timeLimitSec !== null &&
      timeLeft === 0 &&
      !isLockedAnimating &&
      !isGameOver &&
      !finalizedRef.current
    ) {
      finishRound(scoreRef.current, scoreRef.current >= activeMode.targetScore, 0);
    }
  }, [activeMode, timeLeft, isLockedAnimating, isGameOver, finishRound]);

  // Main 60fps-120fps Retina Canvas Physics + Renderer Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cssSize = 420;
    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      cssSize = rect.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();

    const stepAndRender = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      const eng = engineRef.current;
      const paused = isPausedRef.current || isGameOverRef.current || !isActiveTabRef.current;

      // 1. UPDATE PHYSICS & STATE MACHINE
      if (!paused) {
        // Active & idle hints
        if (eng.activeHintTimer > 0) {
          eng.activeHintTimer -= dt;
          if (eng.activeHintTimer <= 0) eng.activeHint = null;
        }
        if (
          eng.phase === 'idle' &&
          !eng.idleHint &&
          !eng.activeHint &&
          now - eng.lastMoveAt > 4600
        ) {
          eng.idleHint = findFirstValidMove(eng.board);
        }

        // Smooth interpolation for every tile on board
        const swapDamp = 1 - Math.exp(-26 * dt);
        const squishDamp = 1 - Math.exp(-16 * dt);
        const spawnDamp = 1 - Math.exp(-18 * dt);
        let allSettled = true;

        for (let r = 0; r < GRID_SIZE; r += 1) {
          for (let c = 0; c < GRID_SIZE; c += 1) {
            const tile = eng.board[r][c];
            if (!tile) continue;

            if (eng.phase === 'swapping' || eng.phase === 'reverting') {
              tile.x += (tile.targetX - tile.x) * swapDamp;
              tile.y += (tile.targetY - tile.y) * swapDamp;
            } else {
              // X alignment
              tile.x += (tile.targetX - tile.x) * swapDamp;
              if (Math.abs(tile.x - tile.targetX) < 0.004) tile.x = tile.targetX;

              // Bidirectional gravity along Y (downward drop or upward anti-gravity float)
              if (tile.y < tile.targetY - 0.002) {
                tile.vy = Math.max(0, tile.vy) + 42 * dt;
                tile.y += tile.vy * dt;
                allSettled = false;
                if (tile.y >= tile.targetY) {
                  tile.y = tile.targetY;
                  const impact = Math.min(0.16, Math.abs(tile.vy) * 0.011);
                  tile.vy = 0;
                  tile.scaleX = 1 + impact;
                  tile.scaleY = 1 - impact * 0.9;
                }
              } else if (tile.y > tile.targetY + 0.002) {
                tile.vy = Math.min(0, tile.vy) - 42 * dt;
                tile.y += tile.vy * dt;
                allSettled = false;
                if (tile.y <= tile.targetY) {
                  tile.y = tile.targetY;
                  const impact = Math.min(0.16, Math.abs(tile.vy) * 0.011);
                  tile.vy = 0;
                  tile.scaleX = 1 + impact;
                  tile.scaleY = 1 - impact * 0.9;
                }
              } else {
                tile.y = tile.targetY;
                tile.vy = 0;
              }
            }

            // Spring squish & special spawn pop back to 1.0
            tile.scaleX += (1 - tile.scaleX) * squishDamp;
            tile.scaleY += (1 - tile.scaleY) * squishDamp;
            if (tile.spawnPop < 0.995) {
              tile.spawnPop += (1.0 - tile.spawnPop) * spawnDamp;
            } else {
              tile.spawnPop = 1;
            }
          }
        }

        // Phase transitions
        if (eng.phase === 'swapping') {
          eng.phaseTimer -= dt;
          if (eng.phaseTimer <= 0 && eng.pendingSwap) {
            const { r1, c1, r2, c2, tileA, tileB } = eng.pendingSwap;
            tileA.x = tileA.targetX;
            tileA.y = tileA.targetY;
            tileA.zBoost = 0;
            tileB.x = tileB.targetX;
            tileB.y = tileB.targetY;
            tileB.zBoost = 0;
            eng.pendingSwap = null;

            const consumeMove = () => {
              if (activeModeRef.current.movesLimit !== null) {
                movesLeftRef.current = Math.max(0, movesLeftRef.current - 1);
                setMovesLeft(movesLeftRef.current);
              }
            };

            // Special Case 1: Double Color Bomb
            if (tileA.special === 'color-bomb' && tileB.special === 'color-bomb') {
              consumeMove();
              const allKeys = new Set<string>();
              const rays: LightningFx[] = [];
              for (let r = 0; r < GRID_SIZE; r += 1) {
                for (let c = 0; c < GRID_SIZE; c += 1) {
                  allKeys.add(keyOf(r, c));
                  if ((r + c) % 2 === 0) {
                    rays.push({
                      x1: c2 + 0.5,
                      y1: r2 + 0.5,
                      x2: c + 0.5,
                      y2: r + 0.5,
                      color: CANDY_KINDS[(r + c) % CANDY_KINDS.length].accentHex,
                      age: 0,
                      duration: 0.34,
                    });
                  }
                }
              }
              tileA.special = 'normal';
              tileB.special = 'normal';
              soundFx.playCrushPowerup();
              confetti({ particleCount: 120, spread: 95, origin: { y: 0.6 } });
              triggerClearAndFall(allKeys, undefined, undefined, rays, {
                text: 'Double Crush!',
                subtext: '雙彩虹星願全盤大清場！',
              });
            }
            // Special Case 2: Color Bomb + Candy
            else if (tileA.special === 'color-bomb' || tileB.special === 'color-bomb') {
              consumeMove();
              const bombPos: [number, number] =
                tileA.special === 'color-bomb' ? [r2, c2] : [r1, c1];
              const otherTile = tileA.special === 'color-bomb' ? tileB : tileA;
              const targetKind = otherTile.kind;

              const bombTile = eng.board[bombPos[0]][bombPos[1]];
              if (bombTile) bombTile.special = 'normal';

              const blastKeys = new Set<string>([keyOf(bombPos[0], bombPos[1])]);
              const rayColor = CANDY_KINDS[targetKind]?.accentHex || '#ec4899';
              const rays: LightningFx[] = [];

              for (let rr = 0; rr < GRID_SIZE; rr += 1) {
                for (let cc = 0; cc < GRID_SIZE; cc += 1) {
                  if (eng.board[rr][cc]?.kind === targetKind) {
                    blastKeys.add(keyOf(rr, cc));
                    rays.push({
                      x1: bombPos[1] + 0.5,
                      y1: bombPos[0] + 0.5,
                      x2: cc + 0.5,
                      y2: rr + 0.5,
                      color: rayColor,
                      age: 0,
                      duration: 0.32,
                    });
                  }
                }
              }
              soundFx.playCrushPowerup();
              triggerClearAndFall(blastKeys, undefined, undefined, rays, {
                text: 'Color Blast!',
                subtext: `彩虹清場「${CANDY_KINDS[targetKind]?.name || '精靈'}」`,
              });
            }
            // Special Case 3: Special + Special Combo
            else if (tileA.special !== 'normal' && tileB.special !== 'normal') {
              consumeMove();
              const comboKeys = new Set<string>();
              const hasWrapped = tileA.special === 'wrapped' || tileB.special === 'wrapped';
              const hasStriped =
                tileA.special === 'striped-h' ||
                tileA.special === 'striped-v' ||
                tileB.special === 'striped-h' ||
                tileB.special === 'striped-v';

              if (tileA.special === 'wrapped' && tileB.special === 'wrapped') {
                for (let dr = -2; dr <= 2; dr += 1) {
                  for (let dc = -2; dc <= 2; dc += 1) {
                    const rr = r2 + dr;
                    const cc = c2 + dc;
                    if (rr >= 0 && rr < GRID_SIZE && cc >= 0 && cc < GRID_SIZE) {
                      comboKeys.add(keyOf(rr, cc));
                    }
                  }
                }
              } else if (hasWrapped && hasStriped) {
                for (let d = -1; d <= 1; d += 1) {
                  if (r2 + d >= 0 && r2 + d < GRID_SIZE) {
                    eng.beams.push({ dir: 'h', index: r2 + d, color: '#fb7185', age: 0, duration: 0.34 });
                  }
                  if (c2 + d >= 0 && c2 + d < GRID_SIZE) {
                    eng.beams.push({ dir: 'v', index: c2 + d, color: '#fb7185', age: 0, duration: 0.34 });
                  }
                  for (let k = 0; k < GRID_SIZE; k += 1) {
                    if (r2 + d >= 0 && r2 + d < GRID_SIZE) comboKeys.add(keyOf(r2 + d, k));
                    if (c2 + d >= 0 && c2 + d < GRID_SIZE) comboKeys.add(keyOf(k, c2 + d));
                  }
                }
              } else {
                eng.beams.push({ dir: 'h', index: r2, color: '#38bdf8', age: 0, duration: 0.32 });
                eng.beams.push({ dir: 'v', index: c2, color: '#38bdf8', age: 0, duration: 0.32 });
                for (let k = 0; k < GRID_SIZE; k += 1) {
                  comboKeys.add(keyOf(r2, k));
                  comboKeys.add(keyOf(k, c2));
                }
              }
              soundFx.playCrushPowerup();
              triggerClearAndFall(comboKeys, undefined, undefined, undefined, {
                text: 'Super Combo!',
                subtext: '雙重特殊精靈大爆破！',
              });
            }
            // Case 4: Standard match check
            else {
              const matched = triggerClearAndFall(undefined, [r1, c1], [r2, c2]);
              if (matched) {
                consumeMove();
              } else {
                soundFx.playCrushMismatch();
                eng.board[r1][c1] = tileA;
                eng.board[r2][c2] = tileB;
                tileA.targetX = c1;
                tileA.targetY = r1;
                tileB.targetX = c2;
                tileB.targetY = r2;
                eng.phase = 'reverting';
                eng.phaseTimer = 0.13;
              }
            }
          }
        } else if (eng.phase === 'reverting') {
          eng.phaseTimer -= dt;
          if (eng.phaseTimer <= 0) {
            for (let r = 0; r < GRID_SIZE; r += 1) {
              for (let c = 0; c < GRID_SIZE; c += 1) {
                const t = eng.board[r][c];
                if (t) {
                  t.x = t.targetX;
                  t.y = t.targetY;
                }
              }
            }
            eng.phase = 'idle';
            setIsLockedAnimating(false);
          }
        } else if (eng.phase === 'falling') {
          if (allSettled && eng.dyingTiles.length === 0) {
            const chained = triggerClearAndFall();
            if (!chained) {
              if (!findFirstValidMove(eng.board)) {
                eng.board = shuffleExistingBoard(
                  eng.board,
                  activeModeRef.current.activeKindCount,
                  activeModeRef.current.chapter.gravityDir
                );
                soundFx.playCrushPowerup();
                setStatusNotice('盤面無可消除組合，自動甜心洗牌！');
                window.setTimeout(() => {
                  if (mountedRef.current) setStatusNotice(null);
                }, 1400);
                eng.phase = 'falling';
              } else {
                eng.comboChain = 0;
                setCombo(0);
                eng.lastMoveAt = now;
                eng.phase = 'idle';
                setIsLockedAnimating(false);

                const curMode = activeModeRef.current;
                if (curMode.movesLimit !== null && movesLeftRef.current <= 0) {
                  finishRound(scoreRef.current, scoreRef.current >= curMode.targetScore, 0);
                }
              }
            }
          }
        }

        // Advance visual FX lifetimes
        eng.dyingTiles = eng.dyingTiles.filter((d) => {
          d.age += dt;
          return d.age < d.duration;
        });
        eng.particles = eng.particles.filter((p) => {
          p.age += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 12 * dt;
          return p.age < p.duration;
        });
        eng.beams = eng.beams.filter((b) => {
          b.age += dt;
          return b.age < b.duration;
        });
        eng.shockwaves = eng.shockwaves.filter((sw) => {
          sw.age += dt;
          return sw.age < sw.duration;
        });
        eng.lightnings = eng.lightnings.filter((l) => {
          l.age += dt;
          return l.age < l.duration;
        });
        eng.floatScores = eng.floatScores.filter((fs) => {
          fs.age += dt;
          fs.y -= 1.15 * dt;
          return fs.age < fs.duration;
        });
        if (eng.praise) {
          eng.praise.age += dt;
          if (eng.praise.age >= eng.praise.duration) {
            eng.praise = null;
          }
        }
      }

      // 2. RENDER RETINA 60FPS CANVAS
      const dpr = canvas.width / Math.max(1, cssSize);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssSize, cssSize);

      const pad = Math.max(4, cssSize * 0.012);
      const boardSize = cssSize - pad * 2;
      const cell = boardSize / GRID_SIZE;

      ctx.save();
      drawRoundedRectPath(ctx, pad, pad, boardSize, boardSize, 18);
      ctx.clip();

      const curChapter = activeModeRef.current.chapter;

      // Chapter-themed checkerboard tray
      for (let r = 0; r < GRID_SIZE; r += 1) {
        for (let c = 0; c < GRID_SIZE; c += 1) {
          const cx = pad + c * cell;
          const cy = pad + r * cell;
          const isAlt = (r + c) % 2 === 1;
          ctx.fillStyle = isAlt ? curChapter.boardTintA : curChapter.boardTintB;
          ctx.fillRect(cx, cy, cell + 0.5, cell + 0.5);

          // Delicate tile groove rim
          ctx.strokeStyle =
            curChapter.gravityDir === 'up'
              ? 'rgba(139, 92, 246, 0.16)'
              : 'rgba(244, 114, 182, 0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx + 0.5, cy + 0.5, cell - 1, cell - 1);
        }
      }

      // Gentle upward rising star-bubbles when Anti-Gravity chapter is active
      if (curChapter.gravityDir === 'up') {
        ctx.save();
        ctx.fillStyle = 'rgba(167, 139, 250, 0.18)';
        for (let b = 0; b < 10; b += 1) {
          const bx = pad + (((b * 73 + 19) % 100) / 100) * boardSize;
          const speed = 0.08 + (b % 3) * 0.04;
          const byNorm = 1 - ((now * 0.001 * speed + b * 0.13) % 1);
          const by = pad + byNorm * boardSize;
          const br = Math.max(2, cell * (0.07 + (b % 3) * 0.03));
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Render Berry Jelly cushions underneath candy pieces
      for (let r = 0; r < GRID_SIZE; r += 1) {
        for (let c = 0; c < GRID_SIZE; c += 1) {
          const ov = eng.overlays[r]?.[c];
          if (ov && ov.type === 'jelly' && ov.hp > 0) {
            const jx = pad + c * cell + cell * 0.06;
            const jy = pad + r * cell + cell * 0.06;
            const jSize = cell * 0.88;
            ctx.save();
            drawRoundedRectPath(ctx, jx, jy, jSize, jSize, cell * 0.22);
            ctx.fillStyle =
              ov.hp >= 2 ? 'rgba(244, 63, 94, 0.34)' : 'rgba(251, 113, 133, 0.26)';
            ctx.fill();
            ctx.lineWidth = ov.hp >= 2 ? 2.5 : 1.5;
            ctx.strokeStyle =
              ov.hp >= 2 ? 'rgba(225, 29, 72, 0.72)' : 'rgba(244, 63, 94, 0.52)';
            ctx.stroke();

            // Gloss highlight
            drawRoundedRectPath(ctx, jx + jSize * 0.12, jy + jSize * 0.09, jSize * 0.55, jSize * 0.16, 4);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.fill();

            if (ov.hp >= 2) {
              ctx.font = `900 ${Math.max(9, Math.round(cell * 0.2))}px "Fredoka", sans-serif`;
              ctx.fillStyle = '#be123c';
              ctx.textAlign = 'right';
              ctx.textBaseline = 'top';
              ctx.fillText('×2', jx + jSize - 3, jy + 2);
            }
            ctx.restore();
          }
        }
      }

      // Highlight selected tile or hint pair tiles
      const highlightTile = (rr: number, cc: number, color: string) => {
        const hx = pad + cc * cell + 2;
        const hy = pad + rr * cell + 2;
        drawRoundedRectPath(ctx, hx, hy, cell - 4, cell - 4, cell * 0.2);
        ctx.fillStyle = color;
        ctx.fill();
      };

      if (eng.selectedCell) {
        highlightTile(eng.selectedCell[0], eng.selectedCell[1], 'rgba(251, 191, 36, 0.42)');
      }
      const hintToDraw = eng.activeHint || eng.idleHint;
      if (hintToDraw) {
        const pulse = 0.22 + 0.18 * Math.sin(now * 0.008);
        highlightTile(hintToDraw[0][0], hintToDraw[0][1], `rgba(251, 191, 36, ${pulse})`);
        highlightTile(hintToDraw[1][0], hintToDraw[1][1], `rgba(251, 191, 36, ${pulse})`);
      }

      // Collect & sort board tiles so dragged/swapped zBoost tile renders cleanly on top
      const renderList: SimTile[] = [];
      for (let r = 0; r < GRID_SIZE; r += 1) {
        for (let c = 0; c < GRID_SIZE; c += 1) {
          const t = eng.board[r][c];
          if (t) renderList.push(t);
        }
      }
      renderList.sort((a, b) => a.zBoost - b.zBoost);

      const sprites = spritesRef.current;

      // Render Dying/Popping tiles smoothly scaling out
      for (const d of eng.dyingTiles) {
        const tNorm = d.age / d.duration;
        const popScale = tNorm < 0.35 ? 1 + tNorm * 0.65 : Math.max(0, 1.23 * (1 - (tNorm - 0.35) / 0.65));
        const cx = pad + (d.x + 0.5) * cell;
        const cy = pad + (d.y + 0.5) * cell;
        drawCandySprite(
          ctx,
          sprites,
          d.kind,
          d.special,
          cx,
          cy,
          cell * 0.94,
          popScale,
          popScale,
          1 - tNorm * 0.85
        );
      }

      // Render Active Candy Pieces
      for (const tile of renderList) {
        let dragOffX = 0;
        let dragOffY = 0;
        let isDragged = false;
        if (
          eng.drag?.active &&
          eng.phase === 'idle' &&
          eng.drag.r === tile.targetY &&
          eng.drag.c === tile.targetX
        ) {
          isDragged = true;
          const maxShift = cell * 0.24;
          if (Math.abs(eng.drag.dx) > Math.abs(eng.drag.dy)) {
            dragOffX = Math.max(-maxShift, Math.min(maxShift, eng.drag.dx));
          } else {
            dragOffY = Math.max(-maxShift, Math.min(maxShift, eng.drag.dy));
          }
        }

        const isSel =
          eng.selectedCell?.[0] === tile.targetY && eng.selectedCell?.[1] === tile.targetX;
        const isHinted =
          hintToDraw &&
          ((hintToDraw[0][0] === tile.targetY && hintToDraw[0][1] === tile.targetX) ||
            (hintToDraw[1][0] === tile.targetY && hintToDraw[1][1] === tile.targetX));

        const hintWave = isHinted ? 1 + 0.08 * Math.sin(now * 0.009) : 1;
        const hintTilt = isHinted ? 0.09 * Math.sin(now * 0.009) : 0;
        const selScale = isSel || isDragged ? 1.12 : tile.zBoost > 0 ? 1.07 : 1;
        const spawnScale =
          tile.spawnPop < 1
            ? tile.spawnPop < 0.7
              ? 0.4 + tile.spawnPop * 1.1
              : 1.17 - (tile.spawnPop - 0.7) * 0.56
            : 1;

        const cx = pad + (tile.x + 0.5) * cell + dragOffX;
        const cy = pad + (tile.y + 0.5) * cell + dragOffY;

        // Subtle animated special candy halo shimmer
        if (tile.special !== 'normal') {
          ctx.save();
          const pulse = 0.25 + 0.16 * Math.sin(now * 0.007 + tile.uid);
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
          ctx.fillStyle =
            tile.special === 'color-bomb'
              ? `rgba(250, 204, 21, ${pulse + 0.12})`
              : `rgba(255, 255, 255, ${pulse + 0.1})`;
          ctx.fill();
          ctx.restore();
        }

        const rot =
          tile.special === 'color-bomb'
            ? (now * 0.0008) % (Math.PI * 2)
            : hintTilt;

        drawCandySprite(
          ctx,
          sprites,
          tile.kind,
          tile.special,
          cx,
          cy,
          cell * 0.94,
          tile.scaleX * selScale * hintWave * spawnScale,
          tile.scaleY * selScale * hintWave * spawnScale,
          1,
          rot
        );

        // Caramel Ribbon Lock overlay on pinned candies
        if (tile.locked) {
          const half = cell * 0.42;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(2.5, cell * 0.085);
          ctx.strokeStyle = '#92400e';
          ctx.beginPath();
          ctx.moveTo(-half, -half);
          ctx.lineTo(half, half);
          ctx.moveTo(half, -half);
          ctx.lineTo(-half, half);
          ctx.stroke();

          ctx.lineWidth = Math.max(1.5, cell * 0.045);
          ctx.strokeStyle = '#fde68a';
          ctx.beginPath();
          ctx.moveTo(-half, -half);
          ctx.lineTo(half, half);
          ctx.moveTo(half, -half);
          ctx.lineTo(-half, half);
          ctx.stroke();

          // Small caramel lock dot at center-bottom
          ctx.fillStyle = '#fbbf24';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, half * 0.62, cell * 0.13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Render Frosting Ice Glaze over ice cells
      for (let r = 0; r < GRID_SIZE; r += 1) {
        for (let c = 0; c < GRID_SIZE; c += 1) {
          const ov = eng.overlays[r]?.[c];
          if (ov && ov.type === 'ice' && ov.hp > 0) {
            const ix = pad + c * cell + 2;
            const iy = pad + r * cell + 2;
            const iSize = cell - 4;
            ctx.save();
            drawRoundedRectPath(ctx, ix, iy, iSize, iSize, cell * 0.22);
            ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
            ctx.stroke();

            // Crisp diagonal frost shine & facet lines
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(ix + iSize * 0.18, iy + iSize * 0.32);
            ctx.lineTo(ix + iSize * 0.36, iy + iSize * 0.14);
            ctx.moveTo(ix + iSize * 0.65, iy + iSize * 0.84);
            ctx.lineTo(ix + iSize * 0.84, iy + iSize * 0.65);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Render Beams (Striped clears)
      for (const b of eng.beams) {
        const t = b.age / b.duration;
        const alpha = 1 - t;
        const thickness = cell * (0.68 * (1 - t * 0.55));
        ctx.save();
        ctx.globalAlpha = alpha;
        if (b.dir === 'h') {
          const cy = pad + (b.index + 0.5) * cell;
          const grad = ctx.createLinearGradient(pad, cy - thickness / 2, pad, cy + thickness / 2);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.3, b.color);
          grad.addColorStop(0.5, '#ffffff');
          grad.addColorStop(0.7, b.color);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(pad, cy - thickness / 2, boardSize, thickness);
        } else {
          const cx = pad + (b.index + 0.5) * cell;
          const grad = ctx.createLinearGradient(cx - thickness / 2, pad, cx + thickness / 2, pad);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.3, b.color);
          grad.addColorStop(0.5, '#ffffff');
          grad.addColorStop(0.7, b.color);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(cx - thickness / 2, pad, thickness, boardSize);
        }
        ctx.restore();
      }

      // Render Shockwaves (Wrapped explosions)
      for (const sw of eng.shockwaves) {
        const t = sw.age / sw.duration;
        const radius = cell * (0.5 + t * 2.1);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.beginPath();
        ctx.arc(pad + sw.x * cell, pad + sw.y * cell, radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6 * (1 - t);
        ctx.stroke();
        ctx.fillStyle = sw.color;
        ctx.globalAlpha = (1 - t) * 0.28;
        ctx.fill();
        ctx.restore();
      }

      // Render Color Bomb Lightning Rays
      for (const l of eng.lightnings) {
        const t = l.age / l.duration;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = l.color;
        ctx.lineWidth = Math.max(2, cell * 0.14 * (1 - t * 0.5));
        ctx.lineCap = 'round';
        ctx.beginPath();
        const x1 = pad + l.x1 * cell;
        const y1 = pad + l.y1 * cell;
        const x2 = pad + l.x2 * cell;
        const y2 = pad + l.y2 * cell;
        const mx = (x1 + x2) / 2 + Math.sin(now * 0.04 + x2) * cell * 0.22;
        const my = (y1 + y2) / 2 + Math.cos(now * 0.04 + y2) * cell * 0.22;
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx, my, x2, y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.5, cell * 0.06 * (1 - t * 0.5));
        ctx.stroke();
        ctx.restore();
      }

      // Render Sugar Crumble & Sparkle Particles
      for (const p of eng.particles) {
        const t = p.age / p.duration;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(pad + p.x * cell, pad + p.y * cell, p.radius * cell * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render Crisp Floating Score Popups
      for (const fs of eng.floatScores) {
        const t = fs.age / fs.duration;
        const alpha = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
        const scale = t < 0.18 ? 0.65 + (t / 0.18) * 0.45 : 1.05;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(
          Math.min(cssSize - 36, Math.max(36, pad + fs.x * cell)),
          Math.min(cssSize - 20, Math.max(26, pad + fs.y * cell))
        );
        ctx.scale(scale, scale);
        ctx.font = `900 ${Math.round(cell * 0.36)}px "Fredoka", "Zen Maru Gothic", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(fs.text, 0, 0);
        ctx.fillStyle = fs.color;
        ctx.fillText(fs.text, 0, 0);
        ctx.restore();
      }

      // Render Stylized Candy Crush Floating Praise Word (Zero Opaque Box!)
      if (eng.praise) {
        const p = eng.praise;
        const t = p.age / p.duration;
        const alpha = t < 0.18 ? t / 0.18 : t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
        const scale = t < 0.2 ? 0.45 + (t / 0.2) * 0.7 : 1.15 - (t - 0.2) * 0.15;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cssSize / 2, cssSize * 0.46 - t * 18);
        ctx.scale(scale, scale);
        ctx.rotate(-0.04);

        const fontSize = Math.round(cssSize * 0.115);
        ctx.font = `900 ${fontSize}px "Fredoka", "Zen Maru Gothic", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Crisp Candy Crush multi-stroke title gradient
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#831843';
        ctx.strokeText(p.text, 0, 0);
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(p.text, 0, 0);

        const textGrad = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
        textGrad.addColorStop(0, '#fef08a');
        textGrad.addColorStop(0.5, '#f472b6');
        textGrad.addColorStop(1, '#ec4899');
        ctx.fillStyle = textGrad;
        ctx.fillText(p.text, 0, 0);

        ctx.font = `900 ${Math.round(cssSize * 0.042)}px "Zen Maru Gothic", sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(p.subtext, 0, fontSize * 0.65);
        ctx.fillStyle = '#be185d';
        ctx.fillText(p.subtext, 0, fontSize * 0.65);

        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(stepAndRender);
    };

    rafId = window.requestAnimationFrame(stepAndRender);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [finishRound, triggerClearAndFall]);

  // Pointer/Touch handlers mapped precisely to board grid coordinates
  const getGridCoordsFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const pad = Math.max(4, rect.width * 0.012);
    const boardSize = rect.width - pad * 2;
    const cell = boardSize / GRID_SIZE;
    const x = e.clientX - rect.left - pad;
    const y = e.clientY - rect.top - pad;
    const c = Math.floor(x / cell);
    const r = Math.floor(y / cell);
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return null;
    return { r, c, cell, rawX: e.clientX, rawY: e.clientY };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    soundFx.unlockAudio();
    const eng = engineRef.current;
    if (eng.phase !== 'idle' || isGameOver || isPaused) return;
    const hit = getGridCoordsFromEvent(e);
    if (!hit) return;

    if (eng.board[hit.r]?.[hit.c]?.locked) {
      soundFx.playCrushMismatch();
      eng.selectedCell = null;
      eng.drag = null;
      setStatusNotice('焦糖鎖住咗精靈！試下在旁邊三連消或用特效炸開佢～');
      window.setTimeout(() => {
        if (mountedRef.current) setStatusNotice(null);
      }, 1500);
      return;
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }

    eng.lastMoveAt = performance.now();
    eng.drag = {
      active: true,
      r: hit.r,
      c: hit.c,
      startX: hit.rawX,
      startY: hit.rawY,
      dx: 0,
      dy: 0,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current;
    if (!eng.drag?.active || eng.phase !== 'idle' || isGameOver || isPaused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cell = (rect.width - Math.max(4, rect.width * 0.012) * 2) / GRID_SIZE;

    const dx = e.clientX - eng.drag.startX;
    const dy = e.clientY - eng.drag.startY;
    eng.drag.dx = dx;
    eng.drag.dy = dy;

    const threshold = Math.max(14, cell * 0.28);
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= threshold) {
      const { r, c } = eng.drag;
      eng.drag = null;
      if (Math.abs(dx) > Math.abs(dy)) {
        initiateSwap(r, c, r, c + (dx > 0 ? 1 : -1));
      } else {
        initiateSwap(r, c, r + (dy > 0 ? 1 : -1), c);
      }
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current;
    const drag = eng.drag;
    eng.drag = null;

    if (!drag || eng.phase !== 'idle' || isGameOver || isPaused) return;

    // If user didn't drag past swap threshold, treat as clean tap-to-select / tap-to-swap
    if (Math.hypot(drag.dx, drag.dy) < 12) {
      const hit = getGridCoordsFromEvent(e);
      if (!hit) return;
      soundFx.playClick();
      if (!eng.selectedCell) {
        eng.selectedCell = [hit.r, hit.c];
        return;
      }
      const [sr, sc] = eng.selectedCell;
      if (sr === hit.r && sc === hit.c) {
        eng.selectedCell = null;
        return;
      }
      if (Math.abs(sr - hit.r) + Math.abs(sc - hit.c) === 1) {
        initiateSwap(sr, sc, hit.r, hit.c);
      } else {
        eng.selectedCell = [hit.r, hit.c];
      }
    }
  };

  const handleUseHint = () => {
    const eng = engineRef.current;
    if (hintCharges <= 0 || eng.phase !== 'idle' || isGameOver || isPaused) return;
    const move = findFirstValidMove(eng.board);
    if (!move) return;
    soundFx.playCrushPowerup();
    setHintCharges((h) => h - 1);
    eng.activeHint = move;
    eng.activeHintTimer = 2.8;
    eng.idleHint = null;
  };

  const handleUseShuffle = () => {
    const eng = engineRef.current;
    if (shuffleCharges <= 0 || eng.phase !== 'idle' || isGameOver || isPaused) return;
    soundFx.playCrushPowerup();
    setShuffleCharges((s) => s - 1);
    eng.selectedCell = null;
    eng.activeHint = null;
    eng.idleHint = null;
    eng.board = shuffleExistingBoard(
      eng.board,
      activeMode.activeKindCount,
      activeMode.chapter.gravityDir
    );
    eng.phase = 'falling';
    setStatusNotice('已為你甜心洗牌！');
    window.setTimeout(() => {
      if (mountedRef.current) setStatusNotice(null);
    }, 1300);
  };

  const progressPct = Math.min(100, Math.round((score / activeMode.threeStarScore) * 100));
  const star1Pct = Math.round((activeMode.oneStarScore / activeMode.threeStarScore) * 100);
  const star2Pct = Math.round((activeMode.targetScore / activeMode.threeStarScore) * 100);
  const currentStars =
    score >= activeMode.threeStarScore
      ? 3
      : score >= activeMode.targetScore
      ? 2
      : score >= activeMode.oneStarScore
      ? 1
      : 0;
  const targetClearedLive = score >= activeMode.targetScore;
  const publicBest = getPublicStageBest('crush', modeId, 'candy-crush');
  const activeSpiritsPreview = CANDY_KINDS.slice(0, activeMode.activeKindCount);

  return (
    <div
      className={
        isFullscreen
          ? 'max-w-3xl mx-auto px-2 sm:px-4 py-1 space-y-1.5'
          : 'max-w-4xl mx-auto p-3 sm:p-6 space-y-4'
      }
    >
      {/* Top Mode Bar + Level Adventure HUD + Star Ribbon */}
      <div
        className={`bg-white/95 border-2 border-pink-200 shadow-sm ${
          isFullscreen ? 'rounded-2xl p-2 sm:p-3 space-y-1.5' : 'rounded-3xl p-4 space-y-3'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!isFullscreen && (
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                <CandySticker symbol="🍭" className="w-6 h-6" />
                <span>精靈星願碰碰樂（Spirit Crush）</span>
              </h2>
              <p className="text-xs font-bold text-slate-500 mt-0.5">
                採用王國精靈登場！4 連消出條紋、T/L 型出包裝炸彈、5 連消出彩虹精靈球！
              </p>
            </div>
          )}

          <div className={`flex flex-wrap items-center gap-1.5 ${isFullscreen ? 'w-full justify-between' : ''}`}>
            <div className="flex flex-wrap items-center gap-1">
              {MODE_TABS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    if (m.id === 'level') {
                      startNewGame('level', crushProgress.level);
                    } else {
                      startNewGame(m.id);
                    }
                  }}
                  className={`${
                    isFullscreen ? 'px-2 py-1 text-[11px] rounded-lg' : 'px-3 py-1.5 text-xs rounded-xl'
                  } font-black border transition-all cursor-pointer whitespace-nowrap ${
                    modeId === m.id
                      ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-white border-pink-500 shadow-xs'
                      : 'bg-pink-50/70 text-slate-600 border-pink-200 hover:border-pink-400 hover:text-pink-600'
                  }`}
                >
                  {m.id === 'level' ? `👑 ${m.label}` : m.label}
                </button>
              ))}
            </div>

            {isFullscreen && modeId === 'level' && (
              <div className="flex items-center gap-1 bg-pink-50 border border-pink-200 rounded-xl px-1.5 py-0.5">
                <button
                  type="button"
                  disabled={playingLevel <= 1}
                  onClick={() => {
                    soundFx.playClick();
                    startNewGame('level', playingLevel - 1);
                  }}
                  title="上一關"
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-pink-600 hover:bg-white disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-1 text-[11px] font-black font-mono tabular-nums text-pink-700">
                  第 {playingLevel} 關
                </span>
                <button
                  type="button"
                  disabled={playingLevel >= crushProgress.level}
                  onClick={() => {
                    soundFx.playClick();
                    startNewGame('level', playingLevel + 1);
                  }}
                  title="下一已解鎖關卡"
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-pink-600 hover:bg-white disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Endless Level Progression & Cloud Save Banner (compact hidden in fullscreen since level switcher is inline above) */}
        {modeId === 'level' && !isFullscreen && (
          <div className="bg-gradient-to-r from-pink-50 via-rose-50/90 to-amber-50 border-2 border-pink-200 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {activeMode.guardian && (
                <div
                  className="w-12 h-12 rounded-2xl p-0.5 shadow-sm shrink-0 border-2 border-white overflow-hidden"
                  style={{ backgroundColor: activeMode.guardian.accentHex }}
                >
                  <img
                    src={activeMode.guardian.src}
                    alt={activeMode.guardian.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-[13px]"
                  />
                </div>
              )}

              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-pink-500 text-white text-xs font-black inline-flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    第 {playingLevel} 關
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-black border ${
                      activeMode.chapter.isBossStage
                        ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-white border-amber-300 shadow-2xs'
                        : 'bg-white text-pink-700 border-pink-200'
                    }`}
                  >
                    {activeMode.chapter.name} · {activeMode.chapter.badge}
                  </span>
                  {playingLevel < crushProgress.level && (
                    <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">
                      已過關（最高第 {crushProgress.level} 關）
                    </span>
                  )}
                </div>

                <p className="text-[11px] font-bold text-slate-700">
                  {activeMode.chapter.desc}
                </p>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold text-slate-600">
                  <span>累積星數：★ {crushProgress.totalStars}</span>
                  <span>
                    本關守護精靈：{activeMode.guardian?.name || '蜜桃粉兔'}
                  </span>
                  {obstacleTotal > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-md font-black ${
                        obstacleRemaining === 0
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {obstacleRemaining === 0
                        ? '✨ 全盤機關已突破！'
                        : `剩下機關：${obstacleRemaining}/${obstacleTotal}`}
                    </span>
                  )}
                  {activeMode.chapter.gravityDir === 'up' && (
                    <span className="px-2 py-0.5 rounded-md bg-violet-100 text-violet-700 font-black">
                      🎈 向上飄浮重力
                    </span>
                  )}
                  <span className="text-pink-600">{activeMode.chapter.nextUnlockHint}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
              {/* Stage switcher across unlocked levels */}
              <div className="flex items-center gap-1 bg-white border border-pink-200 rounded-xl p-1">
                <button
                  type="button"
                  disabled={playingLevel <= 1}
                  onClick={() => {
                    soundFx.playClick();
                    startNewGame('level', playingLevel - 1);
                  }}
                  title="上一關"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-pink-600 hover:bg-pink-50 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs font-black font-mono tabular-nums text-slate-700">
                  Lv.{playingLevel} / {crushProgress.level}
                </span>
                <button
                  type="button"
                  disabled={playingLevel >= crushProgress.level}
                  onClick={() => {
                    soundFx.playClick();
                    startNewGame('level', playingLevel + 1);
                  }}
                  title="下一已解鎖關卡"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-pink-600 hover:bg-pink-50 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Cloud Save Status / Google Sign-in Trigger */}
              {isVerifiedGoogleUser ? (
                <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-black text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>已登入 Google 雲端存檔</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isAuthBusy}
                  onClick={() => {
                    soundFx.playClick();
                    void signInWithGoogle();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-pink-50 border border-pink-300 text-[11px] font-black text-pink-700 inline-flex items-center gap-1 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                  <span>登入 Google 儲存升級進度</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Live HUD Strip */}
        <div
          className={
            isFullscreen
              ? 'grid grid-cols-4 gap-1.5'
              : 'grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1'
          }
        >
          <div
            className={`bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200 ${
              isFullscreen ? 'rounded-xl px-2 py-1' : 'rounded-2xl px-3 py-2'
            }`}
          >
            <span className="text-[10px] font-bold text-pink-600 flex items-center justify-between gap-1 truncate">
              <span className="inline-flex items-center gap-0.5 truncate">
                <Trophy className="w-3 h-3 shrink-0" />
                <span className="truncate">
                  {isFullscreen ? activeMode.targetScore : `目標 ${activeMode.targetScore.toLocaleString()}`}
                </span>
              </span>
              {targetClearedLive && (
                <span className="text-[9px] font-black px-1 py-0.5 rounded bg-emerald-500 text-white shrink-0">
                  達標
                </span>
              )}
            </span>
            <p className={`${isFullscreen ? 'text-sm sm:text-base' : 'text-xl'} font-black font-mono tabular-nums text-slate-900`}>
              {score}
            </p>
          </div>

          <div
            className={`bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 ${
              isFullscreen ? 'rounded-xl px-2 py-1' : 'rounded-2xl px-3 py-2'
            }`}
          >
            {activeMode.movesLimit !== null ? (
              <>
                <span className="text-[10px] font-bold text-amber-700 flex items-center gap-0.5 truncate">
                  <Target className="w-3 h-3 shrink-0" />
                  <span>{isFullscreen ? '步數' : '剩餘步數'}</span>
                </span>
                <p
                  className={`${isFullscreen ? 'text-sm sm:text-base' : 'text-xl'} font-black font-mono tabular-nums ${
                    movesLeft <= 5 ? 'text-rose-600 animate-pulse' : 'text-amber-700'
                  }`}
                >
                  {movesLeft}{isFullscreen ? '' : ' 步'}
                </p>
              </>
            ) : (
              <>
                <span className="text-[10px] font-bold text-amber-700 flex items-center gap-0.5 truncate">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{isFullscreen ? '秒數' : '剩餘秒數'}</span>
                </span>
                <p
                  className={`${isFullscreen ? 'text-sm sm:text-base' : 'text-xl'} font-black font-mono tabular-nums ${
                    timeLeft <= 10 ? 'text-rose-600 animate-pulse' : 'text-amber-700'
                  }`}
                >
                  {timeLeft}s
                </p>
              </>
            )}
          </div>

          <div
            className={`bg-gradient-to-br from-violet-50 to-fuchsia-50 border border-violet-200 ${
              isFullscreen ? 'rounded-xl px-2 py-1' : 'rounded-2xl px-3 py-2'
            }`}
          >
            <span className="text-[10px] font-bold text-violet-700 flex items-center gap-0.5 truncate">
              <Zap className="w-3 h-3 shrink-0" />
              <span>{isFullscreen ? '連消' : '連消爆發'}</span>
            </span>
            <p className={`${isFullscreen ? 'text-sm sm:text-base' : 'text-xl'} font-black font-mono tabular-nums text-violet-700`}>
              {combo > 1 ? `×${combo}` : isFullscreen ? `×${maxCombo}` : `最高 ×${maxCombo}`}
            </p>
          </div>

          <div
            className={`bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-200 ${
              isFullscreen ? 'rounded-xl px-2 py-1' : 'rounded-2xl px-3 py-2'
            }`}
          >
            <span className="text-[10px] font-bold text-rose-600 flex items-center gap-0.5 truncate">
              <Star className="w-3 h-3 fill-amber-400 text-amber-500 shrink-0" />
              <span>{isFullscreen ? '最高分' : '個人最高 · 王國榜首'}</span>
            </span>
            <p className={`${isFullscreen ? 'text-sm sm:text-base pt-0' : 'text-sm pt-1'} font-black font-mono tabular-nums text-rose-700 truncate`}>
              {highScore} {!isFullscreen && publicBest ? `/ 榜首 ${publicBest.highScore}` : ''}
            </p>
          </div>
        </div>

        {/* Authentic 3-Star Milestone Progress Bar */}
        <div className={isFullscreen ? 'pt-0.5' : 'space-y-1.5 pt-0.5'}>
          {!isFullscreen && (
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold text-slate-600">
              <span>{activeMode.shortDesc}</span>
              <span className="font-mono tabular-nums text-pink-600 font-black">
                目前 {currentStars}★（3★ 門檻 {activeMode.threeStarScore.toLocaleString()}）
              </span>
            </div>
          )}
          <div className={`relative ${isFullscreen ? 'h-2.5' : 'h-3.5'} w-full bg-pink-100 rounded-full overflow-visible border border-pink-200 shadow-inner`}>
            <div className="h-full w-full rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-300 rounded-full bg-gradient-to-r from-pink-500 via-amber-400 to-emerald-400"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {[
              { pct: star1Pct, reached: currentStars >= 1 },
              { pct: star2Pct, reached: currentStars >= 2 },
              { pct: 98, reached: currentStars >= 3 },
            ].map((m, idx) => (
              <div
                key={idx}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
                style={{ left: `${m.pct}%` }}
              >
                <span
                  className={`${
                    isFullscreen ? 'w-4 h-4 text-[8px]' : 'w-5 h-5 text-[9px]'
                  } rounded-full border-2 flex items-center justify-center font-black shadow-xs transition-transform ${
                    m.reached
                      ? 'bg-amber-400 border-white text-white scale-110'
                      : 'bg-white border-pink-300 text-pink-400'
                  }`}
                >
                  ★
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main 60fps Canvas Arena */}
      <div
        className={`bg-white/95 border-2 border-pink-200 shadow-lg relative ${
          isFullscreen ? 'rounded-2xl p-2 sm:p-3 space-y-1.5' : 'rounded-3xl p-3 sm:p-5 space-y-3'
        }`}
      >
        {/* Active Spirits Lineup Strip */}
        {!isFullscreen && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-pink-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-black text-pink-600 mr-0.5">本關出戰精靈：</span>
              {activeSpiritsPreview.map((sp) => (
                <div
                  key={sp.spiritId}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xl bg-white border border-pink-200 shadow-2xs"
                >
                  <img
                    src={sp.src}
                    alt={sp.name}
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-lg object-cover border"
                    style={{ borderColor: sp.accentHex }}
                  />
                  <span className="text-[10px] font-bold text-slate-700">{sp.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Boosters & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={hintCharges <= 0 || isLockedAnimating || isGameOver || isPaused}
              onClick={handleUseHint}
              className={`${
                isFullscreen ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
              } font-black rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 flex items-center gap-1 cursor-pointer disabled:opacity-45 transition-all active:scale-95`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>提示 ({hintCharges})</span>
            </button>

            <button
              type="button"
              disabled={shuffleCharges <= 0 || isLockedAnimating || isGameOver || isPaused}
              onClick={handleUseShuffle}
              className={`${
                isFullscreen ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
              } font-black rounded-xl border border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-800 flex items-center gap-1 cursor-pointer disabled:opacity-45 transition-all active:scale-95`}
            >
              <Shuffle className="w-3.5 h-3.5 text-violet-500" />
              <span>洗牌 ({shuffleCharges})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {!isFullscreen && (
              <button
                type="button"
                onClick={() => {
                  const muted = soundFx.toggleMute();
                  setIsMuted(muted);
                  if (!muted) {
                    soundFx.unlockAudio();
                    soundFx.playClick();
                  }
                }}
                className={`px-3 py-1.5 text-xs font-black rounded-xl border flex items-center gap-1 cursor-pointer transition-all ${
                  isMuted
                    ? 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
                title={isMuted ? '開啟遊戲音效' : '靜音遊戲音效'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? '音效關' : '音效開'}</span>
              </button>
            )}

            {hasStarted && !isGameOver && (
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setIsPaused((p) => !p);
                }}
                className={`${
                  isFullscreen ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
                } font-black rounded-xl border border-pink-200 bg-pink-50 hover:bg-pink-100 text-pink-700 flex items-center gap-1 cursor-pointer`}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? '繼續' : '暫停'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                startNewGame(modeId, modeId === 'level' ? playingLevel : undefined);
              }}
              className={`${
                isFullscreen ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
              } font-black rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center gap-1 cursor-pointer`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isFullscreen ? '重玩' : '重新開局'}</span>
            </button>
          </div>
        </div>

        {/* Status / Shuffle / Chapter Mechanic Banner */}
        <div className={`${isFullscreen ? 'min-h-[18px]' : 'min-h-[24px]'} flex items-center justify-center`}>
          {statusNotice ? (
            <span className="px-3 py-0.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 text-white text-[11px] font-black shadow-xs">
              {statusNotice}
            </span>
          ) : isFullscreen && modeId === 'level' ? (
            <span className="text-[10px] sm:text-[11px] font-black text-pink-700 text-center truncate max-w-full px-2">
              {activeMode.chapter.badge}
              {obstacleTotal > 0
                ? obstacleRemaining === 0
                  ? ' · ✨機關全清！'
                  : ` · 機關 ${obstacleRemaining}/${obstacleTotal}`
                : ''}
              {activeMode.chapter.gravityDir === 'up' ? ' · 🎈向上飄浮' : ''}
            </span>
          ) : (
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 text-center">
              {isFullscreen
                ? '上下左右滑動精靈即可交換 · 全螢幕觸控已鎖定'
                : '手指直接輕掃交換精靈，或點擊兩隻相鄰精靈 · 每 10 關解鎖新機關與新變化！'}
            </span>
          )}
        </div>

        {/* 8x8 Glossy Candy Crush Frosted Tray + Retina Canvas */}
        <div
          data-lock-touch="true"
          className={`relative mx-auto select-none touch-none ${
            isFullscreen ? 'max-w-[min(92vw,440px,calc(100dvh-245px))]' : 'max-w-[468px]'
          }`}
        >
          <div
            ref={trayRef}
            data-lock-touch="true"
            className="p-2 sm:p-3 rounded-[28px] bg-gradient-to-b from-pink-400 via-rose-400 to-pink-500 border-2 border-pink-300 shadow-[0_12px_30px_-8px_rgba(236,72,153,0.48),inset_0_2px_4px_rgba(255,255,255,0.65)] touch-none"
          >
            <div className="rounded-[20px] bg-pink-950/15 p-0.5 shadow-inner overflow-hidden touch-none">
              <canvas
                ref={canvasRef}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={() => {
                  engineRef.current.drag = null;
                }}
                className="block w-full aspect-square touch-none cursor-pointer rounded-[18px]"
              />
            </div>
          </div>

          {/* Pause Overlay */}
          {isPaused && !isGameOver && (
            <div className="absolute inset-0 z-20 rounded-[28px] bg-pink-950/55 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-3xl bg-white text-pink-500 flex items-center justify-center shadow-lg">
                <Pause className="w-7 h-7" />
              </div>
              <div className="space-y-1 text-white">
                <h3 className="text-xl font-black">遊戲已暫停（防偷看保護）</h3>
                <p className="text-xs font-bold text-pink-100">
                  先飲啖水休息下，隨時按下方繼續衝分！
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setIsPaused(false);
                }}
                className="px-6 py-2.5 text-sm font-black text-pink-700 bg-white hover:bg-pink-50 rounded-2xl shadow-lg cursor-pointer flex items-center gap-1.5"
              >
                <Play className="w-4 h-4" />
                <span>繼續挑戰</span>
              </button>
            </div>
          )}

          {/* Game Over / Victory Summary Modal */}
          {isGameOver && (
            <div className="absolute inset-0 z-30 rounded-[28px] bg-pink-950/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-white border-2 border-pink-300 rounded-3xl p-5 sm:p-6 max-w-sm w-full text-center space-y-3.5 shadow-2xl">
                <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 to-pink-500 text-white flex items-center justify-center shadow-md">
                  <CandySticker symbol={isVictory ? '🏆' : '🍭'} className="w-9 h-9" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900">
                    {modeId === 'level'
                      ? isVictory
                        ? `成功晉升第 ${playingLevel + 1} 關！`
                        : `第 ${playingLevel} 關差少少！`
                      : isVictory
                      ? 'Sugar Crush 甜蜜通關！'
                      : '步數／時間結束！'}
                  </h3>
                  <p className="text-xs font-bold text-slate-500">
                    {modeId === 'level' ? activeMode.chapter.name : activeMode.label} · 最高連消 ×{maxCombo}
                    {activeMode.chapter.isBossStage && isVictory ? ' · Boss 1.5× 星幣獎勵！' : ''}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5">
                  {[1, 2, 3].map((s) => (
                    <span
                      key={s}
                      className={s <= currentStars ? 'scale-110' : 'opacity-25 grayscale'}
                    >
                      <CandySticker symbol="🌟" className="w-7 h-7" />
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-2xl bg-pink-50 border border-pink-200">
                    <span className="text-[10px] font-bold text-pink-500 block">最終總分</span>
                    <span className="text-lg font-black font-mono tabular-nums text-rose-600">
                      {score}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200">
                    <span className="text-[10px] font-bold text-amber-700 block">獲得星幣</span>
                    <span className="text-lg font-black font-mono tabular-nums text-amber-700 inline-flex items-center gap-1">
                      <Coins className="w-4 h-4" />+{coinsAwarded}
                    </span>
                  </div>
                </div>

                {bonusCardName && (
                  <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-700 flex items-center justify-center gap-1">
                    <CandySticker symbol="🎉" className="w-4 h-4" />
                    <span>三星驚喜解鎖閃卡「{bonusCardName}」！</span>
                  </div>
                )}

                {modeId === 'level' && isVictory && (
                  <div
                    className={`p-2 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1.5 ${
                      levelSyncStatus === 'cloud' || isVerifiedGoogleUser
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    <Cloud className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {levelSyncStatus === 'cloud' || isVerifiedGoogleUser
                        ? `第 ${playingLevel + 1} 關進度已同步儲存至你的 Google 雲端帳號！`
                        : '已暫存本機！登入 Google 可永久雲端儲存升級進度'}
                    </span>
                  </div>
                )}

                {modeId === 'level' && isVictory && !isVerifiedGoogleUser && (
                  <button
                    type="button"
                    disabled={isAuthBusy}
                    onClick={() => {
                      soundFx.playClick();
                      void signInWithGoogle();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-pink-50 border border-pink-300 text-xs font-black text-pink-700 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <LogIn className="w-3.5 h-3.5 text-pink-500" />
                    <span>立即登入 Google 雲端保存第 {playingLevel + 1} 關</span>
                  </button>
                )}

                {syncStatus && modeId !== 'level' && (
                  <p className="text-[11px] font-bold text-slate-500 flex items-center justify-center gap-1">
                    <Cloud className="w-3.5 h-3.5 text-pink-500" />
                    <span>
                      {syncStatus === 'cloud'
                        ? '戰績已同步至個人雲端與排行榜'
                        : syncStatus === 'anonymous'
                        ? '分數已同步至公開排行榜'
                        : '分數已安全保存於本機'}
                    </span>
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  {modeId === 'level' && isVictory ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          startNewGame('level', playingLevel + 1);
                        }}
                        className="flex-1 py-2.5 px-4 text-xs font-black text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:to-teal-600 rounded-2xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <span>晉升第 {playingLevel + 1} 關</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          startNewGame('level', playingLevel);
                        }}
                        className="py-2.5 px-3 text-xs font-black text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-2xl cursor-pointer flex items-center justify-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>重玩本關</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          startNewGame(modeId, modeId === 'level' ? playingLevel : undefined);
                        }}
                        className="flex-1 py-2.5 px-4 text-xs font-black text-white bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 rounded-2xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>
                          {modeId === 'level' ? `再挑戰第 ${playingLevel} 關` : '再玩一局'}
                        </span>
                      </button>

                      {onOpenMyRecords && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            onOpenMyRecords();
                          }}
                          className="py-2.5 px-4 text-xs font-black text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-2xl cursor-pointer"
                        >
                          查看排行榜
                        </button>
                      )}
                    </>
                  )}
                </div>

                {modeId === 'level' && isVictory && onOpenMyRecords && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onOpenMyRecords();
                    }}
                    className="text-[11px] font-black text-pink-600 hover:text-pink-700 underline underline-offset-2 cursor-pointer"
                  >
                    查看王國排行榜
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Visual Special Candy Legend with Live Cutout Previews */}
        {!isFullscreen && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] font-bold text-slate-600">
            <div className="bg-pink-50/75 border border-pink-200 rounded-2xl px-3 py-2 flex items-center gap-2.5">
              <CandyLegendIcon kind="striped" className="w-8 h-8" />
              <span>4 連消 → 條紋精靈（消整行／整列）</span>
            </div>
            <div className="bg-amber-50/75 border border-amber-200 rounded-2xl px-3 py-2 flex items-center gap-2.5">
              <CandyLegendIcon kind="wrapped" className="w-8 h-8" />
              <span>T / L 型交錯 → 包裝精靈（3×3 爆破）</span>
            </div>
            <div className="bg-violet-50/75 border border-violet-200 rounded-2xl px-3 py-2 flex items-center gap-2.5">
              <CandyLegendIcon kind="colorBomb" className="w-8 h-8" />
              <span>5 連消 → 彩虹星願球（清全場同色）</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CandyCrushGame;
