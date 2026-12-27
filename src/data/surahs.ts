import type { Surah } from '../types/player';

export const RECITER_NAME = 'Mishary Rashid Alafasy';
export const RECITER_NAME_AZ = 'Mişari Rəşid Əl-Əfasi';
export const COLLECTION_TITLE = 'Seçilmiş 18 Surə';
export const AUDIO_CACHE_NAME = 'tilavat-surah-audio-v1';

export const COVER_ART_URL = '/src/assets/images/cover_quran_main_1798389804955.jpg';
export const BACKDROP_ART_URL = '/src/assets/images/backdrop_night_arch_1798389805640.jpg';

/**
 * STRICT, IMMUTABLE ALLOWLIST.
 * Exactly these 18 Surahs are permitted anywhere in the application.
 * Any Surah number outside this list is rejected and ignored.
 */
export const ALLOWED_SURAHS: readonly Surah[] = Object.freeze([
  { number: 1, nameAz: 'Əl-Fatihə', nameAr: 'الفاتحة', ayahCount: 7, revelationType: 'Məkki', meaningAz: 'Açılış' },
  { number: 94, nameAz: 'Əş-Şərh', nameAr: 'الشرح', ayahCount: 8, revelationType: 'Məkki', meaningAz: 'Genişlik' },
  { number: 95, nameAz: 'Ət-Tin', nameAr: 'التين', ayahCount: 8, revelationType: 'Məkki', meaningAz: 'Əncir' },
  { number: 97, nameAz: 'Əl-Qədr', nameAr: 'القدر', ayahCount: 5, revelationType: 'Məkki', meaningAz: 'Qədr gecəsi' },
  { number: 99, nameAz: 'Əz-Zəlzələ', nameAr: 'الزلزلة', ayahCount: 8, revelationType: 'Mədəni', meaningAz: 'Zəlzələ' },
  { number: 102, nameAz: 'Ət-Təkasur', nameAr: 'التكاثر', ayahCount: 8, revelationType: 'Məkki', meaningAz: 'Çoxaltma yarışı' },
  { number: 103, nameAz: 'Əl-Əsr', nameAr: 'العصر', ayahCount: 3, revelationType: 'Məkki', meaningAz: 'Zaman' },
  { number: 104, nameAz: 'Əl-Huməzə', nameAr: 'الهمزة', ayahCount: 9, revelationType: 'Məkki', meaningAz: 'Qeybət edən' },
  { number: 105, nameAz: 'Əl-Fil', nameAr: 'الفيل', ayahCount: 5, revelationType: 'Məkki', meaningAz: 'Fil' },
  { number: 106, nameAz: 'Qureyş', nameAr: 'قريش', ayahCount: 4, revelationType: 'Məkki', meaningAz: 'Qureyş qəbiləsi' },
  { number: 107, nameAz: 'Əl-Maun', nameAr: 'الماعون', ayahCount: 7, revelationType: 'Məkki', meaningAz: 'Yardım' },
  { number: 108, nameAz: 'Əl-Kövsər', nameAr: 'الكوثر', ayahCount: 3, revelationType: 'Məkki', meaningAz: 'Bolluq' },
  { number: 109, nameAz: 'Əl-Kafirun', nameAr: 'الكافرون', ayahCount: 6, revelationType: 'Məkki', meaningAz: 'Kafirlər' },
  { number: 110, nameAz: 'Ən-Nəsr', nameAr: 'النصر', ayahCount: 3, revelationType: 'Mədəni', meaningAz: 'Zəfər' },
  { number: 111, nameAz: 'Əl-Məsəd', nameAr: 'المسد', ayahCount: 5, revelationType: 'Məkki', meaningAz: 'Xurma lifi' },
  { number: 112, nameAz: 'Əl-İxlas', nameAr: 'الإخلاص', ayahCount: 4, revelationType: 'Məkki', meaningAz: 'Səmimiyyət' },
  { number: 113, nameAz: 'Əl-Fələq', nameAr: 'الفلق', ayahCount: 5, revelationType: 'Məkki', meaningAz: 'Sübh' },
  { number: 114, nameAz: 'Ən-Nas', nameAr: 'الناس', ayahCount: 6, revelationType: 'Məkki', meaningAz: 'İnsanlar' },
] as const);

export const ALLOWED_SURAH_NUMBERS: ReadonlySet<number> = new Set(
  ALLOWED_SURAHS.map((s) => s.number)
);

export const TOTAL_AYAHS = ALLOWED_SURAHS.reduce((sum, s) => sum + s.ayahCount, 0);

const SURAH_MAP = new Map<number, Surah>(
  ALLOWED_SURAHS.map((s) => [s.number, s])
);

export function isAllowedSurahNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && ALLOWED_SURAH_NUMBERS.has(value);
}

export function getSurahByNumber(surahNumber: number): Surah | null {
  if (!isAllowedSurahNumber(surahNumber)) {
    return null;
  }
  return SURAH_MAP.get(surahNumber) ?? null;
}

export function getSurahIndex(surahNumber: number): number {
  if (!isAllowedSurahNumber(surahNumber)) {
    return -1;
  }
  return ALLOWED_SURAHS.findIndex((s) => s.number === surahNumber);
}

/**
 * Returns ordered fallback MP3 URLs for Mishary Rashid Alafasy ONLY.
 * Strictly returns an empty array if surahNumber is not in ALLOWED_SURAHS.
 */
export function getAudioSources(surahNumber: number): string[] {
  if (!isAllowedSurahNumber(surahNumber)) {
    return [];
  }
  const padded = String(surahNumber).padStart(3, '0');
  return [
    `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${surahNumber}.mp3`,
    `https://server8.mp3quran.net/afs/${padded}.mp3`,
    `https://download.quranicaudio.com/quran/mishaari_raashid_al_3afaasee/${padded}.mp3`,
  ];
}
