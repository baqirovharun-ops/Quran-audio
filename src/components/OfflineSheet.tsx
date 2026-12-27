import { useEffect } from 'react';
import { Check, Download, HardDrive, Loader2, Trash2, X } from 'lucide-react';
import { ALLOWED_SURAHS } from '../data/surahs';
import type { SurahDownloadState } from '../types/player';

interface OfflineSheetProps {
  isOpen: boolean;
  onClose: () => void;
  isSupported: boolean;
  cachedNumbers: Set<number>;
  cachedCount: number;
  downloadStates: Record<number, SurahDownloadState>;
  isDownloadingAll: boolean;
  batchProgress: { done: number; total: number };
  onDownloadAll: () => void;
  onCancelBatch: () => void;
  onClearAll: () => void;
  onToggleSurahCache: (surahNumber: number) => void;
}

export function OfflineSheet({
  isOpen,
  onClose,
  isSupported,
  cachedNumbers,
  cachedCount,
  downloadStates,
  isDownloadingAll,
  batchProgress,
  onDownloadAll,
  onCancelBatch,
  onClearAll,
  onToggleSurahCache,
}: OfflineSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const total = ALLOWED_SURAHS.length;
  const pct = Math.round(((isDownloadingAll ? batchProgress.done : cachedCount) / total) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-sheet-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-2xl border border-white/10 bg-[#111114] text-[#F5F5F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-white/15 sm:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-3 min-w-0">
            <HardDrive className="h-5 w-5 text-[#E5C158] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="offline-sheet-title" className="text-base font-semibold truncate">
                Oflayn yaddaş
              </h2>
              <p className="text-xs text-[#9A9890] tabular-nums">
                {cachedCount} / {total} surə cihazda saxlanılıb
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#9A9890] hover:bg-white/10 hover:text-[#F5F5F0] cursor-pointer"
            aria-label="Bağla"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-4">
          {!isSupported ? (
            <p className="text-sm text-[#9A9890]">
              Bu brauzer oflayn audio yaddaşını (Cache Storage) dəstəkləmir.
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#9A9890] tabular-nums">
                  <span>{isDownloadingAll ? 'Yüklənir...' : 'Saxlanma vəziyyəti'}</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#E5C158] transition-[width] duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {isDownloadingAll ? (
                  <button
                    type="button"
                    onClick={onCancelBatch}
                    className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#F5F5F0] transition hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Loader2 className="h-4 w-4 animate-spin text-[#E5C158]" aria-hidden="true" />
                    <span>Dayandır ({batchProgress.done}/{batchProgress.total})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onDownloadAll}
                    disabled={cachedCount === total}
                    className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F5F5F0] px-4 py-2 text-sm font-semibold text-[#09090B] transition hover:bg-[#E5C158] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{cachedCount === total ? 'Hamısı yüklənib' : 'Bütün 18 surəni yüklə'}</span>
                  </button>
                )}

                {cachedCount > 0 && !isDownloadingAll && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 px-4 py-2 text-sm font-medium text-[#D8D6CE] transition hover:border-red-400/40 hover:text-red-300 cursor-pointer"
                    aria-label="Yaddaşı təmizlə"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Təmizlə</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Scrollable 18-surah cache list */}
        {isSupported && (
          <div className="flex-1 overflow-y-auto px-4 pb-5">
            <div className="divide-y divide-white/[0.05]">
              {ALLOWED_SURAHS.map((surah) => {
                const cached = cachedNumbers.has(surah.number);
                const state = downloadStates[surah.number] ?? 'idle';
                const loading = state === 'downloading';

                return (
                  <button
                    key={surah.number}
                    type="button"
                    onClick={() => onToggleSurahCache(surah.number)}
                    disabled={loading}
                    className="flex w-full min-h-[50px] items-center justify-between gap-3 px-2.5 py-2 text-left rounded-lg transition hover:bg-white/[0.04] cursor-pointer disabled:cursor-wait"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="tabular-nums text-xs text-[#9A9890] w-6 shrink-0">
                        {String(surah.number).padStart(2, '0')}
                      </span>
                      <span className="truncate text-sm font-medium text-[#F5F5F0]">
                        {surah.nameAz}
                      </span>
                      <span dir="rtl" lang="ar" className="font-arabic text-base text-[#9A9890] shrink-0">
                        {surah.nameAr}
                      </span>
                    </div>

                    <span className="shrink-0 inline-flex items-center gap-1.5 text-xs">
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#E5C158]" aria-hidden="true" />
                      ) : cached ? (
                        <>
                          <Check className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                          <span className="text-[#E5C158]">Hazır</span>
                        </>
                      ) : state === 'error' ? (
                        <span className="text-red-400">Xəta</span>
                      ) : (
                        <Download className="h-4 w-4 text-[#9A9890]" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
