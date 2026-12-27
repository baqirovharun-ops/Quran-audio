export type RepeatMode = 'off' | 'all' | 'one';

export type SortFilter = 'order' | 'shortest' | 'cached';

export type RevelationType = 'Məkki' | 'Mədəni';

export interface Surah {
  readonly number: number;
  readonly nameAz: string;
  readonly nameAr: string;
  readonly ayahCount: number;
  readonly revelationType: RevelationType;
  readonly meaningAz: string;
}

export interface PersistedPlayerState {
  surahNumber: number;
  position: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  volume: number;
}

export type SurahDownloadState = 'idle' | 'downloading' | 'cached' | 'error';
