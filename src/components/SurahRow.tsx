import { Check, Download, Loader2, Pause, Play, RotateCw } from 'lucide-react';
import type { Surah, SurahDownloadState } from '../types/player';
import { EqualizerBars } from './EqualizerBars';

interface SurahRowProps {
  surah: Surah;
  isCurrent: boolean;
  isPlaying: boolean;
  isCached: boolean;
  downloadState: SurahDownloadState;
  onSelect: (surahNumber: number) => void;
  onToggleCache: (surahNumber: number) => void;
}

export function SurahRow({
  surah,
  isCurrent,
  isPlaying,
  isCached,
  downloadState,
  onSelect,
  onToggleCache,
}: SurahRowProps) {
  const isDownloading = downloadState === 'downloading';
  const isError = downloadState === 'error';

  return (
    <div
      className={`group flex items-center gap-2 sm:gap-4 rounded-xl px-2 sm:px-3.5 min-h-[64px] transition-colors duration-150 ${
        isCurrent
          ? 'bg-white/[0.06] text-[#F5F5F0]'
          : 'hover:bg-white/[0.04] text-[#F5F5F0]'
      }`}
    >
      {/* Main clickable row region */}
      <button
        type="button"
        onClick={() => onSelect(surah.number)}
        className="flex flex-1 min-w-0 items-center gap-3 sm:gap-4 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] rounded-lg cursor-pointer"
        aria-label={`${surah.number}. ${surah.nameAz} surəsi, ${surah.ayahCount} ayə${isCurrent && isPlaying ? ' — dayandır' : ' — oxut'}`}
      >
        {/* Track number / play indicator */}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
          {isCurrent && isPlaying ? (
            <>
              <EqualizerBars className="group-hover:hidden" />
              <Pause className="hidden h-4 w-4 fill-current text-[#E5C158] group-hover:block" aria-hidden="true" />
            </>
          ) : isCurrent ? (
            <Play className="h-4 w-4 fill-current text-[#E5C158] ml-0.5" aria-hidden="true" />
          ) : (
            <>
              <span className="tabular-nums text-[13px] font-medium text-[#9A9890] group-hover:hidden">
                {String(surah.number).padStart(2, '0')}
              </span>
              <Play className="hidden h-4 w-4 fill-current text-[#F5F5F0] ml-0.5 group-hover:block" aria-hidden="true" />
            </>
          )}
        </span>

        {/* Azerbaijani name & unboxed metadata */}
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-[15px] font-semibold leading-snug tracking-[0.005em] ${
              isCurrent ? 'text-[#E5C158]' : 'text-[#F5F5F0]'
            }`}
          >
            {surah.nameAz}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#9A9890]">
            <span>{surah.meaningAz}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{surah.ayahCount} ayə</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">{surah.revelationType}</span>
          </p>
        </div>

        {/* Arabic calligraphy title (RTL) */}
        <span
          dir="rtl"
          lang="ar"
          className={`font-arabic shrink-0 text-right text-xl sm:text-[22px] leading-none transition-colors ${
            isCurrent ? 'text-[#E5C158]' : 'text-[#D8D6CE] group-hover:text-[#F5F5F0]'
          }`}
        >
          {surah.nameAr}
        </span>
      </button>

      {/* Offline cache control button (separate accessible touch target) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleCache(surah.number);
        }}
        disabled={isDownloading}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] cursor-pointer disabled:cursor-wait ${
          isCached
            ? 'text-[#E5C158] hover:bg-[#E5C158]/10'
            : isError
              ? 'text-red-400 hover:bg-red-500/10'
              : 'text-[#6F6E68] hover:bg-white/[0.06] hover:text-[#F5F5F0]'
        }`}
        title={
          isDownloading
            ? 'Yüklənir...'
            : isCached
              ? 'Oflayn yaddaşdan sil'
              : isError
                ? 'Yenidən yüklə'
                : 'Oflayn dinləmək üçün yüklə'
        }
        aria-label={
          isDownloading
            ? `${surah.nameAz} yüklənir`
            : isCached
              ? `${surah.nameAz} oflayn yaddaşdadır — silmək üçün toxunun`
              : `${surah.nameAz} surəsini oflayn yüklə`
        }
      >
        {isDownloading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : isCached ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : isError ? (
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
