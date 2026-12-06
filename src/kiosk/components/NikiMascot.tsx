import React from 'react';

export type NikiMood = 'sleeping' | 'awake' | 'countdown' | 'printing' | 'happy' | 'oops';

interface NikiMascotProps {
  mood: NikiMood;
  size?: 'sm' | 'md' | 'lg';
  countdownValue?: number | null;
}

export const NikiMascot: React.FC<NikiMascotProps> = ({
  mood,
  size = 'md',
  countdownValue,
}) => {
  const dims =
    size === 'sm' ? 'h-11 w-11' : size === 'lg' ? 'h-28 w-28' : 'h-20 w-20';

  return (
    <div className={`relative inline-flex items-center justify-center ${dims}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-sm" aria-hidden="true">
        <rect
          x="12"
          y="18"
          width="96"
          height="84"
          rx="26"
          fill="#ffffff"
          stroke="#006564"
          strokeWidth="4"
        />
        <rect x="46" y="7" width="28" height="14" rx="7" fill="#006564" />
        <circle
          cx="60"
          cy="14"
          r="3.5"
          fill={mood === 'countdown' ? '#f59e0b' : '#99f6e4'}
        />

        <rect x="22" y="32" width="76" height="54" rx="16" fill="#082424" />

        {mood === 'sleeping' && (
          <g stroke="#5eead4" strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M36 56 Q44 63 52 56" />
            <path d="M68 56 Q76 63 84 56" />
            <path d="M55 71 Q60 74 65 71" stroke="#99f6e4" strokeWidth="2.5" />
          </g>
        )}

        {(mood === 'awake' || mood === 'printing') && (
          <g>
            <circle cx="44" cy="55" r="6" fill="#5eead4" />
            <circle cx="76" cy="55" r="6" fill="#5eead4" />
            <circle cx="46" cy="53" r="2" fill="#ffffff" />
            <circle cx="78" cy="53" r="2" fill="#ffffff" />
            <path
              d="M50 70 Q60 78 70 70"
              stroke="#5eead4"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}

        {mood === 'happy' && (
          <g stroke="#5eead4" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M36 57 Q44 47 52 57" />
            <path d="M68 57 Q76 47 84 57" />
            <path d="M48 68 Q60 80 72 68" stroke="#99f6e4" />
          </g>
        )}

        {mood === 'countdown' && (
          <g>
            <circle cx="60" cy="59" r="19" fill="#006564" stroke="#5eead4" strokeWidth="2.5" />
            <text
              x="60"
              y="66"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="22"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {countdownValue ?? '•'}
            </text>
          </g>
        )}

        {mood === 'oops' && (
          <g stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M38 52 L48 60 M48 52 L38 60" />
            <path d="M72 52 L82 60 M82 52 L72 60" />
            <path d="M50 74 Q60 67 70 74" />
          </g>
        )}
      </svg>
    </div>
  );
};
