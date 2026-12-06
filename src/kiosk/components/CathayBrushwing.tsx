import React from 'react';

interface CathayBrushwingProps {
  className?: string;
}

/**
 * Minimalist geometric rendition of the Cathay Pacific Brushwing emblem.
 */
export const CathayBrushwing: React.FC<CathayBrushwingProps> = ({
  className = 'h-6 w-7',
}) => {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Sweeping upper brushwing arc */}
      <path
        d="M5 12 C18 22, 34 25, 59 19 C43 28, 28 31, 14 28 C25 36, 40 38, 53 33 C37 44, 19 44, 7 34 C14 34, 18 32, 20 29 C11 26, 5 20, 5 12 Z"
        fill="currentColor"
      />
    </svg>
  );
};
