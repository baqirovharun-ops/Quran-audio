import { useState } from 'react';
import { COVER_ART_URL } from '../data/surahs';

interface CoverArtworkProps {
  className?: string;
  alt?: string;
  priority?: boolean;
}

export function CoverArtwork({
  className = 'w-full h-full',
  alt = 'Tilavət — Seçilmiş 18 Surə örtük şəkli',
  priority = false,
}: CoverArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#191713] via-[#111114] to-[#09090B]`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 120 120"
          className="h-3/5 w-3/5 text-[#E5C158]/70"
          fill="none"
          aria-hidden="true"
        >
          <rect x="28" y="28" width="64" height="64" rx="4" stroke="currentColor" strokeWidth="2.5" />
          <rect
            x="28"
            y="28"
            width="64"
            height="64"
            rx="4"
            stroke="currentColor"
            strokeWidth="2.5"
            transform="rotate(45 60 60)"
          />
          <circle cx="60" cy="60" r="14" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={COVER_ART_URL}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`${className} object-cover select-none`}
    />
  );
}
