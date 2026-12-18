import { useState } from 'react';
import type { BookCoverStyle, CoverMotif } from '../types/book';

interface BookCoverProps {
  title: string;
  author: string;
  coverImage?: string;
  coverStyle: BookCoverStyle;
  compact?: boolean;
  className?: string;
}

function MotifIllustration({ motif, color }: { motif: CoverMotif; color: string }) {
  switch (motif) {
    case 'samarkand':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <polygon
            points="60,10 73,42 108,42 80,62 90,96 60,76 30,96 40,62 12,42 47,42"
            stroke={color}
            strokeWidth="1"
          />
          <circle cx="60" cy="60" r="38" stroke={color} strokeWidth="0.75" strokeDasharray="2 3" />
          <circle cx="60" cy="60" r="14" stroke={color} strokeWidth="1" />
          <rect
            x="38"
            y="38"
            width="44"
            height="44"
            transform="rotate(45 60 60)"
            stroke={color}
            strokeWidth="0.8"
          />
        </svg>
      );
    case 'astrolabe':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="44" stroke={color} strokeWidth="0.9" />
          <circle cx="60" cy="60" r="32" stroke={color} strokeWidth="0.7" />
          <ellipse cx="60" cy="60" rx="44" ry="18" transform="rotate(-24 60 60)" stroke={color} strokeWidth="0.85" />
          <ellipse cx="60" cy="60" rx="44" ry="18" transform="rotate(38 60 60)" stroke={color} strokeWidth="0.85" />
          <line x1="60" y1="8" x2="60" y2="112" stroke={color} strokeWidth="0.6" opacity="0.7" />
          <circle cx="60" cy="60" r="4" fill={color} />
        </svg>
      );
    case 'arch':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <path d="M24 102 V54 C24 30 40 18 60 18 C80 18 96 30 96 54 V102" stroke={color} strokeWidth="1" />
          <path d="M36 102 V58 C36 40 46 30 60 30 C74 30 84 40 84 58 V102" stroke={color} strokeWidth="0.8" />
          <path d="M48 102 V62 C48 50 53 43 60 43 C67 43 72 50 72 62 V102" stroke={color} strokeWidth="0.7" />
          <line x1="16" y1="102" x2="104" y2="102" stroke={color} strokeWidth="1" />
        </svg>
      );
    case 'cypress':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <path d="M60 16 C48 40 42 64 46 92 C52 96 68 96 74 92 C78 64 72 40 60 16 Z" stroke={color} strokeWidth="0.95" />
          <line x1="60" y1="22" x2="60" y2="106" stroke={color} strokeWidth="0.85" />
          <path d="M60 44 L48 36 M60 58 L72 49 M60 72 L47 64 M60 82 L71 74" stroke={color} strokeWidth="0.75" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="42" stroke={color} strokeWidth="0.8" />
          <circle cx="60" cy="60" r="36" stroke={color} strokeWidth="0.5" strokeDasharray="1.5 3" />
          <polygon points="60,14 66,54 106,60 66,66 60,106 54,66 14,60 54,54" stroke={color} strokeWidth="0.9" />
          <circle cx="60" cy="60" r="5" stroke={color} strokeWidth="1" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <polygon points="60,16 102,94 18,94" stroke={color} strokeWidth="1" />
          <polygon points="60,34 86,84 34,84" stroke={color} strokeWidth="0.75" />
          <line x1="60" y1="16" x2="60" y2="94" stroke={color} strokeWidth="0.65" />
          <line x1="12" y1="62" x2="108" y2="62" stroke={color} strokeWidth="0.6" strokeDasharray="2 3" />
        </svg>
      );
    case 'lattice':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <rect x="24" y="24" width="72" height="72" stroke={color} strokeWidth="0.9" />
          <rect x="36" y="36" width="48" height="48" stroke={color} strokeWidth="0.7" />
          <line x1="24" y1="60" x2="96" y2="60" stroke={color} strokeWidth="0.7" />
          <line x1="60" y1="24" x2="60" y2="96" stroke={color} strokeWidth="0.7" />
          <polygon points="60,24 96,60 60,96 24,60" stroke={color} strokeWidth="0.85" />
        </svg>
      );
    case 'seal':
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-85" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="40" stroke={color} strokeWidth="1" />
          <circle cx="60" cy="60" r="33" stroke={color} strokeWidth="0.6" />
          <path d="M40 60 Q60 32 80 60 Q60 88 40 60 Z" stroke={color} strokeWidth="0.9" />
          <circle cx="60" cy="60" r="6" stroke={color} strokeWidth="0.9" />
        </svg>
      );
  }
}

export function BookCover({
  title,
  author,
  coverImage,
  coverStyle,
  compact = false,
  className = '',
}: BookCoverProps) {
  const [imageError, setImageError] = useState(false);
  const showPhoto = Boolean(coverImage && !imageError);

  if (showPhoto) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden bg-[#141418] ${className}`}
      >
        <img
          src={coverImage}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  // Bespoke museum clothbound book rendering (used for editions 5-12 & as zero-broken-image fallback)
  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden bg-[#121216] flex items-center justify-center ${
        compact ? 'p-2' : 'p-5 sm:p-6'
      } ${className}`}
    >
      <div
        className="relative h-full w-[82%] rounded-r-[3px] rounded-l-[1px] shadow-[0_18px_36px_rgba(0,0,0,0.65)] linen-texture flex flex-col justify-between overflow-hidden transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        style={{
          backgroundImage: `linear-gradient(155deg, ${coverStyle.bgFrom} 0%, ${coverStyle.bgTo} 100%)`,
          border: '1px solid rgba(255,255,255,0.09)',
        }}
      >
        {/* Book spine crease lighting */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/45 via-white/10 to-transparent"
          aria-hidden="true"
        />
        {/* Outer gold/silver hairline rule */}
        <div
          className={`pointer-events-none absolute ${compact ? 'inset-1.5' : 'inset-3'} border opacity-30`}
          style={{ borderColor: coverStyle.foilColor }}
          aria-hidden="true"
        />

        {compact ? (
          <div className="relative z-10 flex h-full flex-col items-center justify-center px-2 text-center">
            <span
              className="font-editorial text-[11px] font-semibold leading-tight line-clamp-3"
              style={{ color: coverStyle.foilColor }}
            >
              {title}
            </span>
          </div>
        ) : (
          <>
            <div className="relative z-10 px-5 pt-6 text-center">
              <p
                className="text-[10px] tracking-[0.16em] opacity-75 truncate"
                style={{ color: coverStyle.foilColor }}
              >
                {author}
              </p>
              <h4
                className="mt-2 font-editorial text-lg sm:text-[19px] font-semibold leading-[1.15] line-clamp-3"
                style={{ color: '#F4F1EA' }}
              >
                {title}
              </h4>
            </div>

            <div className="relative z-10 flex items-center justify-center py-1">
              <MotifIllustration motif={coverStyle.motif} color={coverStyle.foilColor} />
            </div>

            <div className="relative z-10 px-5 pb-5 text-center">
              <p
                className="font-mono text-[9px] tracking-[0.2em] opacity-65"
                style={{ color: coverStyle.foilColor }}
              >
                {coverStyle.imprint}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
