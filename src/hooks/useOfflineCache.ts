import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ALLOWED_SURAHS,
  AUDIO_CACHE_NAME,
  getAudioSources,
  isAllowedSurahNumber,
} from '../data/surahs';
import type { SurahDownloadState } from '../types/player';

async function findCachedResponse(
  cache: Cache,
  surahNumber: number
): Promise<{ url: string; response: Response } | null> {
  const sources = getAudioSources(surahNumber);
  for (const url of sources) {
    const match = await cache.match(url);
    if (match) {
      return { url, response: match };
    }
  }
  return null;
}

export function useOfflineCache() {
  const isSupported = typeof window !== 'undefined' && 'caches' in window;
  const [cachedNumbers, setCachedNumbers] = useState<Set<number>>(new Set());
  const [downloadStates, setDownloadStates] = useState<Record<number, SurahDownloadState>>({});
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: ALLOWED_SURAHS.length });
  const cancelBatchRef = useRef(false);

  const refreshCachedStatus = useCallback(async () => {
    if (!isSupported) return;
    try {
      const cache = await window.caches.open(AUDIO_CACHE_NAME);
      const nextSet = new Set<number>();
      for (const surah of ALLOWED_SURAHS) {
        const hit = await findCachedResponse(cache, surah.number);
        if (hit) {
          nextSet.add(surah.number);
        }
      }
      setCachedNumbers(nextSet);
    } catch {
      // Ignore storage inspection failures in restricted browser modes
    }
  }, [isSupported]);

  useEffect(() => {
    refreshCachedStatus();
  }, [refreshCachedStatus]);

  const setSurahState = useCallback((surahNumber: number, state: SurahDownloadState) => {
    setDownloadStates((prev) => ({ ...prev, [surahNumber]: state }));
  }, []);

  const downloadSurah = useCallback(
    async (surahNumber: number): Promise<boolean> => {
      if (!isSupported || !isAllowedSurahNumber(surahNumber)) {
        return false;
      }

      setSurahState(surahNumber, 'downloading');
      const sources = getAudioSources(surahNumber);

      try {
        const cache = await window.caches.open(AUDIO_CACHE_NAME);

        // Try CORS fetch first so cached entries support Blob URL seeking offline
        for (const url of sources) {
          try {
            const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
            if (response.ok) {
              await cache.put(url, response.clone());
              setCachedNumbers((prev) => new Set(prev).add(surahNumber));
              setSurahState(surahNumber, 'cached');
              return true;
            }
          } catch {
            // Try next source
          }
        }

        // Fallback to opaque no-cors cache for mirrors without CORS headers
        for (const url of sources) {
          try {
            const response = await fetch(url, { mode: 'no-cors', credentials: 'omit' });
            if (response.type === 'opaque' || response.ok) {
              await cache.put(url, response);
              setCachedNumbers((prev) => new Set(prev).add(surahNumber));
              setSurahState(surahNumber, 'cached');
              return true;
            }
          } catch {
            // Try next mirror
          }
        }

        setSurahState(surahNumber, 'error');
        return false;
      } catch {
        setSurahState(surahNumber, 'error');
        return false;
      }
    },
    [isSupported, setSurahState]
  );

  const removeSurah = useCallback(
    async (surahNumber: number): Promise<void> => {
      if (!isSupported || !isAllowedSurahNumber(surahNumber)) return;
      try {
        const cache = await window.caches.open(AUDIO_CACHE_NAME);
        const sources = getAudioSources(surahNumber);
        for (const url of sources) {
          await cache.delete(url);
        }
        setCachedNumbers((prev) => {
          const next = new Set(prev);
          next.delete(surahNumber);
          return next;
        });
        setSurahState(surahNumber, 'idle');
      } catch {
        // Ignore deletion errors
      }
    },
    [isSupported, setSurahState]
  );

  const downloadAllSurahs = useCallback(async () => {
    if (!isSupported || isDownloadingAll) return;
    cancelBatchRef.current = false;
    setIsDownloadingAll(true);

    const remaining = ALLOWED_SURAHS.filter((s) => !cachedNumbers.has(s.number));
    const alreadyDone = ALLOWED_SURAHS.length - remaining.length;
    setBatchProgress({ done: alreadyDone, total: ALLOWED_SURAHS.length });

    let completed = alreadyDone;
    for (const surah of remaining) {
      if (cancelBatchRef.current) break;
      const ok = await downloadSurah(surah.number);
      if (ok) {
        completed += 1;
        setBatchProgress({ done: completed, total: ALLOWED_SURAHS.length });
      }
    }

    setIsDownloadingAll(false);
    cancelBatchRef.current = false;
  }, [cachedNumbers, downloadSurah, isDownloadingAll, isSupported]);

  const cancelBatchDownload = useCallback(() => {
    cancelBatchRef.current = true;
  }, []);

  const clearAllCache = useCallback(async () => {
    if (!isSupported) return;
    cancelBatchRef.current = true;
    setIsDownloadingAll(false);
    try {
      await window.caches.delete(AUDIO_CACHE_NAME);
      setCachedNumbers(new Set());
      setDownloadStates({});
      setBatchProgress({ done: 0, total: ALLOWED_SURAHS.length });
    } catch {
      // Ignore cache clear failure
    }
  }, [isSupported]);

  const resolveCachedBlobUrl = useCallback(
    async (surahNumber: number): Promise<string | null> => {
      if (!isSupported || !isAllowedSurahNumber(surahNumber)) return null;
      try {
        const cache = await window.caches.open(AUDIO_CACHE_NAME);
        const hit = await findCachedResponse(cache, surahNumber);
        if (!hit || hit.response.type === 'opaque') {
          return null;
        }
        const blob = await hit.response.blob();
        if (blob.size === 0) return null;
        return URL.createObjectURL(blob);
      } catch {
        return null;
      }
    },
    [isSupported]
  );

  return {
    isSupported,
    cachedNumbers,
    cachedCount: cachedNumbers.size,
    downloadStates,
    isDownloadingAll,
    batchProgress,
    downloadSurah,
    removeSurah,
    downloadAllSurahs,
    cancelBatchDownload,
    clearAllCache,
    resolveCachedBlobUrl,
    refreshCachedStatus,
  };
}
