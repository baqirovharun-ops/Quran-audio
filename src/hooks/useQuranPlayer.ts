import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALLOWED_SURAHS,
  COLLECTION_TITLE,
  COVER_ART_URL,
  RECITER_NAME,
  getAudioSources,
  getSurahByNumber,
  getSurahIndex,
  isAllowedSurahNumber,
} from '../data/surahs';
import type { PersistedPlayerState, RepeatMode, Surah } from '../types/player';

const STORAGE_KEY = 'tilavat_player_state_v1';
const DEFAULT_SURAH_NUMBER = ALLOWED_SURAHS[0].number;

function loadPersistedState(): PersistedPlayerState {
  const fallback: PersistedPlayerState = {
    surahNumber: DEFAULT_SURAH_NUMBER,
    position: 0,
    repeatMode: 'all',
    shuffle: false,
    volume: 1,
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedPlayerState>;
    const validSurah = isAllowedSurahNumber(parsed.surahNumber)
      ? parsed.surahNumber
      : DEFAULT_SURAH_NUMBER;
    const validRepeat: RepeatMode =
      parsed.repeatMode === 'off' || parsed.repeatMode === 'all' || parsed.repeatMode === 'one'
        ? parsed.repeatMode
        : 'all';
    const validPosition =
      typeof parsed.position === 'number' && Number.isFinite(parsed.position) && parsed.position >= 0
        ? parsed.position
        : 0;
    const validVolume =
      typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.max(0, Math.min(1, parsed.volume))
        : 1;

    return {
      surahNumber: validSurah,
      position: validPosition,
      repeatMode: validRepeat,
      shuffle: Boolean(parsed.shuffle),
      volume: validVolume,
    };
  } catch {
    return fallback;
  }
}

function buildShuffledQueue(startSurahNumber: number): number[] {
  const rest = ALLOWED_SURAHS.map((s) => s.number).filter((n) => n !== startSurahNumber);
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return isAllowedSurahNumber(startSurahNumber) ? [startSurahNumber, ...rest] : rest;
}

interface UseQuranPlayerOptions {
  resolveCachedBlobUrl: (surahNumber: number) => Promise<string | null>;
}

export function useQuranPlayer({ resolveCachedBlobUrl }: UseQuranPlayerOptions) {
  const initialState = useMemo(() => loadPersistedState(), []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const sourceIndexRef = useRef(0);
  const loadRequestIdRef = useRef(0);
  const pendingRestoreTimeRef = useRef<number | null>(
    initialState.position > 0 ? initialState.position : null
  );
  const shouldAutoPlayOnLoadRef = useRef(false);
  const lastSavedAtRef = useRef(0);

  const [currentSurahNumber, setCurrentSurahNumber] = useState<number>(initialState.surahNumber);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOfflineSource, setIsOfflineSource] = useState(false);
  const [currentTime, setCurrentTime] = useState<number>(initialState.position);
  const [duration, setDuration] = useState<number>(0);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(initialState.repeatMode);
  const [shuffle, setShuffle] = useState<boolean>(initialState.shuffle);
  const [volume, setVolumeState] = useState<number>(initialState.volume);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const shuffleQueueRef = useRef<number[]>(
    initialState.shuffle
      ? buildShuffledQueue(initialState.surahNumber)
      : ALLOWED_SURAHS.map((s) => s.number)
  );

  // Refs for latest values inside persistent audio & Media Session callbacks
  const stateRef = useRef({
    currentSurahNumber,
    repeatMode,
    shuffle,
    volume,
    isPlaying,
  });
  stateRef.current = { currentSurahNumber, repeatMode, shuffle, volume, isPlaying };

  const currentSurah: Surah = useMemo(() => {
    return getSurahByNumber(currentSurahNumber) ?? ALLOWED_SURAHS[0];
  }, [currentSurahNumber]);

  const persistState = useCallback(
    (overrides?: Partial<PersistedPlayerState>) => {
      try {
        const audio = audioRef.current;
        const payload: PersistedPlayerState = {
          surahNumber: overrides?.surahNumber ?? stateRef.current.currentSurahNumber,
          position: overrides?.position ?? (audio ? audio.currentTime : 0),
          repeatMode: overrides?.repeatMode ?? stateRef.current.repeatMode,
          shuffle: overrides?.shuffle ?? stateRef.current.shuffle,
          volume: overrides?.volume ?? stateRef.current.volume,
        };
        if (!isAllowedSurahNumber(payload.surahNumber)) {
          payload.surahNumber = DEFAULT_SURAH_NUMBER;
        }
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore quota / private browsing localStorage errors
      }
    },
    []
  );

  const revokeActiveBlobUrl = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  }, []);

  const loadSurahSource = useCallback(
    async (surahNumber: number, autoPlay: boolean, startPosition = 0) => {
      if (!isAllowedSurahNumber(surahNumber)) return;
      const audio = audioRef.current;
      if (!audio) return;

      const requestId = ++loadRequestIdRef.current;
      sourceIndexRef.current = 0;
      shouldAutoPlayOnLoadRef.current = autoPlay;
      pendingRestoreTimeRef.current = startPosition > 0 ? startPosition : null;
      setErrorMessage(null);
      setIsLoading(true);
      setIsOfflineSource(false);
      setDuration(0);
      setCurrentTime(startPosition);

      revokeActiveBlobUrl();

      // Prefer readable cached blob URL for instant offline seeking
      const cachedBlobUrl = await resolveCachedBlobUrl(surahNumber);
      if (requestId !== loadRequestIdRef.current) {
        if (cachedBlobUrl) URL.revokeObjectURL(cachedBlobUrl);
        return;
      }

      if (cachedBlobUrl) {
        blobUrlRef.current = cachedBlobUrl;
        setIsOfflineSource(true);
        audio.src = cachedBlobUrl;
        audio.load();
      } else {
        const sources = getAudioSources(surahNumber);
        if (sources.length === 0) {
          setIsLoading(false);
          return;
        }
        audio.src = sources[0];
        audio.load();
      }

      if (autoPlay) {
        try {
          await audio.play();
        } catch {
          // Wait for canplay or user gesture if autoplay was interrupted
        }
      }
    },
    [resolveCachedBlobUrl, revokeActiveBlobUrl]
  );

  const selectSurah = useCallback(
    (surahNumber: number, autoPlay = true) => {
      if (!isAllowedSurahNumber(surahNumber)) {
        return;
      }
      if (surahNumber === stateRef.current.currentSurahNumber) {
        const audio = audioRef.current;
        if (!audio) return;
        if (autoPlay && audio.paused) {
          setErrorMessage(null);
          audio.play().catch(() => {
            setErrorMessage('Səsi başlatmaq mümkün olmadı. Yenidən cəhd edin.');
          });
        } else if (!autoPlay && !audio.paused) {
          audio.pause();
        }
        return;
      }

      setCurrentSurahNumber(surahNumber);
      if (stateRef.current.shuffle && !shuffleQueueRef.current.includes(surahNumber)) {
        shuffleQueueRef.current = buildShuffledQueue(surahNumber);
      }
      persistState({ surahNumber, position: 0 });
      void loadSurahSource(surahNumber, autoPlay, 0);
    },
    [loadSurahSource, persistState]
  );

  const getNextSurahNumber = useCallback(
    (fromEndedEvent: boolean): number | null => {
      const { currentSurahNumber: current, repeatMode: repeat, shuffle: isShuffled } = stateRef.current;

      if (fromEndedEvent && repeat === 'one') {
        return current;
      }

      if (isShuffled) {
        const queue = shuffleQueueRef.current;
        const idx = queue.indexOf(current);
        if (idx >= 0 && idx < queue.length - 1) {
          return queue[idx + 1];
        }
        if (repeat === 'all' || !fromEndedEvent) {
          const nextQueue = buildShuffledQueue(ALLOWED_SURAHS[Math.floor(Math.random() * ALLOWED_SURAHS.length)].number);
          // Avoid repeating the exact same surah back-to-back
          if (nextQueue[0] === current && nextQueue.length > 1) {
            [nextQueue[0], nextQueue[1]] = [nextQueue[1], nextQueue[0]];
          }
          shuffleQueueRef.current = nextQueue;
          return nextQueue[0];
        }
        return null;
      }

      const idx = getSurahIndex(current);
      if (idx >= 0 && idx < ALLOWED_SURAHS.length - 1) {
        return ALLOWED_SURAHS[idx + 1].number;
      }
      if (repeat === 'all' || !fromEndedEvent) {
        return ALLOWED_SURAHS[0].number;
      }
      return null;
    },
    []
  );

  const getPreviousSurahNumber = useCallback((): number => {
    const { currentSurahNumber: current, shuffle: isShuffled } = stateRef.current;
    if (isShuffled) {
      const queue = shuffleQueueRef.current;
      const idx = queue.indexOf(current);
      const prevIdx = idx > 0 ? idx - 1 : queue.length - 1;
      return queue[prevIdx];
    }
    const idx = getSurahIndex(current);
    const prevIdx = idx > 0 ? idx - 1 : ALLOWED_SURAHS.length - 1;
    return ALLOWED_SURAHS[prevIdx].number;
  }, []);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setErrorMessage(null);
      if (!audio.src) {
        void loadSurahSource(stateRef.current.currentSurahNumber, true, pendingRestoreTimeRef.current ?? 0);
        return;
      }
      shouldAutoPlayOnLoadRef.current = true;
      audio.play().catch(() => {
        setIsLoading(false);
        setErrorMessage('Səs faylı yüklənə bilmədi. İnternet bağlantısını yoxlayın.');
      });
    } else {
      shouldAutoPlayOnLoadRef.current = false;
      audio.pause();
    }
  }, [loadSurahSource]);

  const playNext = useCallback(
    (fromEndedEvent = false) => {
      const nextNumber = getNextSurahNumber(fromEndedEvent);
      if (nextNumber === null) {
        shouldAutoPlayOnLoadRef.current = false;
        setIsPlaying(false);
        return;
      }
      if (fromEndedEvent && stateRef.current.repeatMode === 'one' && nextNumber === stateRef.current.currentSurahNumber) {
        const audio = audioRef.current;
        if (audio) {
          audio.currentTime = 0;
          setCurrentTime(0);
          audio.play().catch(() => {});
        }
        return;
      }
      setCurrentSurahNumber(nextNumber);
      persistState({ surahNumber: nextNumber, position: 0 });
      void loadSurahSource(nextNumber, true, 0);
    },
    [getNextSurahNumber, loadSurahSource, persistState]
  );

  const playPrevious = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 4) {
      audio.currentTime = 0;
      setCurrentTime(0);
      persistState({ position: 0 });
      return;
    }
    const prevNumber = getPreviousSurahNumber();
    setCurrentSurahNumber(prevNumber);
    persistState({ surahNumber: prevNumber, position: 0 });
    void loadSurahSource(prevNumber, true, 0);
  }, [getPreviousSurahNumber, loadSurahSource, persistState]);

  const seekTo = useCallback(
    (seconds: number) => {
      const audio = audioRef.current;
      if (!audio || !Number.isFinite(seconds)) return;
      const clamped = Math.max(0, Math.min(seconds, Number.isFinite(audio.duration) ? audio.duration : seconds));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
      persistState({ position: clamped });
    },
    [persistState]
  );

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((prev) => {
      const next: RepeatMode = prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off';
      persistState({ repeatMode: next });
      return next;
    });
  }, [persistState]);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => {
      const next = !prev;
      if (next) {
        shuffleQueueRef.current = buildShuffledQueue(stateRef.current.currentSurahNumber);
      } else {
        shuffleQueueRef.current = ALLOWED_SURAHS.map((s) => s.number);
      }
      persistState({ shuffle: next });
      return next;
    });
  }, [persistState]);

  const setVolume = useCallback(
    (value: number) => {
      const clamped = Math.max(0, Math.min(1, value));
      setVolumeState(clamped);
      if (audioRef.current) {
        audioRef.current.volume = clamped;
      }
      persistState({ volume: clamped });
    },
    [persistState]
  );

  const retryCurrentSurah = useCallback(() => {
    void loadSurahSource(stateRef.current.currentSurahNumber, true, currentTime);
  }, [currentTime, loadSurahSource]);

  const playCollectionFromStart = useCallback(
    (startShuffled = false) => {
      if (startShuffled) {
        const randomIndex = Math.floor(Math.random() * ALLOWED_SURAHS.length);
        const startNumber = ALLOWED_SURAHS[randomIndex].number;
        shuffleQueueRef.current = buildShuffledQueue(startNumber);
        setShuffle(true);
        setCurrentSurahNumber(startNumber);
        persistState({ surahNumber: startNumber, position: 0, shuffle: true });
        void loadSurahSource(startNumber, true, 0);
      } else {
        selectSurah(ALLOWED_SURAHS[0].number, true);
      }
    },
    [loadSurahSource, persistState, selectSurah]
  );

  // Initialize single persistent <audio> element & wire events
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = initialState.volume;
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      const validDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
      setDuration(validDuration);
      if (pendingRestoreTimeRef.current !== null && validDuration > 0) {
        const restorePos = Math.min(pendingRestoreTimeRef.current, Math.max(0, validDuration - 1));
        audio.currentTime = restorePos;
        setCurrentTime(restorePos);
        pendingRestoreTimeRef.current = null;
      }
      if ('mediaSession' in navigator && typeof navigator.mediaSession.setPositionState === 'function' && validDuration > 0) {
        try {
          navigator.mediaSession.setPositionState({
            duration: validDuration,
            playbackRate: audio.playbackRate || 1,
            position: Math.min(audio.currentTime, validDuration),
          });
        } catch {
          // Ignore unsupported position states
        }
      }
    };

    const handleCanPlay = () => {
      setIsLoading(false);
      if (shouldAutoPlayOnLoadRef.current && audio.paused) {
        audio.play().catch(() => {});
      }
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handlePlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
      setErrorMessage(null);
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'playing';
      }
    };

    const handlePause = () => {
      setIsPlaying(false);
      persistState({ position: audio.currentTime });
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'paused';
      }
    };

    const handleTimeUpdate = () => {
      const now = Date.now();
      setCurrentTime(audio.currentTime);
      if (now - lastSavedAtRef.current > 2500) {
        lastSavedAtRef.current = now;
        persistState({ position: audio.currentTime });
        if (
          'mediaSession' in navigator &&
          typeof navigator.mediaSession.setPositionState === 'function' &&
          Number.isFinite(audio.duration) &&
          audio.duration > 0
        ) {
          try {
            navigator.mediaSession.setPositionState({
              duration: audio.duration,
              playbackRate: audio.playbackRate || 1,
              position: Math.min(audio.currentTime, audio.duration),
            });
          } catch {
            // Ignore position state errors on older browsers
          }
        }
      }
    };

    const handleEnded = () => {
      playNext(true);
    };

    const handleError = () => {
      const surahNumber = stateRef.current.currentSurahNumber;
      const sources = getAudioSources(surahNumber);

      // If a cached blob URL failed, fall back to remote network URLs
      if (blobUrlRef.current) {
        revokeActiveBlobUrl();
        setIsOfflineSource(false);
        sourceIndexRef.current = 0;
        if (sources[0]) {
          audio.src = sources[0];
          audio.load();
          if (shouldAutoPlayOnLoadRef.current) {
            audio.play().catch(() => {});
          }
          return;
        }
      }

      const nextSourceIdx = sourceIndexRef.current + 1;
      if (nextSourceIdx < sources.length) {
        sourceIndexRef.current = nextSourceIdx;
        setIsLoading(true);
        audio.src = sources[nextSourceIdx];
        audio.load();
        if (shouldAutoPlayOnLoadRef.current) {
          audio.play().catch(() => {});
        }
        return;
      }

      setIsLoading(false);
      setIsPlaying(false);
      shouldAutoPlayOnLoadRef.current = false;
      setErrorMessage('Audio mənbələrinə qoşulmaq mümkün olmadı. İnternet bağlantısını yoxlayıb yenidən cəhd edin.');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    // Load last persisted Surah metadata on mount (without auto-playing)
    void loadSurahSource(initialState.surahNumber, false, initialState.position);

    const handleBeforeUnload = () => {
      persistState({ position: audio.currentTime });
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      revokeActiveBlobUrl();
    };
    // Run once on mount for the single persistent <audio> instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Media Session API metadata & hardware/lock-screen controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return;
    }

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${currentSurah.nameAz} — ${currentSurah.nameAr}`,
        artist: RECITER_NAME,
        album: COLLECTION_TITLE,
        artwork: [
          { src: new URL('/pwa-192x192.png', window.location.origin).href, sizes: '192x192', type: 'image/png' },
          { src: new URL('/pwa-512x512.png', window.location.origin).href, sizes: '512x512', type: 'image/png' },
          { src: new URL(COVER_ART_URL, window.location.origin).href, sizes: '1024x1024', type: 'image/jpeg' },
        ],
      });
    } catch {
      // Older browsers without full MediaMetadata support
    }
  }, [currentSurah]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return;
    }

    const safeSetHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null
    ) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Unsupported action on current browser
      }
    };

    safeSetHandler('play', () => {
      const audio = audioRef.current;
      if (audio && audio.paused) {
        shouldAutoPlayOnLoadRef.current = true;
        audio.play().catch(() => {});
      }
    });
    safeSetHandler('pause', () => {
      shouldAutoPlayOnLoadRef.current = false;
      audioRef.current?.pause();
    });
    safeSetHandler('previoustrack', () => playPrevious());
    safeSetHandler('nexttrack', () => playNext(false));
    safeSetHandler('seekbackward', (details) => {
      const offset = details.seekOffset ?? 10;
      const audio = audioRef.current;
      if (audio) seekTo(audio.currentTime - offset);
    });
    safeSetHandler('seekforward', (details) => {
      const offset = details.seekOffset ?? 10;
      const audio = audioRef.current;
      if (audio) seekTo(audio.currentTime + offset);
    });
    safeSetHandler('seekto', (details) => {
      if (typeof details.seekTime === 'number') {
        seekTo(details.seekTime);
      }
    });
    safeSetHandler('stop', () => {
      const audio = audioRef.current;
      if (audio) {
        shouldAutoPlayOnLoadRef.current = false;
        audio.pause();
        audio.currentTime = 0;
        setCurrentTime(0);
        persistState({ position: 0 });
      }
    });

    return () => {
      safeSetHandler('play', null);
      safeSetHandler('pause', null);
      safeSetHandler('previoustrack', null);
      safeSetHandler('nexttrack', null);
      safeSetHandler('seekbackward', null);
      safeSetHandler('seekforward', null);
      safeSetHandler('seekto', null);
      safeSetHandler('stop', null);
    };
  }, [persistState, playNext, playPrevious, seekTo]);

  return {
    currentSurah,
    currentSurahNumber,
    isPlaying,
    isLoading,
    isOfflineSource,
    currentTime,
    duration,
    repeatMode,
    shuffle,
    volume,
    errorMessage,
    selectSurah,
    togglePlayPause,
    playNext: () => playNext(false),
    playPrevious,
    seekTo,
    cycleRepeatMode,
    toggleShuffle,
    setVolume,
    retryCurrentSurah,
    playCollectionFromStart,
  };
}
