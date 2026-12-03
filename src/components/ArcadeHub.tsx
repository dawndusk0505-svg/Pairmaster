import React, { Suspense, lazy, useState, useEffect } from 'react';
import { Coins, Sparkles, Gamepad2, Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { ARCADE_GAMES_META, GameModeKey } from '../data/spiritPairings';
import { MatchTheme } from '../data/matchThemes';
import { useKingdomProgress } from '../hooks/useKingdomProgress';
import { soundFx } from '../utils/audio';
import { CandySticker, CandyText } from './CandyStickers';

const FlipMatchGame = lazy(() =>
  import('./FlipMatchGame').then((m) => ({ default: m.FlipMatchGame }))
);
const LinkMatchGame = lazy(() =>
  import('./LinkMatchGame').then((m) => ({ default: m.LinkMatchGame }))
);
const SpiritMergeGame = lazy(() => import('./games/SpiritMergeGame'));
const SpiritTowerGame = lazy(() => import('./games/SpiritTowerGame'));
const FriendDuelGame = lazy(() => import('./games/FriendDuelGame'));
const CandyCrushGame = lazy(() => import('./games/CandyCrushGame'));
const CandySliceGame = lazy(() => import('./games/CandySliceGame'));

interface ArcadeHubProps {
  customTheme?: MatchTheme | null;
  onUpdateCustomTheme?: (theme: MatchTheme) => void;
  onOpenMyRecords?: () => void;
  onOpenCollection?: () => void;
  isActiveTab?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  showNativeFullscreenRestore?: boolean;
  onRequestNativeFullscreen?: () => void;
}

function getInitialSelectedGame(): GameModeKey {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('duelSeed')) return 'duel';
  }
  return 'flip';
}

export const ArcadeHub: React.FC<ArcadeHubProps> = ({
  customTheme = null,
  onUpdateCustomTheme,
  onOpenMyRecords,
  onOpenCollection,
  isActiveTab = true,
  isFullscreen = false,
  onToggleFullscreen,
  showNativeFullscreenRestore = false,
  onRequestNativeFullscreen,
}) => {
  const [selectedGame, setSelectedGame] = useState<GameModeKey>(getInitialSelectedGame);
  const [isMuted, setIsMuted] = useState(() => soundFx.getIsMuted());
  const { progress } = useKingdomProgress();

  useEffect(() => {
    return soundFx.subscribe(setIsMuted);
  }, []);

  const currentMeta = ARCADE_GAMES_META.find((g) => g.id === selectedGame) || ARCADE_GAMES_META[0];

  return (
    <div className={isFullscreen ? 'space-y-1' : 'space-y-3'}>
      {isFullscreen ? (
        /* Compact Floating Control Bar during Fullscreen Play */
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-pink-200/80 shadow-xs px-3 sm:px-6 py-1.5 select-none">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CandySticker symbol={currentMeta.iconEmoji} className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {currentMeta.title}
                </p>
                <p className="text-[10px] font-bold text-pink-500 hidden sm:block">
                  全螢幕鎖定模式 · 唯有按「退出全螢幕」鍵才會退出
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {showNativeFullscreenRestore && onRequestNativeFullscreen && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onRequestNativeFullscreen();
                  }}
                  title="重新擴展至瀏覽器原生全螢幕"
                  className="px-2.5 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-700 text-xs font-black flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">擴展全螢幕</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const muted = soundFx.toggleMute();
                  setIsMuted(muted);
                  if (!muted) soundFx.playClick();
                }}
                aria-label={isMuted ? '開啟音效' : '靜音'}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1 cursor-pointer transition-colors ${
                  isMuted
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-pink-50 border-pink-200 text-pink-700 hover:bg-pink-100'
                }`}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isMuted ? '已靜音' : '音效開'}</span>
              </button>

              {onToggleFullscreen && (
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-rose-300 text-rose-600 text-xs font-black shadow-2xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>退出全螢幕</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Compact Arcade Game Selector Bar */
        <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-3">
          <div className="bg-white/90 border border-pink-200 rounded-3xl p-3 sm:p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-pink-500 to-violet-500 text-white flex items-center justify-center shadow-xs">
                  <Gamepad2 className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-1.5">
                    <CandySticker symbol="🎮" className="w-5 h-5" />
                    <span>糖果王國遊戲廳（按需載入 · 7 大精選玩法）</span>
                  </h2>
                  <p className="text-[11px] font-bold text-slate-500">
                    每次只運作你正在玩的 1 款遊戲，輕盈流暢唔發熱！每局完結即賺星幣解鎖閃卡～
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onToggleFullscreen && (
                  <button
                    type="button"
                    onClick={onToggleFullscreen}
                    className="px-3 py-1.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-xs font-black shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>全螢幕遊玩</span>
                  </button>
                )}

                {onOpenCollection && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onOpenCollection();
                    }}
                    className="px-3 py-1.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-black text-amber-800 flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Coins className="w-3.5 h-3.5 text-amber-500" />
                    <span className="font-mono">{progress.candyCoins}</span>
                    <span>星幣 · 圖鑑 {progress.unlockedCardIds.length}/36 →</span>
                  </button>
                )}
              </div>
            </div>

            {/* 7-Game Responsive Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {ARCADE_GAMES_META.map((game) => {
                const isSelected = selectedGame === game.id;
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedGame(game.id);
                    }}
                    className={`relative p-2.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                      isSelected
                        ? 'bg-pink-50/90 border-pink-500 ring-2 ring-pink-200 shadow-sm'
                        : 'bg-white border-pink-100 hover:border-pink-300 hover:bg-pink-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <CandySticker symbol={game.iconEmoji} className="w-6 h-6" />
                      {game.isNew && (
                        <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-rose-500 to-amber-400 text-white text-[9px] font-black">
                          NEW
                        </span>
                      )}
                    </div>
                    <div>
                      <p
                        className={`text-xs font-black truncate ${
                          isSelected ? 'text-pink-700' : 'text-slate-800'
                        }`}
                      >
                        {game.shortTitle}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 truncate">{game.badge}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-50 via-white to-violet-50 border border-pink-100 text-[11px] font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                <span>
                  正在遊玩：<strong className="text-pink-700">{currentMeta.title}</strong> —{' '}
                  <CandyText text={currentMeta.tagline} />
                </span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Only mount the active selected game inside Suspense so idle games cost zero CPU/RAM */}
      <div data-protect-media="true">
        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto my-8 p-10 rounded-3xl bg-white/90 border border-pink-200 text-center space-y-2 shadow-sm">
              <div className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-500 flex items-center justify-center mx-auto animate-bounce">
                <CandySticker symbol={currentMeta.iconEmoji} className="w-7 h-7" />
              </div>
              <p className="text-sm font-black text-slate-700">正在載入《{currentMeta.title}》...</p>
              <p className="text-xs font-bold text-slate-400">按需分包加速載入中，請稍候～</p>
            </div>
          }
        >
          {selectedGame === 'flip' && (
            <FlipMatchGame
              customTheme={customTheme}
              onUpdateCustomTheme={onUpdateCustomTheme}
              onOpenMyRecords={onOpenMyRecords}
              isActiveTab={isActiveTab}
            />
          )}
          {selectedGame === 'link' && (
            <LinkMatchGame
              customTheme={customTheme}
              onUpdateCustomTheme={onUpdateCustomTheme}
              onOpenMyRecords={onOpenMyRecords}
              isActiveTab={isActiveTab}
            />
          )}
          {selectedGame === 'merge' && (
            <SpiritMergeGame
              isActiveTab={isActiveTab}
              isFullscreen={isFullscreen}
              onOpenMyRecords={onOpenMyRecords}
            />
          )}
          {selectedGame === 'tower' && (
            <SpiritTowerGame isActiveTab={isActiveTab} onOpenMyRecords={onOpenMyRecords} />
          )}
          {selectedGame === 'duel' && (
            <FriendDuelGame isActiveTab={isActiveTab} onOpenMyRecords={onOpenMyRecords} />
          )}
          {selectedGame === 'crush' && (
            <CandyCrushGame
              isActiveTab={isActiveTab}
              isFullscreen={isFullscreen}
              onOpenMyRecords={onOpenMyRecords}
            />
          )}
          {selectedGame === 'slice' && (
            <CandySliceGame
              isActiveTab={isActiveTab}
              isFullscreen={isFullscreen}
              onOpenMyRecords={onOpenMyRecords}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
};

export default ArcadeHub;
