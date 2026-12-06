import React, { useEffect, useRef, useState } from 'react';
import { Accessibility, Check, ChevronRight, Eye, Volume2, VolumeX } from 'lucide-react';

/**
 * KioskAccessibilityMenu — the accessibility dropdown from Betsy's chrome,
 * restyled to the kiosk's solid dark-teal chip language.
 *
 * Lower-height layout drops screen content toward the counter for children
 * and wheelchair users; voice cues toggle narration + transition whoosh;
 * reduce motion collapses all choreography (also set automatically by the
 * OS-level prefers-reduced-motion).
 */

export interface KioskA11ySettings {
  lowerHeightMode: boolean;
  voiceCuesEnabled: boolean;
  reduceMotion: boolean;
}

export const KioskAccessibilityMenu: React.FC<{
  settings: KioskA11ySettings;
  onToggle: (key: keyof KioskA11ySettings) => void;
}> = ({ settings, onToggle }) => {
  const [open, setOpen] = useState(false);
  // Docked = collapsed to a slim tab on the left edge so the icon never
  // competes with screen headers. It docks automatically whenever the menu
  // closes; the tab brings it back out.
  const [docked, setDocked] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setDocked(true);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [open]);

  const hasActive =
    settings.lowerHeightMode || settings.voiceCuesEnabled === false || settings.reduceMotion;

  const rows: {
    key: keyof KioskA11ySettings;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { key: 'lowerHeightMode', label: 'Lower-height layout', icon: Accessibility },
    { key: 'voiceCuesEnabled', label: 'Voice cues', icon: settings.voiceCuesEnabled ? Volume2 : VolumeX },
    { key: 'reduceMotion', label: 'Reduce motion', icon: Eye },
  ];

  if (docked) {
    return (
      <button
        onClick={() => {
          setDocked(false);
          setOpen(true);
        }}
        aria-label="Show accessibility options"
        className="absolute left-0 top-1/2 z-30 flex h-14 w-7 -translate-y-1/2 items-center justify-center rounded-r-xl border border-l-0 border-teal-800/80 bg-[#013030] text-teal-100 shadow-lg hover:bg-[#02403c] transition-colors"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div ref={containerRef} className="absolute top-3 left-3 z-30">
      <button
        onClick={() => {
          setOpen((o) => {
            if (o) setDocked(true);
            return !o;
          });
        }}
        aria-expanded={open}
        aria-label="Accessibility options"
        className={`flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border px-3 py-2 shadow-lg transition-colors ${
          open || hasActive
            ? 'border-white bg-white text-[#006564]'
            : 'border-teal-800/80 bg-[#013030] text-teal-100 hover:bg-[#02403c]'
        }`}
      >
        <Accessibility className="h-5 w-5" />
      </button>

      {open && (
        <div className="absolute left-0 top-[54px] w-64 space-y-1.5 rounded-2xl border border-teal-800/30 bg-white p-2.5 shadow-2xl">
          {rows.map((row) => {
            const active = settings[row.key];
            const Icon = row.icon;
            return (
              <button
                key={row.key}
                role="menuitemcheckbox"
                aria-checked={active}
                onClick={() => onToggle(row.key)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-bold transition-colors ${
                  active
                    ? 'bg-[#006564] text-white'
                    : 'bg-[#f3f9f8] text-[#013030] hover:bg-[#e6f3f2]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{row.label}</span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
