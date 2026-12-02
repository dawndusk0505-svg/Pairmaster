import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { CompatibilityMatcher } from './components/CompatibilityMatcher';
import { SwipeMatchSimulator } from './components/SwipeMatchSimulator';
import { DailyLuckyPair } from './components/DailyLuckyPair';
import { ShareModal } from './components/ShareModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { DailyNoticeBoard } from './components/DailyNoticeBoard';
import { AdminNoticeModal, AdminTab } from './components/AdminNoticeModal';
import { NoticeSubmissionModal } from './components/NoticeSubmissionModal';
import { PlayerProfileModal } from './components/PlayerProfileModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';
import { Sparkles, Gamepad2, Coins, Compass, Heart, Sun, X } from 'lucide-react';
import { soundFx } from './utils/audio';
import { MATCH_THEMES, MatchTheme } from './data/matchThemes';
import { preloadThemeItems } from './utils/imagePreload';
import matchBannerImg from './assets/images/match_banner_realm_1794493181788.jpg';
import { CandySticker } from './components/CandyStickers';

const ArcadeHub = lazy(() => import('./components/ArcadeHub'));
const SpiritCollectionWall = lazy(() => import('./components/SpiritCollectionWall'));

interface ErrorBoundaryState {
  hasError: boolean;
  errorSummary: string;
}

async function clearServiceWorkersAndCaches(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((reg) => reg.unregister().catch(() => false)));
    }
  } catch {
    // ignore
  }
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k).catch(() => false)));
    }
  } catch {
    // ignore
  }
}

function clearVolatileLocalStorage(): void {
  try {
    const exactKeys = [
      'pairmaster_custom_theme_v2',
      'pairmaster_compat_my_profile_v1',
      'pairmaster_audio_muted',
    ];
    exactKeys.forEach((k) => localStorage.removeItem(k));
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('pairmaster_swipe_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorSummary: '' };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const errObj = error instanceof Error ? error : null;
    const summary = errObj
      ? `${errObj.name || 'Error'}: ${errObj.message || 'Unknown error'}`
      : String(error || 'Unknown error');
    return { hasError: true, errorSummary: summary.slice(0, 180) };
  }

  componentDidCatch(error: Error) {
    const msg = error?.message || '';
    const isChunkError =
      /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Unable to preload CSS/i.test(
        msg
      );
    if (isChunkError) {
      try {
        if (sessionStorage.getItem('pm_chunk_heal_once') !== '1') {
          sessionStorage.setItem('pm_chunk_heal_once', '1');
          void clearServiceWorkersAndCaches().then(() => {
            window.location.reload();
          });
        }
      } catch {
        // ignore
      }
    }
  }

  handleHardRefresh = () => {
    void clearServiceWorkersAndCaches().then(() => {
      const url = new URL(window.location.href);
      url.searchParams.set('_pm_reload', String(Date.now()));
      window.location.replace(url.toString());
    });
  };

  handleClearLocalAndRefresh = () => {
    clearVolatileLocalStorage();
    this.handleHardRefresh();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF5F8] flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-white border-2 border-pink-200 rounded-3xl p-6 text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-pink-100 border border-pink-200 flex items-center justify-center">
              <CandySticker symbol="🌸" className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-black text-slate-900">頁面載入遇到小阻滯</h2>
              <p className="text-xs font-bold text-slate-500 leading-relaxed">
                可能因為裝置留存了舊版網頁快取或異常暫存，點擊下方按鈕清除舊快取並重新載入即可恢復！
              </p>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={this.handleHardRefresh}
                className="w-full py-2.5 px-4 text-xs font-black text-white bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 rounded-2xl shadow-md cursor-pointer"
              >
                重新整理 PairMaster
              </button>
              <button
                type="button"
                onClick={this.handleClearLocalAndRefresh}
                className="w-full py-2 px-4 text-[11px] font-bold text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-2xl cursor-pointer"
              >
                清除異常暫存並重載（保留帳號進度）
              </button>
            </div>
            {this.state.errorSummary && (
              <details className="text-left bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <summary className="text-[10px] font-bold text-slate-500 cursor-pointer select-none">
                  查看技術診斷訊息
                </summary>
                <p className="mt-1.5 text-[10px] font-mono text-slate-600 break-all">
                  {this.state.errorSummary}
                </p>
              </details>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function loadSavedCustomTheme(): MatchTheme | null {
  try {
    const saved = localStorage.getItem('pairmaster_custom_theme_v2');
    if (!saved) return null;
    const parsed = JSON.parse(saved) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const candidate = parsed as Partial<MatchTheme>;
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.name !== 'string' ||
      !Array.isArray(candidate.items) ||
      candidate.items.length < 6
    ) {
      return null;
    }
    const validItems = candidate.items.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.symbol === 'string' &&
        typeof item.color === 'string'
    );
    if (!validItems) return null;
    return candidate as MatchTheme;
  } catch {
    // ignore
  }
  return null;
}

function AppContent() {
  const { isVerifiedGoogleUser, cloudCustomTheme, saveCustomTheme, cloudError, clearCloudError } = useFirebase();
  const [activeTab, setActiveTab] = useState<ActiveTab>('arcade');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminModalTab, setAdminModalTab] = useState<AdminTab | undefined>(undefined);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [submitModalDefaultType, setSubmitModalDefaultType] = useState<'birthday' | 'confession'>('birthday');
  const [leaderboardTab, setLeaderboardTab] = useState<'global' | 'mine'>('global');
  const [localCustomTheme, setLocalCustomTheme] = useState<MatchTheme | null>(loadSavedCustomTheme);
  const [isFullscreenMode, setIsFullscreenMode] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const fullscreenContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLElement | null>(null);

  const canNativeFullscreen =
    typeof document !== 'undefined' &&
    Boolean(
      document.fullscreenEnabled ||
        (document as Document & { webkitFullscreenEnabled?: boolean }).webkitFullscreenEnabled
    );

  // On phones/tablets, browser native requestFullscreen() arms OS-level "swipe down to exit fullscreen",
  // which hijacks downward tile pushes in match-3. Keep locked 100dvh app-fullscreen on touch devices
  // and only trigger native requestFullscreen automatically on desktop pointer devices.
  const isTouchPrimaryDevice =
    typeof window !== 'undefined' &&
    Boolean(
      window.matchMedia?.('(pointer: coarse)').matches ||
        (navigator.maxTouchPoints > 0 && window.innerWidth <= 1024)
    );

  // Sync native browser fullscreen indicator WITHOUT ever forcing exit from our locked full-viewport mode
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const activeEl = doc.fullscreenElement || doc.webkitFullscreenElement || null;
      setIsNativeFullscreen(Boolean(activeEl));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Lock background page scroll & disable pull-to-refresh while fullscreen mode is active
  useEffect(() => {
    if (!isFullscreenMode) return;
    const html = document.documentElement;
    const body = document.body;
    const savedScrollY = window.scrollY;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.classList.add('fullscreen-lock');
    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${savedScrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';

    const scroller = scrollBodyRef.current;
    if (scroller) {
      scroller.scrollTop = scroller.scrollHeight > scroller.clientHeight + 2 ? 1 : 0;
    }

    return () => {
      html.classList.remove('fullscreen-lock');
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, savedScrollY);
    };
  }, [isFullscreenMode]);

  // Block downward pull-to-refresh / overscroll exit gestures inside fullscreen container
  useEffect(() => {
    if (!isFullscreenMode) return;
    const container = fullscreenContainerRef.current;
    const scroller = scrollBodyRef.current;
    if (!container || !scroller) return;

    let lastY = 0;

    const isInteractiveControl = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"]')
      );
    };

    const isLockedGameSurface = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      if (isInteractiveControl(target)) return false;
      return Boolean(
        target instanceof HTMLCanvasElement ||
          target.closest('[data-lock-touch="true"]') ||
          target.closest('.touch-none')
      );
    };

    const findScrollable = (target: EventTarget | null): HTMLElement => {
      let node = target instanceof HTMLElement ? target : null;
      while (node && node !== container) {
        const style = window.getComputedStyle(node);
        const canScrollY =
          (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          node.scrollHeight > node.clientHeight + 2;
        if (canScrollY) return node;
        node = node.parentElement;
      }
      return scroller;
    };

    const clampScrollAwayFromEdges = (el: HTMLElement) => {
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 2) return;
      if (el.scrollTop <= 0) {
        el.scrollTop = 1;
      } else if (el.scrollTop >= maxScroll) {
        el.scrollTop = maxScroll - 1;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      lastY = e.touches[0].clientY;

      // Prevent browser scroll/pull-to-refresh gesture recognition at touchstart on game boards;
      // Pointer Events (pointerdown/move/up) continue firing normally for tile swipes.
      if (isLockedGameSurface(e.target) && e.cancelable) {
        e.preventDefault();
        return;
      }

      const scrollEl = findScrollable(e.target);
      clampScrollAwayFromEdges(scrollEl);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1 || !e.cancelable) return;
      const currentY = e.touches[0].clientY;
      const dy = currentY - lastY;
      lastY = currentY;

      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (isLockedGameSurface(target)) {
        e.preventDefault();
        return;
      }

      const scrollEl = findScrollable(target);
      const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
      const hasOverflow = maxScroll > 2;

      // Immediately block pull-down when no overflow or when at/near top/bottom edges
      if (!hasOverflow || (dy > 0 && scrollEl.scrollTop <= 1) || (dy < 0 && scrollEl.scrollTop >= maxScroll - 1)) {
        e.preventDefault();
      }
    };

    const onScroll = () => {
      clampScrollAwayFromEdges(scroller);
    };

    container.addEventListener('touchstart', onTouchStart, { passive: false, capture: true });
    container.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      container.removeEventListener('touchstart', onTouchStart, { capture: true });
      container.removeEventListener('touchmove', onTouchMove, { capture: true });
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [isFullscreenMode]);

  const requestNativeFullscreen = useCallback(() => {
    if (!canNativeFullscreen) return;
    const targetEl = (fullscreenContainerRef.current || document.documentElement) as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    try {
      const req = targetEl.requestFullscreen
        ? targetEl.requestFullscreen({ navigationUI: 'hide' })
        : targetEl.webkitRequestFullscreen
        ? targetEl.webkitRequestFullscreen()
        : null;
      if (req && typeof (req as Promise<void>).then === 'function') {
        (req as Promise<void>)
          .then(() => setIsNativeFullscreen(true))
          .catch(() => setIsNativeFullscreen(false));
      } else if (targetEl.webkitRequestFullscreen) {
        setIsNativeFullscreen(true);
      }
    } catch {
      setIsNativeFullscreen(false);
    }
  }, [canNativeFullscreen]);

  const handleToggleFullscreen = useCallback(() => {
    soundFx.playClick();
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const nativeEl = doc.fullscreenElement || doc.webkitFullscreenElement || null;

    if (isFullscreenMode) {
      document.documentElement.classList.remove('fullscreen-lock');
      setIsFullscreenMode(false);
      setIsNativeFullscreen(false);
      if (nativeEl) {
        try {
          if (doc.exitFullscreen) {
            void doc.exitFullscreen().catch(() => {});
          } else if (doc.webkitExitFullscreen) {
            void doc.webkitExitFullscreen();
          }
        } catch {
          // ignore
        }
      }
      return;
    }

    document.documentElement.classList.add('fullscreen-lock');
    setIsFullscreenMode(true);
    if (!isTouchPrimaryDevice) {
      requestNativeFullscreen();
    }
  }, [isFullscreenMode, isTouchPrimaryDevice, requestNativeFullscreen]);

  useEffect(() => {
    preloadThemeItems(MATCH_THEMES[0].items);
  }, []);

  // 防右鍵另存、防拖曳圖片（保留輸入框複製貼上與標記為 data-allow-save 的 QR Code）
  useEffect(() => {
    const isAllowedSaveTarget = (target: EventTarget | null): Element | null => {
      if (!(target instanceof Element)) return null;
      return target.closest('[data-allow-save="true"]');
    };

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (isAllowedSaveTarget(target)) return;

      if (
        target instanceof HTMLImageElement ||
        target instanceof HTMLCanvasElement ||
        (target instanceof Element && target.closest('[data-protect-media="true"]'))
      ) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target;
      if (isAllowedSaveTarget(target)) return;
      if (
        target instanceof HTMLImageElement ||
        target instanceof HTMLCanvasElement ||
        (target instanceof Element && target.closest('[data-protect-media="true"]'))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
    };
  }, []);

  const openNoticeSubmit = (type: 'birthday' | 'confession' = 'birthday') => {
    setSubmitModalDefaultType(type);
    setIsSubmitModalOpen(true);
  };

  const openAdminModal = (tab?: AdminTab) => {
    setAdminModalTab(tab);
    setIsAdminModalOpen(true);
  };

  const openLeaderboard = (tab: 'global' | 'mine' = 'global') => {
    setLeaderboardTab(tab);
    setIsLeaderboardOpen(true);
  };

  const effectiveCustomTheme = cloudCustomTheme || localCustomTheme;

  const handleUpdateCustomTheme = (nextTheme: MatchTheme) => {
    setLocalCustomTheme(nextTheme);
    if (isVerifiedGoogleUser) {
      void saveCustomTheme(nextTheme);
    }
  };

  const handleSelectAndScroll = (tab: ActiveTab, shouldScroll = false) => {
    setActiveTab(tab);
    if (shouldScroll) {
      const el = document.getElementById('game-workspace');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hideNavbarForArcadeFullscreen = isFullscreenMode && activeTab === 'arcade';

  return (
    <div
      ref={fullscreenContainerRef}
      className={
        isFullscreenMode
          ? 'fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden overscroll-none bg-[#FFF5F8] text-slate-800 flex flex-col font-sans selection:bg-pink-200 selection:text-pink-900 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]'
          : 'min-h-screen bg-[#FFF5F8] text-slate-800 flex flex-col font-sans selection:bg-pink-200 selection:text-pink-900'
      }
    >
      {/* 3-Zone Navbar (hidden during distraction-free Arcade fullscreen) */}
      {!hideNavbarForArcadeFullscreen && (
        <Navbar
          activeTab={activeTab}
          onSelectTab={(tab) => handleSelectAndScroll(tab, false)}
          onQuickAction={() => handleSelectAndScroll('arcade', true)}
          onOpenShare={() => setIsShareModalOpen(true)}
          onOpenLeaderboard={() => openLeaderboard('global')}
          onOpenAdmin={() => openAdminModal()}
          onOpenVisitors={() => openAdminModal('visitors')}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          isFullscreen={isFullscreenMode}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Cloud Error / Quota Notice Banner */}
      {cloudError && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-800 font-bold flex items-center justify-center gap-3"
        >
          <span className="inline-flex items-center gap-1.5">
            <CandySticker symbol="☁️" className="w-4 h-4" />
            <span>{cloudError}</span>
          </span>
          <button
            type="button"
            onClick={clearCloudError}
            aria-label="關閉提示"
            className="p-0.5 rounded hover:bg-amber-200/60 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Share & Custom Short URL Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        appUrl="https://pairmaster-candy.pages.dev/"
      />

      {/* Cloud Leaderboard Modal */}
      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        initialTab={leaderboardTab}
        onOpenProfile={() => {
          setIsLeaderboardOpen(false);
          setIsProfileModalOpen(true);
        }}
      />

      {/* Self-service Player Profile & Candy Spirit Avatar Modal */}
      <PlayerProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      {/* Admin-Only Daily Notice & Visitors Control Modal */}
      <AdminNoticeModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        initialTab={adminModalTab}
      />

      {/* Public Booking & Message Submission Modal */}
      <NoticeSubmissionModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        defaultType={submitModalDefaultType}
      />

      {/* Main Content Area */}
      <main
        ref={scrollBodyRef}
        className={
          isFullscreenMode
            ? 'flex-1 min-h-0 overflow-y-auto overscroll-none pb-2'
            : 'flex-1 pb-14'
        }
      >
        {/* Pinned Top Notice Board: Birthday Blessing & Confession Board */}
        {!isFullscreenMode && (
          <DailyNoticeBoard
            onOpenAdmin={() => openAdminModal()}
            onOpenVisitors={() => openAdminModal('visitors')}
            onOpenSubmit={(t) => openNoticeSubmit(t)}
          />
        )}

        {/* Hero Showcase Section with Pastel Pink Theme */}
        {!isFullscreenMode && (
          <section className="relative overflow-hidden border-b border-pink-100 bg-gradient-to-b from-pink-100/70 via-rose-50/50 to-[#FFF5F8] py-5 sm:py-6 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: Title and Subtitle */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-pink-600 tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>SWEET PAIRING & MAGIC HEARTS</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight text-balance leading-tight">
                探索每一種甜蜜的{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-pink-400">
                  心靈配對
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed text-balance font-medium">
                從鍛鍊腦力的粉萌翻牌與連連看，到洞悉命運軌跡的浪漫星盤與 MBTI 契合度合盤；每一次輕觸，都充滿滿滿少女心！
              </p>

              {/* Mode Quick Navigation Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    handleSelectAndScroll('arcade', true);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer shadow-xs ${
                    activeTab === 'arcade'
                      ? 'bg-white border-pink-400 ring-2 ring-pink-300 shadow-pink-100 shadow-md'
                      : 'bg-white/70 border-pink-100 hover:border-pink-300 hover:bg-white'
                  }`}
                >
                  <Gamepad2 className={`w-4 h-4 mb-1.5 ${activeTab === 'arcade' ? 'text-pink-500' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-800 block">糖果遊戲廳</span>
                  <span className="text-[10px] text-pink-500 font-bold">6款配對＆新玩法</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    handleSelectAndScroll('collection', true);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer shadow-xs ${
                    activeTab === 'collection'
                      ? 'bg-white border-amber-400 ring-2 ring-amber-300 shadow-amber-100 shadow-md'
                      : 'bg-white/70 border-pink-100 hover:border-pink-300 hover:bg-white'
                  }`}
                >
                  <Coins className={`w-4 h-4 mb-1.5 ${activeTab === 'collection' ? 'text-amber-500' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-800 block">星幣圖鑑牆</span>
                  <span className="text-[10px] text-amber-600 font-bold">36閃卡＆CP徽章</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    handleSelectAndScroll('chemistry', true);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer shadow-xs ${
                    activeTab === 'chemistry'
                      ? 'bg-white border-pink-400 ring-2 ring-pink-300 shadow-pink-100 shadow-md'
                      : 'bg-white/70 border-pink-100 hover:border-pink-300 hover:bg-white'
                  }`}
                >
                  <Compass className={`w-4 h-4 mb-1.5 ${activeTab === 'chemistry' ? 'text-pink-500' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-800 block">契合測算</span>
                  <span className="text-[10px] text-pink-400 font-medium">下載合盤圖卡</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    handleSelectAndScroll('swipe', true);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer shadow-xs ${
                    activeTab === 'swipe'
                      ? 'bg-white border-pink-400 ring-2 ring-pink-300 shadow-pink-100 shadow-md'
                      : 'bg-white/70 border-pink-100 hover:border-pink-300 hover:bg-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 mb-1.5 ${activeTab === 'swipe' ? 'text-rose-500' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-800 block">心動卡牌</span>
                  <span className="text-[10px] text-pink-400 font-medium">好友對話保留</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    handleSelectAndScroll('fortune', true);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer col-span-2 sm:col-span-1 shadow-xs ${
                    activeTab === 'fortune'
                      ? 'bg-white border-pink-400 ring-2 ring-pink-300 shadow-pink-100 shadow-md'
                      : 'bg-white/70 border-pink-100 hover:border-pink-300 hover:bg-white'
                  }`}
                >
                  <Sun className={`w-4 h-4 mb-1.5 ${activeTab === 'fortune' ? 'text-pink-500' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-800 block">幸運籤卡</span>
                  <span className="text-[10px] text-pink-400 font-medium">每日開運盲盒</span>
                </button>
              </div>
            </div>

            {/* Right Column: Visual Game Banner */}
            <div className="lg:col-span-5 relative">
              <div
                data-protect-media="true"
                className="relative rounded-3xl overflow-hidden border-2 border-pink-200/80 shadow-xl shadow-pink-100 group select-none"
              >
                <img
                  src={matchBannerImg}
                  alt="配對王國概念繪卷"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover aspect-[16/9] group-hover:scale-102 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-pink-900/45 via-transparent to-transparent" />
                <div className="absolute inset-0 z-10" aria-hidden="true" />
                <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between text-xs text-white drop-shadow-md">
                  <span className="font-bold inline-flex items-center gap-1">
                    <CandySticker symbol="✨" className="w-3.5 h-3.5" />
                    <span>配對王國 · 糖果萌星登場</span>
                  </span>
                  <span className="text-[11px] font-bold opacity-95">即點即玩 →</span>
                </div>
              </div>
            </div>
          </div>
          </section>
        )}

        {/* Preserved Tab Panels with Lazy-Loaded Heavy Arcade & Collection Modules */}
        <section
          id="game-workspace"
          className={isFullscreenMode ? 'mt-0 scroll-mt-0' : 'mt-2 scroll-mt-16'}
        >
          <div className={activeTab === 'arcade' ? 'block' : 'hidden'}>
            <Suspense
              fallback={
                <div className="max-w-4xl mx-auto p-10 text-center text-sm font-black text-pink-500">
                  正在開啟糖果王國遊戲廳...
                </div>
              }
            >
              <ArcadeHub
                customTheme={effectiveCustomTheme}
                onUpdateCustomTheme={handleUpdateCustomTheme}
                onOpenMyRecords={() => openLeaderboard('mine')}
                onOpenCollection={() => handleSelectAndScroll('collection', true)}
                isActiveTab={activeTab === 'arcade'}
                isFullscreen={isFullscreenMode}
                onToggleFullscreen={handleToggleFullscreen}
                showNativeFullscreenRestore={
                  isFullscreenMode &&
                  !isTouchPrimaryDevice &&
                  canNativeFullscreen &&
                  !isNativeFullscreen
                }
                onRequestNativeFullscreen={requestNativeFullscreen}
              />
            </Suspense>
          </div>
          <div className={activeTab === 'collection' ? 'block' : 'hidden'}>
            {activeTab === 'collection' && (
              <Suspense
                fallback={
                  <div className="max-w-4xl mx-auto p-10 text-center text-sm font-black text-amber-600">
                    正在展開 36 位糖果精靈閃卡牆...
                  </div>
                }
              >
                <SpiritCollectionWall />
              </Suspense>
            )}
          </div>
          <div className={activeTab === 'chemistry' ? 'block' : 'hidden'}>
            <CompatibilityMatcher />
          </div>
          <div className={activeTab === 'swipe' ? 'block' : 'hidden'}>
            <SwipeMatchSimulator />
          </div>
          <div className={activeTab === 'fortune' ? 'block' : 'hidden'}>
            <DailyLuckyPair />
          </div>
        </section>
      </main>

      {/* Offline Status Pill */}
      <OfflineIndicator />

      {/* Minimalist Pastel Pink Footer */}
      {!isFullscreenMode && (
        <footer className="border-t border-pink-200/70 py-6 px-4 bg-white/70 text-xs text-slate-500">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-pink-600 font-bold">PairMaster</span>
              <span aria-hidden="true">·</span>
              <span>粉系萌萌配對平台</span>
              <span aria-hidden="true">·</span>
              <span>雲端即時同步版</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="hover:text-pink-600 transition-colors">Web Audio 萌趣合成音效</span>
              <span aria-hidden="true">·</span>
              <span>© 2026 PairMaster</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </AppErrorBoundary>
  );
}
