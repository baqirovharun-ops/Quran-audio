import { useMemo, useState } from 'react';
import {
  HardDrive,
  Info,
  Pause,
  Play,
  RotateCw,
  Search,
  Shuffle,
  X,
} from 'lucide-react';
import { CoverArtwork } from './components/CoverArtwork';
import { FullScreenPlayer } from './components/FullScreenPlayer';
import { MiniPlayer } from './components/MiniPlayer';
import { OfflineBanner } from './components/OfflineBanner';
import { OfflineSheet } from './components/OfflineSheet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SurahRow } from './components/SurahRow';
import {
  ALLOWED_SURAHS,
  COLLECTION_TITLE,
  RECITER_NAME,
  RECITER_NAME_AZ,
  TOTAL_AYAHS,
} from './data/surahs';
import { useOfflineCache } from './hooks/useOfflineCache';
import { useQuranPlayer } from './hooks/useQuranPlayer';
import type { SortFilter } from './types/player';
import { normalizeSearchText } from './utils/format';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortFilter, setSortFilter] = useState<SortFilter>('order');
  const [isFullScreenOpen, setIsFullScreenOpen] = useState(false);
  const [isOfflineSheetOpen, setIsOfflineSheetOpen] = useState(false);

  const offlineCache = useOfflineCache();
  const player = useQuranPlayer({
    resolveCachedBlobUrl: offlineCache.resolveCachedBlobUrl,
  });

  const handleToggleSurahCache = (surahNumber: number) => {
    if (offlineCache.cachedNumbers.has(surahNumber)) {
      void offlineCache.removeSurah(surahNumber);
    } else {
      void offlineCache.downloadSurah(surahNumber);
    }
  };

  const filteredSurahs = useMemo(() => {
    const normalized = normalizeSearchText(searchQuery);
    const list = ALLOWED_SURAHS.filter((surah) => {
      if (sortFilter === 'cached' && !offlineCache.cachedNumbers.has(surah.number)) {
        return false;
      }
      if (!normalized) return true;
      return (
        String(surah.number).includes(normalized) ||
        normalizeSearchText(surah.nameAz).includes(normalized) ||
        normalizeSearchText(surah.meaningAz).includes(normalized) ||
        surah.nameAr.includes(searchQuery.trim())
      );
    });

    if (sortFilter === 'shortest') {
      return [...list].sort((a, b) => a.ayahCount - b.ayahCount || a.number - b.number);
    }
    return list;
  }, [offlineCache.cachedNumbers, searchQuery, sortFilter]);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F5F5F0] flex flex-col">
      {/* Compact sticky top bar (52px on mobile) */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#09090B]/90 backdrop-blur-xl pt-safe">
        <div className="mx-auto flex h-[52px] md:h-[64px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#F5F5F0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5C158] rounded"
          >
            Tilavət
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsOfflineSheetOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/10 bg-[#141417] px-3.5 py-1.5 text-xs font-medium text-[#D8D6CE] transition hover:border-white/25 hover:text-[#F5F5F0] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              aria-label={`Oflayn yaddaş: ${offlineCache.cachedCount} / ${ALLOWED_SURAHS.length} surə`}
            >
              <HardDrive className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
              <span className="tabular-nums">
                {offlineCache.cachedCount}/{ALLOWED_SURAHS.length}
              </span>
              <span className="hidden sm:inline">Oflayn</span>
            </button>

            <PWAInstallButton />
          </div>
        </div>
        <OfflineBanner />
      </header>

      {/* Main responsive workspace */}
      <main id="top" className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 pb-32 md:pb-36">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
          {/* Left column: Collection cover hero (sticky on desktop) */}
          <aside className="lg:sticky lg:top-[88px] flex flex-col">
            <div className="flex flex-row lg:flex-col items-center lg:items-start gap-5 lg:gap-6">
              <div className="w-[104px] h-[104px] sm:w-[136px] sm:h-[136px] lg:w-full lg:h-auto lg:aspect-square shrink-0 overflow-hidden rounded-2xl bg-[#18181C] shadow-2xl shadow-black/50">
                <CoverArtwork
                  className="h-full w-full"
                  alt={`${COLLECTION_TITLE} — ${RECITER_NAME}`}
                  priority
                />
              </div>

              <div className="min-w-0 flex-1 lg:w-full">
                <p className="text-xs font-medium text-[#E5C158] tracking-wide">
                  Qurani-Kərim
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight leading-tight text-[#F5F5F0] [text-wrap:balance]">
                  {COLLECTION_TITLE}
                </h1>
                <p className="mt-1.5 text-sm text-[#9A9890]">
                  {RECITER_NAME_AZ}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9A9890] tabular-nums">
                  <span>{ALLOWED_SURAHS.length} surə</span>
                  <span aria-hidden="true">·</span>
                  <span>{TOTAL_AYAHS} ayə</span>
                  <span aria-hidden="true">·</span>
                  <span>Tam tilavət</span>
                </p>
              </div>
            </div>

            {/* Primary playback actions */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={
                  player.isPlaying
                    ? player.togglePlayPause
                    : () => player.playCollectionFromStart(false)
                }
                className="flex-1 lg:flex-none inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#F5F5F0] px-7 py-2.5 text-sm font-semibold text-[#09090B] transition hover:bg-[#E5C158] active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              >
                {player.isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>Dayandır</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                    <span>Dinlə</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => player.playCollectionFromStart(true)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-[#F5F5F0] transition hover:border-white/30 hover:bg-white/[0.08] active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158]"
              >
                <Shuffle className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                <span>Qarışıq</span>
              </button>
            </div>

            {/* Desktop mobile-browser playback note */}
            <div className="hidden lg:flex mt-8 items-start gap-2.5 border-t border-white/[0.07] pt-5 text-xs leading-relaxed text-[#9A9890]">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#9A9890]" aria-hidden="true" />
              <p>
                Dəstəklənən mobil brauzerlərdə ekran kilidləndikdə və ya başqa vərəqə keçdikdə
                tilavət davam edir. Brauzer tamamilə bağlanarsa, veb audio dayana bilər (tam fon
                rejimi üçün Android/Capacitor paketi tövsiyə olunur).
              </p>
            </div>
          </aside>

          {/* Right column: Search, filter & exact 18-Surah list */}
          <section aria-label="18 surəlik siyahı" className="min-w-0">
            {player.errorMessage && (
              <div
                role="alert"
                className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                <span className="min-w-0">{player.errorMessage}</span>
                <button
                  type="button"
                  onClick={player.retryCurrentSurah}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-[#F5F5F0] transition hover:bg-white/20 cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Yenidən</span>
                </button>
              </div>
            )}

            {/* Search & interactive filter bar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9890]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="18 surə içində axtar (ad, ərəbcə və ya nömrə)..."
                  aria-label="Surə axtar"
                  className="w-full min-h-[44px] rounded-xl border border-white/[0.08] bg-[#141417] pl-10 pr-10 text-sm text-[#F5F5F0] placeholder:text-[#787670] transition focus:border-[#E5C158]/60 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9A9890] hover:bg-white/10 hover:text-[#F5F5F0] cursor-pointer"
                    aria-label="Axtarışı təmizlə"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div
                className="inline-flex items-center gap-1 rounded-xl bg-[#141417] p-1 border border-white/[0.06] self-start sm:self-auto"
                role="tablist"
                aria-label="Sıralama və filtr"
              >
                {(
                  [
                    { id: 'order', label: 'Sıra ilə' },
                    { id: 'shortest', label: 'Qısa' },
                    { id: 'cached', label: 'Oflayn' },
                  ] as const
                ).map((tab) => {
                  const active = sortFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSortFilter(tab.id)}
                      className={`min-h-[34px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#232329] text-[#F5F5F0]'
                          : 'text-[#9A9890] hover:text-[#F5F5F0]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subtle column header on desktop */}
            <div className="hidden sm:flex items-center gap-4 border-b border-white/[0.07] px-3.5 pb-2.5 text-xs font-medium text-[#787670]">
              <span className="w-8 text-center shrink-0">#</span>
              <span className="flex-1">Surə</span>
              <span className="text-right shrink-0">Ərəbcə</span>
              <span className="w-11 text-center shrink-0">Oflayn</span>
            </div>

            {/* Surah list */}
            {filteredSurahs.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-sm font-medium text-[#D8D6CE]">
                  {sortFilter === 'cached' && offlineCache.cachedCount === 0
                    ? 'Hələ oflayn yaddaşda surə yoxdur.'
                    : 'Axtarışa uyğun surə tapılmadı.'}
                </p>
                <p className="mt-1.5 text-xs text-[#9A9890]">
                  {sortFilter === 'cached' && offlineCache.cachedCount === 0
                    ? 'Surələri internet olmadan dinləmək üçün yükləmə düyməsinə toxunun.'
                    : 'Siyahı yalnız seçilmiş 18 surədən ibarətdir.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (sortFilter === 'cached' && offlineCache.cachedCount === 0) {
                      setIsOfflineSheetOpen(true);
                    } else {
                      setSearchQuery('');
                      setSortFilter('order');
                    }
                  }}
                  className="mt-5 inline-flex min-h-[40px] items-center rounded-full border border-white/15 px-5 text-xs font-medium text-[#F5F5F0] hover:bg-white/[0.06] cursor-pointer"
                >
                  {sortFilter === 'cached' && offlineCache.cachedCount === 0
                    ? 'Oflayn yükləməni aç'
                    : 'Hamısını göstər'}
                </button>
              </div>
            ) : (
              <div className="mt-1.5 divide-y divide-white/[0.04]">
                {filteredSurahs.map((surah) => (
                  <SurahRow
                    key={surah.number}
                    surah={surah}
                    isCurrent={player.currentSurahNumber === surah.number}
                    isPlaying={player.isPlaying}
                    isCached={offlineCache.cachedNumbers.has(surah.number)}
                    downloadState={offlineCache.downloadStates[surah.number] ?? 'idle'}
                    onSelect={(num) => {
                      if (num === player.currentSurahNumber) {
                        player.togglePlayPause();
                      } else {
                        player.selectSurah(num, true);
                      }
                    }}
                    onToggleCache={handleToggleSurahCache}
                  />
                ))}
              </div>
            )}

            {/* Mobile browser background playback note */}
            <div className="mt-8 flex lg:hidden items-start gap-2.5 border-t border-white/[0.07] pt-5 text-xs leading-relaxed text-[#9A9890]">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#9A9890]" aria-hidden="true" />
              <p>
                Dəstəklənən mobil brauzerlərdə ekran kilidləndikdə və ya başqa vərəqə keçdikdə
                tilavət davam edir. Brauzer tamamilə bağlanarsa, veb audio dayana bilər (tam fon
                rejimi üçün Android/Capacitor paketi tövsiyə olunur).
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Sticky bottom mini-player (mobile + desktop bar) */}
      <MiniPlayer
        currentSurah={player.currentSurah}
        isPlaying={player.isPlaying}
        isLoading={player.isLoading}
        isOfflineSource={player.isOfflineSource}
        currentTime={player.currentTime}
        duration={player.duration}
        repeatMode={player.repeatMode}
        shuffle={player.shuffle}
        volume={player.volume}
        onTogglePlayPause={player.togglePlayPause}
        onNext={player.playNext}
        onPrevious={player.playPrevious}
        onSeek={player.seekTo}
        onCycleRepeat={player.cycleRepeatMode}
        onToggleShuffle={player.toggleShuffle}
        onVolumeChange={player.setVolume}
        onExpand={() => setIsFullScreenOpen(true)}
      />

      {/* Expandable full-screen player */}
      <FullScreenPlayer
        isOpen={isFullScreenOpen}
        onClose={() => setIsFullScreenOpen(false)}
        currentSurah={player.currentSurah}
        isPlaying={player.isPlaying}
        isLoading={player.isLoading}
        isOfflineSource={player.isOfflineSource}
        currentTime={player.currentTime}
        duration={player.duration}
        repeatMode={player.repeatMode}
        shuffle={player.shuffle}
        volume={player.volume}
        errorMessage={player.errorMessage}
        cachedNumbers={offlineCache.cachedNumbers}
        downloadStates={offlineCache.downloadStates}
        onSelectSurah={(num) => player.selectSurah(num, true)}
        onTogglePlayPause={player.togglePlayPause}
        onNext={player.playNext}
        onPrevious={player.playPrevious}
        onSeek={player.seekTo}
        onCycleRepeat={player.cycleRepeatMode}
        onToggleShuffle={player.toggleShuffle}
        onVolumeChange={player.setVolume}
        onToggleCache={handleToggleSurahCache}
        onRetry={player.retryCurrentSurah}
      />

      {/* Offline caching manager sheet */}
      <OfflineSheet
        isOpen={isOfflineSheetOpen}
        onClose={() => setIsOfflineSheetOpen(false)}
        isSupported={offlineCache.isSupported}
        cachedNumbers={offlineCache.cachedNumbers}
        cachedCount={offlineCache.cachedCount}
        downloadStates={offlineCache.downloadStates}
        isDownloadingAll={offlineCache.isDownloadingAll}
        batchProgress={offlineCache.batchProgress}
        onDownloadAll={() => void offlineCache.downloadAllSurahs()}
        onCancelBatch={offlineCache.cancelBatchDownload}
        onClearAll={() => void offlineCache.clearAllCache()}
        onToggleSurahCache={handleToggleSurahCache}
      />
    </div>
  );
}
