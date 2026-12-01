import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Cake,
  HeartHandshake,
  ShieldCheck,
  Settings,
  Sparkles,
  Crown,
  Pin,
  BellRing,
  CalendarPlus,
  ZoomIn,
  X,
  Music,
  Users,
  Heart,
  CheckCircle2,
  Download,
  Share2,
  Video,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { soundFx } from '../utils/audio';
import {
  buildNoticeKeepsakePng,
  canUseNativeFileShare,
  downloadDataUrlPhoto,
  isMobileTouchDevice,
  shareImageFileToGallery,
} from '../utils/noticeKeepsakePng';
import {
  GeneratedKeepsakeVideo,
  isBirthdayVideoRecordingSupported,
  recordBirthdayKeepsakeVideo,
} from '../utils/noticeKeepsakeVideo';
import { CandySticker, CandyText } from './CandyStickers';

interface DailyNoticeBoardProps {
  onOpenAdmin?: () => void;
  onOpenVisitors?: () => void;
  onOpenSubmit?: (defaultType?: 'birthday' | 'confession') => void;
}

const FAIRY_BULBS = [
  { color: 'bg-pink-400 shadow-[0_0_8px_#f472b6]', cls: 'twinkle-bulb-1' },
  { color: 'bg-amber-300 shadow-[0_0_8px_#fcd34d]', cls: 'twinkle-bulb-2' },
  { color: 'bg-emerald-300 shadow-[0_0_8px_#6ee7b7]', cls: 'twinkle-bulb-3' },
  { color: 'bg-sky-300 shadow-[0_0_8px_#7dd3fc]', cls: 'twinkle-bulb-1' },
  { color: 'bg-violet-300 shadow-[0_0_8px_#c4b5fd]', cls: 'twinkle-bulb-2' },
  { color: 'bg-rose-400 shadow-[0_0_8px_#fb7185]', cls: 'twinkle-bulb-3' },
  { color: 'bg-yellow-300 shadow-[0_0_8px_#fde047]', cls: 'twinkle-bulb-1' },
  { color: 'bg-cyan-300 shadow-[0_0_8px_#67e8f9]', cls: 'twinkle-bulb-2' },
  { color: 'bg-fuchsia-400 shadow-[0_0_8px_#e879f9]', cls: 'twinkle-bulb-3' },
];

const BIRTHDAY_CONFETTI_PIECES = [
  { left: '4%', delay: '-0.6s', duration: '4.6s', sway: '14px', color: 'bg-pink-400', shape: 'w-2.5 h-1.5 rounded-full' },
  { left: '10%', delay: '-2.9s', duration: '5.5s', sway: '-12px', color: 'bg-amber-300', shape: 'w-2 h-2.5 rounded-[2px]' },
  { left: '16%', delay: '-1.4s', duration: '4.9s', sway: '16px', color: 'bg-sky-300', shape: 'w-2 h-2 rotate-45 rounded-[2px]' },
  { left: '22%', delay: '-4.2s', duration: '6.1s', sway: '-15px', color: 'bg-rose-400', shape: 'w-2.5 h-1.5 rounded-full' },
  { left: '28%', delay: '-0.2s', duration: '5.1s', sway: '12px', color: 'bg-emerald-300', shape: 'w-2 h-2.5 rounded-[2px]' },
  { left: '34%', delay: '-3.5s', duration: '4.7s', sway: '-18px', color: 'bg-yellow-300', shape: 'w-2 h-2 rounded-full' },
  { left: '40%', delay: '-1.9s', duration: '5.8s', sway: '15px', color: 'bg-violet-300', shape: 'w-2.5 h-1.5 rounded-full' },
  { left: '46%', delay: '-4.9s', duration: '5.2s', sway: '-14px', color: 'bg-pink-300', shape: 'w-2 h-2 rotate-45 rounded-[2px]' },
  { left: '52%', delay: '-0.9s', duration: '4.5s', sway: '18px', color: 'bg-amber-400', shape: 'w-2 h-2.5 rounded-[2px]' },
  { left: '58%', delay: '-3.1s', duration: '6.3s', sway: '-16px', color: 'bg-rose-300', shape: 'w-2.5 h-1.5 rounded-full' },
  { left: '64%', delay: '-2.2s', duration: '5.0s', sway: '13px', color: 'bg-cyan-300', shape: 'w-2 h-2 rounded-full' },
  { left: '70%', delay: '-5.3s', duration: '5.7s', sway: '-13px', color: 'bg-fuchsia-300', shape: 'w-2 h-2.5 rounded-[2px]' },
  { left: '76%', delay: '-1.1s', duration: '4.8s', sway: '16px', color: 'bg-yellow-300', shape: 'w-2.5 h-1.5 rounded-full' },
  { left: '82%', delay: '-3.8s', duration: '5.9s', sway: '-17px', color: 'bg-pink-400', shape: 'w-2 h-2 rotate-45 rounded-[2px]' },
  { left: '88%', delay: '-2.6s', duration: '5.3s', sway: '14px', color: 'bg-emerald-300', shape: 'w-2 h-2 rounded-full' },
  { left: '94%', delay: '-4.5s', duration: '4.6s', sway: '-12px', color: 'bg-amber-300', shape: 'w-2.5 h-1.5 rounded-full' },
  { left: '13%', delay: '-5.8s', duration: '6.6s', sway: '10px', color: 'bg-rose-400', shape: 'w-2 h-2 rounded-full' },
  { left: '67%', delay: '-0.4s', duration: '6.2s', sway: '-11px', color: 'bg-sky-300', shape: 'w-2.5 h-1.5 rounded-full' },
];

export const DailyNoticeBoard: React.FC<DailyNoticeBoardProps> = ({
  onOpenAdmin,
  onOpenVisitors,
  onOpenSubmit,
}) => {
  const {
    todayBirthdayNotice,
    todayConfessionNotice,
    todayHkDate,
    isAdmin,
    isSuperAdmin,
    pendingNoticeRequests,
    myNoticeRequests,
    externalVisitorCount,
    getNoticeReactionStats,
    sendNoticeReaction,
  } = useFirebase();

  const [zoomedPhoto, setZoomedPhoto] = useState<{
    src: string;
    caption: string;
    file?: File;
    filename?: string;
    isKeepsakeCard?: boolean;
  } | null>(null);
  const [savedNoticeToast, setSavedNoticeToast] = useState<'birthday' | 'confession' | 'photo' | 'video' | null>(null);
  const [isExportingCard, setIsExportingCard] = useState<'birthday' | 'confession' | null>(null);
  const [videoProgress, setVideoProgress] = useState<{ percent: number; elapsed: number; duration: number } | null>(null);
  const [videoPreview, setVideoPreview] = useState<(GeneratedKeepsakeVideo & { file?: File }) | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoAbortRef = useRef<AbortController | null>(null);
  const [songState, setSongState] = useState<'idle' | 'waiting_tap' | 'playing' | 'muted_hint'>('idle');
  const hasPlayedBirthdayRef = useRef<string | null>(null);

  const hasAnyNotice = Boolean(todayBirthdayNotice || todayConfessionNotice);
  const pendingCount = isSuperAdmin ? pendingNoticeRequests.length : 0;
  const approvedUpcoming = myNoticeRequests.filter(
    (r) => r.status === 'approved' && r.targetDate >= todayHkDate
  );
  const birthdayReaction = getNoticeReactionStats('birthday');
  const confessionReaction = getNoticeReactionStats('confession');

  const handleCelebrateReaction = (type: 'birthday' | 'confession') => {
    soundFx.playMatchSuccess(2);
    try {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.35 },
        colors:
          type === 'birthday'
            ? ['#fbbf24', '#fb7185', '#f472b6', '#38bdf8']
            : ['#f472b6', '#fb7185', '#fda4af', '#e879f9'],
      });
    } catch {
      // ignore
    }
    void sendNoticeReaction(type, type === 'birthday' ? 'cake' : 'heart');
  };

  const markSavedToast = (kind: 'birthday' | 'confession' | 'photo' | 'video') => {
    soundFx.playPowerUp();
    setSavedNoticeToast(kind);
    window.setTimeout(() => {
      setSavedNoticeToast((prev) => (prev === kind ? null : prev));
    }, 2500);
  };

  const handleSaveKeepsakeCard = async (type: 'birthday' | 'confession') => {
    const notice = type === 'birthday' ? todayBirthdayNotice : todayConfessionNotice;
    if (!notice || isExportingCard) return;
    soundFx.playClick();
    setIsExportingCard(type);
    try {
      const generated = await buildNoticeKeepsakePng(notice, type);
      if (!generated) return;

      const shareFile = canUseNativeFileShare(generated.blob, generated.filename);
      if (isMobileTouchDevice()) {
        if (shareFile) {
          const shareStatus = await shareImageFileToGallery(shareFile, generated.shareTitle);
          if (shareStatus === 'shared') {
            markSavedToast(type);
            return;
          }
          if (shareStatus === 'cancelled') {
            return;
          }
        }
        // Fallback for iOS gesture expiry or IG/FB in-app browser: open full-size keepsake preview for direct long-press / one-tap save to Photos
        setZoomedPhoto({
          src: generated.dataUrl,
          caption: generated.shareTitle,
          file: shareFile ?? undefined,
          filename: generated.filename,
          isKeepsakeCard: true,
        });
        return;
      }

      const url = URL.createObjectURL(generated.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = generated.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1200);
      markSavedToast(type);
    } finally {
      setIsExportingCard(null);
    }
  };

  const handleSaveZoomedPhoto = async () => {
    if (!zoomedPhoto) return;
    soundFx.playClick();

    // Synchronous Web Share call when File is already cached (preserves iOS Safari tap activation so "Save Image" goes directly to Photos)
    if (zoomedPhoto.file && isMobileTouchDevice()) {
      const res = await shareImageFileToGallery(zoomedPhoto.file, zoomedPhoto.caption);
      if (res === 'shared') {
        markSavedToast('photo');
        return;
      }
      if (res === 'cancelled') {
        return;
      }
    }

    const cleanBase =
      zoomedPhoto.filename?.replace(/\.[^.]+$/, '') ||
      zoomedPhoto.caption.replace(/[^\p{L}\p{N}_-]+/gu, '_').replace(/^_+|_+$/g, '');
    const status = await downloadDataUrlPhoto(
      zoomedPhoto.src,
      cleanBase || 'pairmaster-keepsake',
      zoomedPhoto.caption
    );
    if (status === 'shared' || status === 'downloaded') {
      markSavedToast('photo');
    }
  };

  const triggerBlobDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleStartRecordBirthdayVideo = async () => {
    if (!todayBirthdayNotice || videoProgress) return;
    soundFx.playClick();
    setVideoError(null);

    if (!isBirthdayVideoRecordingSupported()) {
      setVideoError('此裝置瀏覽器暫時唔支援影片錄製，請轉用 Safari／Chrome 或先儲存相片留念');
      return;
    }

    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxCtor) {
      setVideoError('此裝置瀏覽器暫時唔支援音訊錄製，請轉用 Safari／Chrome 或先儲存相片留念');
      return;
    }

    // Create & resume AudioContext synchronously inside the tap gesture before any await
    const audioCtx = new AudioCtxCtor();
    void audioCtx.resume().catch(() => {});

    // Stop ambient birthday playback so recorded monitor audio doesn't double up
    soundFx.stopHappyBirthday();
    setSongState('idle');

    const controller = new AbortController();
    videoAbortRef.current = controller;
    setVideoProgress({ percent: 0, elapsed: 0, duration: 11.5 });

    try {
      const res = await recordBirthdayKeepsakeVideo({
        notice: todayBirthdayNotice,
        audioCtx,
        isMuted: soundFx.getIsMuted(),
        onProgress: (percent, elapsed, duration) => {
          setVideoProgress({ percent, elapsed, duration });
        },
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;
      if (!res) {
        setVideoError('未能完成影片錄製，請再試一次或先儲存相片留念');
        return;
      }

      const shareFile = canUseNativeFileShare(res.blob, res.filename) ?? undefined;
      if (!isMobileTouchDevice()) {
        triggerBlobDownload(res.url, res.filename);
        markSavedToast('video');
      }
      setVideoPreview({ ...res, file: shareFile });
    } catch {
      if (!controller.signal.aborted) {
        setVideoError('未能完成影片錄製，請再試一次或先儲存相片留念');
      }
    } finally {
      videoAbortRef.current = null;
      setVideoProgress(null);
      void audioCtx.close().catch(() => {});
    }
  };

  const handleSaveVideoPreview = async () => {
    if (!videoPreview) return;
    soundFx.playClick();

    if (videoPreview.file && isMobileTouchDevice()) {
      const shareStatus = await shareImageFileToGallery(videoPreview.file, videoPreview.shareTitle);
      if (shareStatus === 'shared') {
        markSavedToast('video');
        return;
      }
      if (shareStatus === 'cancelled') {
        return;
      }
    }

    triggerBlobDownload(videoPreview.url, videoPreview.filename);
    markSavedToast('video');
  };

  useEffect(() => {
    const currentUrl = videoPreview?.url;
    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [videoPreview?.url]);

  useEffect(() => {
    return () => {
      videoAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!zoomedPhoto && !videoPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedPhoto(null);
        setVideoPreview(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedPhoto, videoPreview]);

  useEffect(() => {
    if (!todayBirthdayNotice) {
      soundFx.stopHappyBirthday();
      setSongState('idle');
      return;
    }

    const noticeKey = `${todayBirthdayNotice.activeDate}_${todayBirthdayNotice.recipientName}`;
    if (hasPlayedBirthdayRef.current === noticeKey) return;

    let cancelled = false;
    let isTrying = false;
    let removeListeners: (() => void) | null = null;

    const attachGestureFallback = () => {
      if (cancelled || removeListeners) return;

      const handleFirstGesture = (event: Event) => {
        if (cancelled || isTrying || hasPlayedBirthdayRef.current === noticeKey) return;
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('[data-birthday-replay="true"]')) {
          return;
        }

        isTrying = true;
        // Call playHappyBirthday synchronously in the gesture call stack before any await
        void soundFx
          .playHappyBirthday(() => {
            if (!cancelled) setSongState('idle');
          })
          .then((res) => {
            isTrying = false;
            if (cancelled) {
              soundFx.stopHappyBirthday();
              return;
            }
            if (res === 'played') {
              hasPlayedBirthdayRef.current = noticeKey;
              setSongState('playing');
              removeListeners?.();
              removeListeners = null;
            } else if (res === 'muted') {
              hasPlayedBirthdayRef.current = noticeKey;
              setSongState('idle');
              removeListeners?.();
              removeListeners = null;
            }
            // If still 'blocked' (e.g. a scroll drag rather than a tap), keep listeners active!
          });
      };

      const opts: AddEventListenerOptions = { capture: true, passive: true };
      window.addEventListener('touchend', handleFirstGesture, opts);
      window.addEventListener('click', handleFirstGesture, opts);
      window.addEventListener('keydown', handleFirstGesture, { capture: true });

      removeListeners = () => {
        window.removeEventListener('touchend', handleFirstGesture, { capture: true });
        window.removeEventListener('click', handleFirstGesture, { capture: true });
        window.removeEventListener('keydown', handleFirstGesture, { capture: true });
      };
    };

    const triggerInitialAutoplay = () => {
      if (cancelled || hasPlayedBirthdayRef.current === noticeKey) return;
      void soundFx
        .playHappyBirthday(() => {
          if (!cancelled) setSongState('idle');
        })
        .then((status) => {
          if (cancelled) {
            soundFx.stopHappyBirthday();
            return;
          }
          if (status === 'played') {
            hasPlayedBirthdayRef.current = noticeKey;
            setSongState('playing');
          } else if (status === 'muted') {
            hasPlayedBirthdayRef.current = noticeKey;
            setSongState('idle');
          } else {
            setSongState('waiting_tap');
            attachGestureFallback();
          }
        });
    };

    triggerInitialAutoplay();

    return () => {
      cancelled = true;
      removeListeners?.();
      removeListeners = null;
      soundFx.stopHappyBirthday();
      setSongState('idle');
    };
  }, [todayBirthdayNotice]);

  return (
    <section
      aria-label="今日限定置頂生日祝福欄與表白告示板"
      className="bg-gradient-to-b from-pink-100/85 via-rose-50/75 to-[#FFF5F8] border-b border-pink-200/80 py-3.5 sm:py-4 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto space-y-2.5">
        {/* Super Admin Real-time Notification Strip */}
        {isSuperAdmin && pendingCount > 0 && onOpenAdmin && (
          <div
            role="status"
            className="bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white rounded-2xl px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-2 animate-in fade-in duration-200"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
              <span className="w-7 h-7 rounded-xl bg-white/25 flex items-center justify-center shrink-0">
                <BellRing className="w-4 h-4 animate-bounce" />
              </span>
              <span>
                收到 {pendingCount} 份新的「生日祝福／表白」預約投稿，按時間排序等你允許即刻發佈！
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                onOpenAdmin();
              }}
              className="px-3.5 py-1.5 text-xs font-black bg-white text-rose-600 hover:bg-rose-50 rounded-xl shadow-xs cursor-pointer transition-transform active:scale-95 shrink-0"
            >
              立即審核並發佈 →
            </button>
          </div>
        )}

        {/* Submitter Approved Upcoming Reminder */}
        {approvedUpcoming.length > 0 && (
          <div
            role="status"
            className="bg-gradient-to-r from-emerald-50 via-teal-50 to-pink-50 border border-emerald-200 rounded-2xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-800"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="inline-flex flex-wrap items-center gap-1">
                <CandySticker symbol="🎊" className="w-4 h-4" />
                <span>
                  你預約於 <strong className="font-mono">{approvedUpcoming[0].targetDate}</strong> 給「
                  {approvedUpcoming[0].recipientName}」的
                  {approvedUpcoming[0].type === 'birthday' ? '生日祝福' : '浪漫表白'}已獲批！
                  {approvedUpcoming[0].targetDate === todayHkDate
                    ? '今日已為你置頂展示中'
                    : '當日香港 00:00 將自動置頂公開～'}
                </span>
                {approvedUpcoming[0].targetDate === todayHkDate && (
                  <CandySticker symbol="✨" className="w-4 h-4" />
                )}
              </span>
            </div>
          </div>
        )}

        {!hasAnyNotice ? (
          <div className="bg-white/95 border-2 border-pink-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 text-xs font-bold text-slate-700">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-400 to-amber-400 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Pin className="w-4 h-4" />
              </span>
              <div>
                <span className="text-rose-600 font-black inline-flex flex-wrap items-center gap-1">
                  <CandySticker symbol="🎂" className="w-4 h-4" />
                  <span>每日限定生日祝福欄</span>
                  <span>×</span>
                  <CandySticker symbol="💌" className="w-4 h-4" />
                  <span>浪漫表白置頂板</span>
                </span>
                <span className="mx-1.5 text-slate-300">·</span>
                <span>
                  今日（{todayHkDate}）置頂席位現正開放預約，字數不限！想同壽星慶祝或向心儀對象表白？即時揀日子投稿！
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenSubmit && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onOpenSubmit('birthday');
                    }}
                    className="px-3 py-1.5 text-xs font-black text-white bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                  >
                    <Cake className="w-3.5 h-3.5" />
                    <span>預約生日祝福欄</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onOpenSubmit('confession');
                    }}
                    className="px-3 py-1.5 text-xs font-black text-white bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                  >
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>投稿表白</span>
                  </button>
                </>
              )}

              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onOpenAdmin();
                  }}
                  className="px-3 py-1.5 text-xs font-black text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
                  <span>管理員設定</span>
                </button>
              )}

              {isSuperAdmin && onOpenVisitors && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onOpenVisitors();
                  }}
                  className="px-3 py-1.5 text-xs font-black text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Users className="w-3.5 h-3.5 text-sky-600" />
                  <span>訪客統計 ({externalVisitorCount})</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Pinned Top Bar Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[11px] font-black shadow-xs">
                  <Pin className="w-3 h-3" />
                  <span>今日主角</span>
                </span>
                <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>
                    {todayBirthdayNotice && todayConfessionNotice
                      ? '今日限定生日祝福 × 浪漫表白'
                      : todayBirthdayNotice
                      ? '今日限定生日祝福'
                      : '今日限定浪漫表白'}
                  </span>
                </h2>
                <span className="text-[11px] font-bold text-pink-700 bg-white border border-pink-200 px-2 py-0.5 rounded-lg font-mono">
                  {todayHkDate}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenSubmit && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onOpenSubmit('birthday');
                    }}
                    className="px-2.5 py-1 text-[11px] font-black text-white bg-gradient-to-r from-pink-500 to-amber-500 hover:from-pink-600 hover:to-amber-600 rounded-xl flex items-center gap-1 cursor-pointer transition-all shadow-xs active:scale-95"
                  >
                    <CalendarPlus className="w-3 h-3" />
                    <span>我想預約生日／投稿表白</span>
                  </button>
                )}

                {isAdmin && onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onOpenAdmin();
                    }}
                    className="px-2.5 py-1 text-[11px] font-black text-pink-700 bg-white hover:bg-pink-50 border border-pink-300 rounded-xl flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                  >
                    <Settings className="w-3 h-3" />
                    <span>管理員編輯{pendingCount > 0 ? ` (${pendingCount})` : ''}</span>
                  </button>
                )}

                {isSuperAdmin && onOpenVisitors && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onOpenVisitors();
                    }}
                    className="px-2.5 py-1 text-[11px] font-black text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-xl flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                  >
                    <Users className="w-3 h-3 text-sky-600" />
                    <span>訪客統計 ({externalVisitorCount})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Eye-Catching Pinned Dual Cards */}
            <div
              className={`grid gap-4 items-stretch ${
                todayBirthdayNotice && todayConfessionNotice
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {todayBirthdayNotice && (
                /* Flashing Colorful Rainbow Fairy-Light Border Frame */
                <div className="birthday-rainbow-frame rounded-3xl p-[4px] relative flex flex-col">
                  {/* Top & Bottom Twinkling Fairy Light Bulbs */}
                  <div
                    className="flex items-center justify-around px-6 pb-1 pt-0.5 pointer-events-none shrink-0"
                    aria-hidden="true"
                  >
                    {FAIRY_BULBS.map((bulb, i) => (
                      <span
                        key={`top_${i}`}
                        className={`w-2 h-2 rounded-full ${bulb.color} ${bulb.cls}`}
                      />
                    ))}
                  </div>

                  <article className="relative overflow-hidden bg-gradient-to-br from-white via-rose-50/90 to-amber-50/90 rounded-[20px] p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                    {/* Continuous Ambient Falling Confetti / Petals on Birthday Notice */}
                    <div
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px] z-20"
                      aria-hidden="true"
                    >
                      {BIRTHDAY_CONFETTI_PIECES.map((piece, idx) => (
                        <span
                          key={`bday_confetti_${idx}`}
                          className={`birthday-confetti-piece ${piece.color} ${piece.shape} shadow-[0_1px_3px_rgba(244,63,94,0.18)]`}
                          style={
                            {
                              left: piece.left,
                              animationDelay: piece.delay,
                              animationDuration: piece.duration,
                              '--sway': piece.sway,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </div>

                    <div className="space-y-3 relative z-10">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2.5">
                          <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-400 to-pink-500 text-white flex items-center justify-center shadow-md">
                            <Cake className="w-5 h-5" />
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-800 bg-amber-200/80 border border-amber-300 px-2 py-0.5 rounded-md">
                                <Crown className="w-3 h-3 text-amber-600" />
                                <span>今日主角登場</span>
                              </span>
                            </div>
                            <h3 className="text-base font-black text-slate-900 mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <CandySticker symbol="🎂" className="w-5 h-5" />
                              <span>HAPPY BIRTHDAY 生日祝福</span>
                              <CandySticker symbol="🎉" className="w-5 h-5" />
                            </h3>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 select-none" aria-hidden="true">
                          <CandySticker symbol="🎈" className="w-5 h-5" />
                          <CandySticker symbol="✨" className="w-5 h-5" />
                          <CandySticker symbol="🎁" className="w-5 h-5" />
                        </span>
                      </div>

                      {/* Birthday VIP Superstar Spotlight */}
                      <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 rounded-2xl p-3 text-white shadow-md flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CandySticker symbol="👑" className="w-5 h-5" />
                          <span className="text-sm sm:text-base font-black tracking-wide">
                            祝「{todayBirthdayNotice.recipientName}」生日快樂！
                          </span>
                        </div>
                        <span className="text-xs font-bold bg-white/25 backdrop-blur-xs px-2.5 py-1 rounded-xl">
                          來自：{todayBirthdayNotice.senderName}
                        </span>
                      </div>

                      {todayBirthdayNotice.photoDataUrl ? (
                        <div className="flex flex-col sm:flex-row gap-3.5 items-center sm:items-stretch">
                          <button
                            type="button"
                            onClick={() => {
                              soundFx.playClick();
                              setZoomedPhoto({
                                src: todayBirthdayNotice.photoDataUrl!,
                                caption: `🎂 祝「${todayBirthdayNotice.recipientName}」生日快樂！`,
                              });
                            }}
                            data-protect-media="true"
                            className="group relative bg-white p-1.5 pb-2 rounded-2xl shadow-lg ring-2 ring-amber-300 hover:ring-rose-400 transition-all shrink-0 cursor-pointer hover:-rotate-1 active:scale-95"
                            title="點擊放大睇相片"
                          >
                            <img
                              src={todayBirthdayNotice.photoDataUrl}
                              alt={`${todayBirthdayNotice.recipientName} 生日寫真`}
                              draggable={false}
                              className="w-36 h-36 sm:w-40 sm:h-40 object-cover rounded-xl"
                            />
                            <span className="absolute -top-2 -left-2 px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-400 to-rose-500 text-white text-[10px] font-black shadow-sm inline-flex items-center gap-1">
                              <CandySticker symbol="👑" className="w-3.5 h-3.5" />
                              <span>主角寫真</span>
                            </span>
                            <span className="mt-1.5 flex items-center justify-center gap-1 text-[10px] font-black text-rose-600">
                              <ZoomIn className="w-3 h-3" />
                              <span>點擊放大睇全圖</span>
                            </span>
                          </button>

                          <p className="flex-1 w-full bg-white border-2 border-amber-200/80 rounded-2xl p-3.5 text-sm sm:text-[15px] text-slate-800 font-bold leading-relaxed whitespace-pre-wrap break-words shadow-xs">
                            <CandyText text={todayBirthdayNotice.message} />
                          </p>
                        </div>
                      ) : (
                        <p className="bg-white border-2 border-amber-200/80 rounded-2xl p-3.5 text-sm sm:text-[15px] text-slate-800 font-bold leading-relaxed whitespace-pre-wrap break-words shadow-xs">
                          <CandyText text={todayBirthdayNotice.message} />
                        </p>
                      )}
                    </div>

                    {/* Interactive Birthday Blessing Reaction + Keepsake Card Download Bar */}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 bg-white/85 border border-amber-200 rounded-2xl px-3.5 py-2">
                      <span className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
                        <CandySticker symbol="🎉" className="w-4 h-4" />
                        <span>一齊為今日壽星送上最真摯嘅生日祝福</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleSaveKeepsakeCard('birthday')}
                          disabled={isExportingCard === 'birthday'}
                          title="儲存今日生日祝福紀念相片作留念"
                          className="px-2.5 py-1.5 text-xs font-black rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-700 transition-all flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-60"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {savedNoticeToast === 'birthday'
                              ? '已儲存相片 ✓'
                              : isExportingCard === 'birthday'
                              ? '製作中...'
                              : '儲存相片'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleStartRecordBirthdayVideo()}
                          disabled={Boolean(videoProgress)}
                          title="錄製包含生日歌與碎花飄落情景嘅紀念影片（與歌曲同長）"
                          className="px-2.5 py-1.5 text-xs font-black rounded-xl border border-rose-300 bg-gradient-to-r from-rose-50 to-pink-50 hover:from-rose-100 hover:to-pink-100 text-rose-700 transition-all flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-60"
                        >
                          <Video className="w-3.5 h-3.5 text-rose-500" />
                          <span>
                            {videoProgress
                              ? `錄製中 ${videoProgress.percent}%`
                              : savedNoticeToast === 'video'
                              ? '已儲存影片 ✓'
                              : '儲存影片'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCelebrateReaction('birthday')}
                          className={`px-3 py-1.5 text-xs font-black rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                            birthdayReaction.hasReacted
                              ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-white border-amber-300 shadow-xs'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          <Cake className="w-3.5 h-3.5" />
                          <span>
                            {birthdayReaction.hasReacted ? '已送出祝福' : '送出祝福'}
                          </span>
                        </button>
                      </div>
                    </div>
                    {videoError && (
                      <div className="relative z-10 flex items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 text-[11px] font-bold text-rose-700">
                        <span>{videoError}</span>
                        <button
                          type="button"
                          onClick={() => setVideoError(null)}
                          aria-label="關閉提示"
                          className="p-0.5 rounded-md hover:bg-rose-100 text-rose-500 cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="relative z-10 bg-gradient-to-r from-amber-100/90 via-rose-100/80 to-pink-100/90 border border-amber-200 rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-xl bg-white text-rose-500 flex items-center justify-center shadow-xs shrink-0 ${
                            songState === 'playing' ? 'animate-bounce' : ''
                          }`}
                        >
                          <Music className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-rose-800 truncate flex items-center gap-1">
                            <CandySticker symbol="🎶" className="w-4 h-4" />
                            <span>今日壽星專屬生日歌 · Happy Birthday</span>
                          </p>
                          {songState !== 'idle' && (
                            <p className="text-[10px] font-bold text-rose-600/90">
                              {songState === 'playing'
                                ? '正在為壽星播放生日快樂歌⋯'
                                : songState === 'waiting_tap'
                                ? '輕觸畫面任何位置或右方掣即播'
                                : '目前已設為靜音，請先開啟右上角喇叭'}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        data-birthday-replay="true"
                        onClick={() => {
                          const noticeKey = `${todayBirthdayNotice.activeDate}_${todayBirthdayNotice.recipientName}`;
                          void soundFx
                            .playHappyBirthday(() => setSongState('idle'))
                            .then((res) => {
                              if (res === 'played') {
                                hasPlayedBirthdayRef.current = noticeKey;
                                setSongState('playing');
                              } else if (res === 'muted') {
                                setSongState('muted_hint');
                                window.setTimeout(() => {
                                  setSongState((prev) => (prev === 'muted_hint' ? 'idle' : prev));
                                }, 2500);
                              } else {
                                setSongState('waiting_tap');
                              }
                            });
                        }}
                        className={`px-3 py-1.5 text-xs font-black rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 border shrink-0 ${
                          songState === 'playing'
                            ? 'text-white bg-gradient-to-r from-rose-500 to-pink-500 border-rose-400 shadow-rose-200'
                            : songState === 'waiting_tap'
                            ? 'text-white bg-gradient-to-r from-amber-500 to-rose-500 border-amber-400 animate-pulse'
                            : songState === 'muted_hint'
                            ? 'text-slate-700 bg-white border-slate-300'
                            : 'text-rose-700 bg-white hover:bg-rose-50 border-rose-200'
                        }`}
                        title="播放生日快樂歌"
                      >
                        <Music className="w-3.5 h-3.5" />
                        <span>
                          {songState === 'playing'
                            ? '播放中 ♫'
                            : songState === 'waiting_tap'
                            ? '點一下播生日歌'
                            : songState === 'muted_hint'
                            ? '靜音中'
                            : '播放生日歌'}
                        </span>
                      </button>
                    </div>
                  </article>

                  {/* Bottom Twinkling Bulbs */}
                  <div
                    className="flex items-center justify-around px-6 pt-1 pb-0.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    {[...FAIRY_BULBS].reverse().map((bulb, i) => (
                      <span
                        key={`bot_${i}`}
                        className={`w-2 h-2 rounded-full ${bulb.color} ${bulb.cls}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {todayConfessionNotice && (
                <article className="bg-gradient-to-br from-white via-pink-50 to-fuchsia-50/90 border-2 border-rose-300 rounded-3xl p-4 sm:p-5 space-y-3 shadow-lg shadow-rose-200/60 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-500 text-white flex items-center justify-center shadow-md">
                          <HeartHandshake className="w-5 h-5" />
                        </span>
                        <div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-700 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-md">
                            <CandySticker symbol="💘" className="w-3.5 h-3.5" />
                            <span>每日限定 1 則 · 心動置頂</span>
                          </span>
                          <h3 className="text-base font-black text-slate-900 mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <CandySticker symbol="💌" className="w-5 h-5" />
                            <span>今日浪漫表白告示板</span>
                            <CandySticker symbol="✨" className="w-5 h-5" />
                          </h3>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 select-none" aria-hidden="true">
                        <CandySticker symbol="💕" className="w-5 h-5" />
                        <CandySticker symbol="🌹" className="w-5 h-5" />
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 bg-rose-50/90 border border-rose-200 rounded-2xl px-3.5 py-2.5">
                      <span>
                        致心儀對象：
                        <strong className="text-rose-600 font-black text-sm ml-1">
                          {todayConfessionNotice.recipientName}
                        </strong>
                      </span>
                      <span>
                        告白人：
                        <strong className="text-pink-700 font-black ml-1">
                          {todayConfessionNotice.senderName}
                        </strong>
                      </span>
                    </div>

                    {todayConfessionNotice.photoDataUrl ? (
                      <div className="flex flex-col sm:flex-row gap-3.5 items-center sm:items-stretch">
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            setZoomedPhoto({
                              src: todayConfessionNotice.photoDataUrl!,
                              caption: `💌 致「${todayConfessionNotice.recipientName}」的紀念相片`,
                            });
                          }}
                          data-protect-media="true"
                          className="group relative bg-white p-1.5 pb-2 rounded-2xl shadow-md ring-2 ring-rose-200 hover:ring-pink-400 transition-all shrink-0 cursor-pointer hover:rotate-1 active:scale-95"
                          title="點擊放大睇相片"
                        >
                          <img
                            src={todayConfessionNotice.photoDataUrl}
                            alt={`${todayConfessionNotice.recipientName} 紀念相片`}
                            draggable={false}
                            className="w-32 h-32 sm:w-36 sm:h-36 object-cover rounded-xl"
                          />
                          <span className="absolute -top-2 -left-2 px-2 py-0.5 rounded-lg bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] font-black shadow-sm inline-flex items-center gap-1">
                            <CandySticker symbol="💕" className="w-3.5 h-3.5" />
                            <span>紀念相片</span>
                          </span>
                          <span className="mt-1.5 flex items-center justify-center gap-1 text-[10px] font-black text-pink-600">
                            <ZoomIn className="w-3 h-3" />
                            <span>點擊放大</span>
                          </span>
                        </button>

                        <p className="flex-1 w-full bg-white border-2 border-pink-200 rounded-2xl p-3.5 text-sm sm:text-[15px] text-slate-800 font-bold leading-relaxed whitespace-pre-wrap break-words shadow-xs">
                          <CandyText text={todayConfessionNotice.message} />
                        </p>
                      </div>
                    ) : (
                      <p className="bg-white border-2 border-pink-200 rounded-2xl p-3.5 text-sm sm:text-[15px] text-slate-800 font-bold leading-relaxed whitespace-pre-wrap break-words shadow-xs">
                        <CandyText text={todayConfessionNotice.message} />
                      </p>
                    )}
                  </div>

                  {/* Interactive Confession Cheer Reaction + Keepsake Card Download Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white/85 border border-rose-200 rounded-2xl px-3.5 py-2">
                    <span className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
                      {confessionReaction.count > 0 ? (
                        <>
                          <span>已有 {confessionReaction.count} 位玩家為佢哋甜蜜集氣</span>
                          <CandySticker symbol="💕" className="w-4 h-4" />
                        </>
                      ) : (
                        <span>為今日心動主角集氣加油！</span>
                      )}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleSaveKeepsakeCard('confession')}
                        disabled={isExportingCard === 'confession'}
                        title="下載今日浪漫告白紀念圖卡作留念"
                        className="px-2.5 py-1.5 text-xs font-black rounded-xl border border-pink-300 bg-white hover:bg-pink-50 text-pink-700 transition-all flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-60"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {savedNoticeToast === 'confession'
                            ? '已儲存圖卡 ✓'
                            : isExportingCard === 'confession'
                            ? '製作中...'
                            : '儲存紀念卡'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCelebrateReaction('confession')}
                        className={`px-3 py-1.5 text-xs font-black rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                          confessionReaction.hasReacted
                            ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-400 shadow-xs'
                            : 'bg-pink-50 hover:bg-pink-100 text-pink-700 border-pink-200'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            confessionReaction.hasReacted ? 'fill-white' : 'fill-pink-200'
                          }`}
                        />
                        <span>
                          {confessionReaction.hasReacted ? '已為佢哋集氣' : '為佢哋集氣'} ({confessionReaction.count})
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tap-to-Enlarge Photo Lightbox (Allows saving personal keepsake photo) */}
      {zoomedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomedPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-3xl p-3 sm:p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2 px-1">
              <p className="text-sm font-black text-slate-900 truncate flex items-center gap-1">
                <CandyText text={zoomedPhoto.caption} />
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleSaveZoomedPhoto()}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-xs font-black flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                >
                  {zoomedPhoto.file && isMobileTouchDevice() ? (
                    <Share2 className="w-3.5 h-3.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {savedNoticeToast === 'photo'
                      ? '已儲存留念 ✓'
                      : zoomedPhoto.isKeepsakeCard
                      ? '儲存到手機相簿'
                      : '儲存相片留念'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomedPhoto(null)}
                  aria-label="關閉大圖預覽"
                  className="p-1.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-pink-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden bg-pink-50/40">
              <img
                src={zoomedPhoto.src}
                alt={zoomedPhoto.caption}
                data-allow-save="true"
                className="w-full max-h-[75vh] object-contain mx-auto"
              />
            </div>
            <p className="text-[11px] text-center text-slate-500 font-bold flex items-center justify-center gap-1">
              <CandySticker symbol="💡" className="w-4 h-4" />
              <span>
                {zoomedPhoto.isKeepsakeCard
                  ? '可直接長按上方紀念卡並選擇「加入相片 / 儲存影像」直入手機圖庫，或按右上方按鈕儲存'
                  : '可按右上角「儲存相片留念」透過系統「儲存影像」直入圖庫，或長按相片儲存到手機相簿'}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Birthday Keepsake Video Recording Progress Modal */}
      {videoProgress && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="max-w-md w-full bg-white border-2 border-pink-200 rounded-3xl p-5 shadow-2xl space-y-4 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-amber-400 text-white flex items-center justify-center shadow-lg animate-pulse">
              <Video className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-black text-slate-900 flex items-center justify-center gap-1.5">
                <CandySticker symbol="🎬" className="w-5 h-5" />
                <span>正在錄製生日紀念影片</span>
                <CandySticker symbol="🎶" className="w-5 h-5" />
              </h4>
              <p className="text-xs font-bold text-slate-600 leading-relaxed">
                正同步收錄《生日快樂歌》與彩色碎花飄落情景，影片長度與生日歌完全同步（約 {videoProgress.duration.toFixed(1)} 秒）
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="w-full h-3 rounded-full bg-pink-100 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 transition-all duration-150"
                  style={{ width: `${Math.max(4, videoProgress.percent)}%` }}
                />
              </div>
              <p className="text-xs font-mono font-black text-rose-600">
                {videoProgress.elapsed.toFixed(1)}s / {videoProgress.duration.toFixed(1)}s（{videoProgress.percent}%）
              </p>
            </div>

            <button
              type="button"
              onClick={() => videoAbortRef.current?.abort()}
              className="px-4 py-2 text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors"
            >
              取消錄製
            </button>
          </div>
        </div>
      )}

      {/* Birthday Keepsake Video Preview & Save Modal */}
      {videoPreview && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setVideoPreview(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-3xl p-3.5 sm:p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
              <div className="min-w-0">
                <p className="text-sm font-black text-slate-900 truncate flex items-center gap-1.5">
                  <CandySticker symbol="🎂" className="w-4 h-4" />
                  <span>{videoPreview.shareTitle}</span>
                </p>
                <p className="text-[11px] font-bold text-rose-600">
                  片長 {videoPreview.durationSec.toFixed(1)} 秒 · 含《生日快樂歌》與飄落碎花
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {videoPreview.file && isMobileTouchDevice() && (
                  <button
                    type="button"
                    onClick={() => void handleSaveVideoPreview()}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-xs font-black flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{savedNoticeToast === 'video' ? '已儲存影片 ✓' : '儲存到手機相簿'}</span>
                  </button>
                )}
                <a
                  href={videoPreview.url}
                  download={videoPreview.filename}
                  onClick={() => markSavedToast('video')}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-white text-xs font-black flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{savedNoticeToast === 'video' ? '已下載 ✓' : '下載影片'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setVideoPreview(null)}
                  aria-label="關閉影片預覽"
                  className="p-1.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-pink-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-pink-50/40">
              <video
                src={videoPreview.url}
                controls
                playsInline
                autoPlay
                loop
                className="w-full max-h-[65vh] mx-auto rounded-2xl bg-pink-50/30"
              />
            </div>

            <p className="text-[11px] text-center text-slate-500 font-bold flex items-center justify-center gap-1">
              <CandySticker symbol="💡" className="w-4 h-4" />
              <span>
                {isMobileTouchDevice()
                  ? '可按右上方「儲存到手機相簿」透過系統選擇「儲存影片」直入圖庫，或按「下載影片」儲存檔案'
                  : '影片已包含生日快樂歌同碎花動畫，可按右上角「下載影片」隨時重播留念'}
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
