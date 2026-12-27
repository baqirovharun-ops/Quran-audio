import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  ListMusic,
  Loader2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  RotateCw,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ALLOWED_SURAHS,
  BACKDROP_ART_URL,
  COLLECTION_TITLE,
  RECITER_NAME,
} from '../data/surahs';
import type { RepeatMode, Surah, SurahDownloadState } from '../types/player';
import { formatTime } from '../utils/format';
import { CoverArtwork } from './CoverArtwork';
import { EqualizerBars } from './EqualizerBars';

interface FullScreenPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  currentSurah: Surah;
  isPlaying: boolean;
  isLoading: boolean;
  isOfflineSource: boolean;
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  volume: number;
  errorMessage: string | null;
  cachedNumbers: Set<number>;
  downloadStates: Record<number, SurahDownloadState>;
  onSelectSurah: (surahNumber: number) => void;
  onTogglePlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (seconds: number) => void;
  onCycleRepeat: () => void;
  onToggleShuffle: () => void;
  onVolumeChange: (value: number) => void;
  onToggleCache: (surahNumber: number) => void;
  onRetry: () => void;
}

export function FullScreenPlayer({
  isOpen,
  onClose,
  currentSurah,
  isPlaying,
  isLoading,
  isOfflineSource,
  currentTime,
  duration,
  repeatMode,
  shuffle,
  volume,
  errorMessage,
  cachedNumbers,
  downloadStates,
  onSelectSurah,
  onTogglePlayPause,
  onNext,
  onPrevious,
  onSeek,
  onCycleRepeat,
  onToggleShuffle,
  onVolumeChange,
  onToggleCache,
  onRetry,
}: FullScreenPlayerProps) {
  const [showQueue, setShowQueue] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const isCached = cachedNumbers.has(currentSurah.number);
  const currentDownloadState = downloadStates[currentSurah.number] ?? 'idle';
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const repeatLabel =
    repeatMode === 'off'
      ? 'Təkrar: bağlı'
      : repeatMode === 'all'
        ? 'Təkrar: hamısı'
        : 'Təkrar: 1 surə';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col bg-[#09090B] text-[#F5F5F0] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isOpen
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-full opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-label="Tam ekran Quran audio pleyeri"
    >
      {/* Atmospheric architectural backdrop */}
      {!backdropFailed && (
        <img
          src={BACKDROP_ART_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 blur-md scale-105"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090B]/75 via-[#09090B]/88 to-[#09090B]"
      />

      {/* Content shell */}
      <div className="relative z-10 flex h-full w-full max-w-2xl mx-auto flex-col px-5 sm:px-8 pt-safe pb-safe">
        {/* Top bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#D8D6CE] transition hover:bg-white/10 hover:text-[#F5F5F0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
            aria-label="Pleyeri kiçilt"
          >
            <ChevronDown className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="min-w-0 text-center">
            <p className="text-[11px] font-medium text-[#9A9890] tracking-wide">
              {showQueue ? 'Oxutma növbəsi · 18 surə' : COLLECTION_TITLE}
            </p>
            <p className="truncate text-xs font-semibold text-[#F5F5F0] mt-0.5">
              {RECITER_NAME}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowQueue((prev) => !prev)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] ${
              showQueue
                ? 'bg-[#E5C158]/15 text-[#E5C158]'
                : 'text-[#D8D6CE] hover:bg-white/10 hover:text-[#F5F5F0]'
            }`}
            aria-label={showQueue ? 'Örtük görünüşünə qayıt' : '18 surəlik növbəni göstər'}
            aria-pressed={showQueue}
          >
            <ListMusic className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {/* Main body: either Artwork view OR 18-Surah Queue */}
        {showQueue ? (
          <div className="flex-1 min-h-0 overflow-y-auto py-3 -mx-2 px-2">
            <div className="divide-y divide-white/[0.06]">
              {ALLOWED_SURAHS.map((surah) => {
                const active = surah.number === currentSurah.number;
                return (
                  <button
                    key={surah.number}
                    type="button"
                    onClick={() => {
                      onSelectSurah(surah.number);
                      setShowQueue(false);
                    }}
                    className={`flex w-full min-h-[58px] items-center gap-3.5 px-3 py-2 text-left transition rounded-lg cursor-pointer ${
                      active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                      {active && isPlaying ? (
                        <EqualizerBars />
                      ) : (
                        <span
                          className={`tabular-nums text-xs font-medium ${
                            active ? 'text-[#E5C158]' : 'text-[#9A9890]'
                          }`}
                        >
                          {String(surah.number).padStart(2, '0')}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-semibold ${
                          active ? 'text-[#E5C158]' : 'text-[#F5F5F0]'
                        }`}
                      >
                        {surah.nameAz}
                      </p>
                      <p className="text-xs text-[#9A9890] tabular-nums">
                        {surah.ayahCount} ayə · {surah.revelationType}
                      </p>
                    </div>
                    <span
                      dir="rtl"
                      lang="ar"
                      className={`font-arabic text-xl shrink-0 ${
                        active ? 'text-[#E5C158]' : 'text-[#D8D6CE]'
                      }`}
                    >
                      {surah.nameAr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 min-h-0 flex-col justify-center py-4">
            {/* Artwork */}
            <div className="mx-auto aspect-square w-full max-w-[290px] sm:max-w-[330px] overflow-hidden rounded-2xl shadow-2xl shadow-black/60 bg-[#18181C]">
              <CoverArtwork
                className="h-full w-full"
                alt={`${currentSurah.nameAz} — ${RECITER_NAME}`}
                priority
              />
            </div>

            {/* Surah metadata & offline toggle */}
            <div className="mt-8 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-3xl sm:text-4xl leading-tight text-[#E5C158] text-left"
                >
                  {currentSurah.nameAr}
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#F5F5F0] truncate">
                  {currentSurah.nameAz}
                </h2>
                <p className="mt-1 text-sm text-[#9A9890] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="tabular-nums">Surə {currentSurah.number}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{currentSurah.ayahCount} ayə</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentSurah.revelationType}</span>
                  {isOfflineSource && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#E5C158]">Oflayn</span>
                    </>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleCache(currentSurah.number)}
                disabled={currentDownloadState === 'downloading'}
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] ${
                  isCached
                    ? 'border-[#E5C158]/40 bg-[#E5C158]/10 text-[#E5C158]'
                    : 'border-white/15 bg-white/[0.04] text-[#D8D6CE] hover:border-white/30 hover:text-[#F5F5F0]'
                }`}
                aria-label={isCached ? 'Oflayn yaddaşdan sil' : 'Bu surəni oflayn yüklə'}
                title={isCached ? 'Oflayn yaddaşdadır' : 'Oflayn yüklə'}
              >
                {currentDownloadState === 'downloading' ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : isCached ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : currentDownloadState === 'error' ? (
                  <RotateCw className="h-4 w-4 text-red-400" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Bottom controls section */}
        <div className="shrink-0 pt-3 pb-5">
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
            >
              <span className="min-w-0">{errorMessage}</span>
              <button
                type="button"
                onClick={onRetry}
                className="shrink-0 font-semibold text-[#F5F5F0] underline underline-offset-2 cursor-pointer"
              >
                Yenidən
              </button>
            </div>
          )}

          {/* Seek scrubber */}
          <div className="space-y-1.5">
            <div className="relative flex items-center h-6">
              <div className="pointer-events-none absolute left-0 right-0 h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E5C158]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.5}
                value={duration > 0 ? Math.min(currentTime, duration) : 0}
                onChange={(e) => onSeek(Number(e.target.value))}
                disabled={duration <= 0}
                aria-label="Oxutma mövqeyi"
                className="player-slider relative z-10 w-full h-6 disabled:opacity-50"
              />
            </div>
            <div className="flex items-center justify-between text-xs tabular-nums text-[#9A9890]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Primary transport row */}
          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              onClick={onToggleShuffle}
              className={`inline-flex h-12 w-12 items-center justify-center rounded-full transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] ${
                shuffle
                  ? 'text-[#E5C158] bg-[#E5C158]/10'
                  : 'text-[#9A9890] hover:text-[#F5F5F0]'
              }`}
              aria-label={shuffle ? 'Qarışıq rejimi söndür' : 'Qarışıq rejimi yandır'}
              aria-pressed={shuffle}
            >
              <Shuffle className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onPrevious}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full text-[#F5F5F0] transition hover:bg-white/10 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              aria-label="Əvvəlki surə"
            >
              <SkipBack className="h-7 w-7 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              className="inline-flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#F5F5F0] text-[#09090B] shadow-xl shadow-black/40 transition hover:bg-[#E5C158] active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5C158]"
              aria-label={isPlaying ? 'Dayandır' : 'Oxut'}
            >
              {isLoading ? (
                <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause className="h-7 w-7 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-7 w-7 fill-current ml-1" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full text-[#F5F5F0] transition hover:bg-white/10 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              aria-label="Növbəti surə"
            >
              <SkipForward className="h-7 w-7 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onCycleRepeat}
              className={`inline-flex h-12 w-12 items-center justify-center rounded-full transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] ${
                repeatMode !== 'off'
                  ? 'text-[#E5C158] bg-[#E5C158]/10'
                  : 'text-[#9A9890] hover:text-[#F5F5F0]'
              }`}
              aria-label={repeatLabel}
              title={repeatLabel}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Repeat className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Repeat status hint & desktop volume */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="text-[11px] text-[#9A9890]">{repeatLabel}</p>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => onVolumeChange(volume > 0 ? 0 : 1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9A9890] hover:text-[#F5F5F0] cursor-pointer"
                aria-label={volume === 0 ? 'Səsi aç' : 'Səsi kəs'}
              >
                {volume === 0 ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <div className="relative flex w-28 items-center h-4">
                <div className="pointer-events-none absolute left-0 right-0 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F5F5F0]"
                    style={{ width: `${volume * 100}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={volume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  aria-label="Səs səviyyəsi"
                  className="player-slider relative z-10 w-full h-4"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
