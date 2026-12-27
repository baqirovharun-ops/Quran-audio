import {
  Loader2,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RECITER_NAME } from '../data/surahs';
import type { RepeatMode, Surah } from '../types/player';
import { formatTime } from '../utils/format';
import { CoverArtwork } from './CoverArtwork';

interface MiniPlayerProps {
  currentSurah: Surah;
  isPlaying: boolean;
  isLoading: boolean;
  isOfflineSource: boolean;
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  volume: number;
  onTogglePlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (seconds: number) => void;
  onCycleRepeat: () => void;
  onToggleShuffle: () => void;
  onVolumeChange: (value: number) => void;
  onExpand: () => void;
}

export function MiniPlayer({
  currentSurah,
  isPlaying,
  isLoading,
  isOfflineSource,
  currentTime,
  duration,
  repeatMode,
  shuffle,
  volume,
  onTogglePlayPause,
  onNext,
  onPrevious,
  onSeek,
  onCycleRepeat,
  onToggleShuffle,
  onVolumeChange,
  onExpand,
}: MiniPlayerProps) {
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[#111114]/95 backdrop-blur-xl pb-safe"
      role="region"
      aria-label="Audio pleyer paneli"
    >
      {/* Mobile hairline progress indicator along top edge */}
      <div className="relative h-[2px] w-full bg-white/[0.08] md:hidden">
        <div
          className="h-full bg-[#E5C158] transition-[width] duration-150"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Mobile compact layout (66px body + 2px bar = 68px total) */}
      <div className="flex h-[66px] items-center gap-2 px-3 md:hidden">
        <button
          type="button"
          onClick={onExpand}
          className="flex flex-1 min-w-0 items-center gap-3 text-left rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] cursor-pointer"
          aria-label="Tam ekran pleyeri aç"
        >
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#18181C]">
            <CoverArtwork className="h-full w-full" alt={currentSurah.nameAz} priority />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-[14px] font-semibold text-[#F5F5F0]">
                {currentSurah.nameAz}
              </p>
              <span
                dir="rtl"
                lang="ar"
                className="font-arabic shrink-0 text-sm text-[#E5C158]"
              >
                {currentSurah.nameAr}
              </span>
            </div>
            <p className="truncate text-xs text-[#9A9890]">
              {RECITER_NAME}
              {isOfflineSource ? ' · Oflayn' : ''}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onTogglePlayPause}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5F5F0] text-[#09090B] transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] cursor-pointer"
          aria-label={isPlaying ? 'Dayandır' : 'Oxut'}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : isPlaying ? (
            <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5 fill-current ml-0.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#D8D6CE] transition hover:bg-white/[0.06] hover:text-[#F5F5F0] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] cursor-pointer"
          aria-label="Növbəti surə"
        >
          <SkipForward className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Desktop Spotify / Apple Music full-width bar */}
      <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-6 px-6 h-[84px] max-w-[1600px] mx-auto">
        {/* Left: Current track */}
        <button
          type="button"
          onClick={onExpand}
          className="group flex items-center gap-3.5 min-w-0 text-left rounded-xl py-1 pr-2 transition hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] cursor-pointer justify-self-start max-w-full"
          aria-label="Tam ekran pleyeri aç"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#18181C]">
            <CoverArtwork className="h-full w-full" alt={currentSurah.nameAz} priority />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5">
              <p className="truncate text-sm font-semibold text-[#F5F5F0] group-hover:text-[#E5C158] transition-colors">
                {currentSurah.nameAz}
              </p>
              <span dir="rtl" lang="ar" className="font-arabic shrink-0 text-base text-[#D8D6CE]">
                {currentSurah.nameAr}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-[#9A9890]">
              {RECITER_NAME} · <span className="tabular-nums">{currentSurah.ayahCount} ayə</span>
              {isOfflineSource ? ' · Oflayn' : ''}
            </p>
          </div>
        </button>

        {/* Center: Transport & seek scrubber */}
        <div className="flex flex-col items-center gap-1.5 w-full max-w-xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleShuffle}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] ${
                shuffle ? 'text-[#E5C158] bg-[#E5C158]/10' : 'text-[#9A9890] hover:text-[#F5F5F0]'
              }`}
              aria-label={shuffle ? 'Qarışıq rejimi söndür' : 'Qarışıq rejimi yandır'}
              aria-pressed={shuffle}
              title="Qarışıq"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onPrevious}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#D8D6CE] transition hover:text-[#F5F5F0] active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              aria-label="Əvvəlki surə"
            >
              <SkipBack className="h-[18px] w-[18px] fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F0] text-[#09090B] transition hover:bg-[#E5C158] active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              aria-label={isPlaying ? 'Dayandır' : 'Oxut'}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#D8D6CE] transition hover:text-[#F5F5F0] active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              aria-label="Növbəti surə"
            >
              <SkipForward className="h-[18px] w-[18px] fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onCycleRepeat}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] ${
                repeatMode !== 'off' ? 'text-[#E5C158] bg-[#E5C158]/10' : 'text-[#9A9890] hover:text-[#F5F5F0]'
              }`}
              aria-label={
                repeatMode === 'off'
                  ? 'Təkrar: bağlı'
                  : repeatMode === 'all'
                    ? 'Təkrar: bütün siyahı'
                    : 'Təkrar: bu surə'
              }
              title={
                repeatMode === 'off'
                  ? 'Təkrar bağlıdır'
                  : repeatMode === 'all'
                    ? 'Bütün 18 surəni təkrarla'
                    : 'Bu surəni təkrarla'
              }
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Repeat className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Interactive timeline scrubber */}
          <div className="flex w-full items-center gap-2.5">
            <span className="tabular-nums text-[11px] text-[#9A9890] w-9 text-right shrink-0">
              {formatTime(currentTime)}
            </span>
            <div className="relative flex-1 flex items-center h-4">
              <div className="pointer-events-none absolute left-0 right-0 h-1 rounded-full bg-white/15 overflow-hidden">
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
                aria-label="Səs mövqeyi"
                className="player-slider relative z-10 w-full h-4 disabled:opacity-50"
              />
            </div>
            <span className="tabular-nums text-[11px] text-[#9A9890] w-9 shrink-0">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Right: Volume & expand */}
        <div className="flex items-center gap-3 justify-self-end">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onVolumeChange(volume > 0 ? 0 : 1)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#9A9890] transition hover:text-[#F5F5F0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              aria-label={volume === 0 ? 'Səsi aç' : 'Səsi kəs'}
            >
              {volume === 0 ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <div className="relative flex w-24 items-center h-4">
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

          <button
            type="button"
            onClick={onExpand}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#9A9890] transition hover:bg-white/[0.06] hover:text-[#F5F5F0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
            aria-label="Tam ekran pleyer"
            title="Tam ekran pleyer"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
