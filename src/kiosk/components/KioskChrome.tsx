import React, { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Camera,
  CameraOff,
  Check,
  Eye,
  Globe,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LANGUAGE_LABELS, KioskTranslations } from '../i18n/translations';
import { KioskSettings, LanguageCode, SCREEN_META, ScreenId } from '../types/kiosk';
import { CathayBrushwing } from './CathayBrushwing';

interface KioskChromeProps {
  screen: ScreenId;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  settings: KioskSettings;
  onToggleSetting: (key: 'lowerHeightMode' | 'reduceMotion' | 'voiceCuesEnabled') => void;
  cameraActive: boolean;
  t: KioskTranslations;
  onTriggerStaffMode: () => void;
  onExitToHome: () => void;
}

const LANGUAGES: LanguageCode[] = ['en', 'zh-TW', 'zh-CN', 'ja'];

const SHORT_LANG_CODE: Record<LanguageCode, string> = {
  en: 'EN',
  'zh-TW': '繁',
  'zh-CN': '简',
  ja: 'JP',
};

export const KioskChrome: React.FC<KioskChromeProps> = ({
  screen,
  language,
  onChangeLanguage,
  settings,
  onToggleSetting,
  cameraActive,
  t,
  onTriggerStaffMode,
  onExitToHome,
}) => {
  const [openMenu, setOpenMenu] = useState<'lang' | 'a11y' | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [openMenu]);

  // Hidden staff mode trigger: triple-tap or 1.5s long-press on Cathay / Niki Jr header mark
  const handleBrandTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onTriggerStaffMode();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 800);
  };

  const handlePointerDown = () => {
    holdTimerRef.current = window.setTimeout(() => {
      onTriggerStaffMode();
    }, 1500);
  };

  const handlePointerUpOrLeave = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const meta = SCREEN_META[screen];
  const progressPercent =
    meta.stepIndex !== null ? Math.round((meta.stepIndex / meta.totalSteps) * 100) : 0;

  const hasActiveA11y = settings.lowerHeightMode || settings.reduceMotion;

  return (
    <header className="relative z-30 shrink-0 bg-[#006564] text-white shadow-sm">
      <div className="flex items-center justify-between gap-4 px-5 py-3 sm:px-8">
        {/* Left: Cathay Pacific Brushwing + Niki Jr lockup */}
        <button
          type="button"
          onClick={handleBrandTap}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUpOrLeave}
          onPointerLeave={handlePointerUpOrLeave}
          className="flex min-h-[44px] items-center gap-3 rounded-xl px-2 py-1 text-left transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
          aria-label="Cathay Pacific Niki Jr"
        >
          <CathayBrushwing className="h-7 w-8 shrink-0 text-white" />
          <div className="flex items-baseline gap-2.5 whitespace-nowrap">
            <span className="text-base font-semibold tracking-[0.14em] text-white/95 sm:text-lg">
              CATHAY PACIFIC
            </span>
            <span className="text-white/40" aria-hidden="true">
              ·
            </span>
            <span className="text-base font-extrabold tracking-tight text-teal-100 sm:text-lg">
              {t.brandName}
            </span>
          </div>
        </button>

        {/* Right: Icon-only Camera Status + Language & Accessibility Dropdowns + Exit X on every step */}
        <div ref={menuContainerRef} className="relative flex items-center gap-2.5">
          {/* Icon-only Camera Status Indicator */}
          <div
            className={`relative flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border ${
              cameraActive
                ? 'border-rose-300/70 bg-rose-600 text-white'
                : 'border-white/15 bg-white/10 text-teal-100'
            }`}
            role="status"
            aria-live="polite"
            aria-label={cameraActive ? t.cameraOnBadge : t.cameraOffBadge}
            title={cameraActive ? t.cameraOnBadge : t.cameraOffBadge}
          >
            {cameraActive ? (
              <>
                <Camera className="h-5 w-5" aria-hidden="true" />
                <span
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-white"
                  aria-hidden="true"
                />
              </>
            ) : (
              <CameraOff className="h-5 w-5" aria-hidden="true" />
            )}
          </div>

          {/* Language Dropdown Button */}
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'lang' ? null : 'lang'))}
            aria-expanded={openMenu === 'lang'}
            aria-label="Language"
            className={`flex min-h-[46px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-white ${
              openMenu === 'lang'
                ? 'border-white bg-white text-[#006564]'
                : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{SHORT_LANG_CODE[language]}</span>
          </button>

          {/* Accessibility & Audio Dropdown Button */}
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'a11y' ? null : 'a11y'))}
            aria-expanded={openMenu === 'a11y'}
            aria-label={t.lowerHeightLabel}
            className={`flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border px-3 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-white ${
              openMenu === 'a11y' || hasActiveA11y
                ? 'border-white bg-white text-[#006564]'
                : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Persistent X Exit-to-Home Button on every step */}
          {screen !== 'idle' && (
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onExitToHome();
              }}
              aria-label={t.errorBackHome}
              title={t.errorBackHome}
              className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-white/35 bg-white/15 text-white transition-colors active:scale-95 hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
            </button>
          )}

          {/* Language Dropdown Panel */}
          {openMenu === 'lang' && (
            <div
              className="absolute right-0 top-[54px] z-50 w-52 rounded-2xl border border-[#cde3e2] bg-white p-2 text-[#0b1f3a] shadow-xl"
              role="menu"
              aria-label="Language"
            >
              {LANGUAGES.map((code) => {
                const active = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      onChangeLanguage(code);
                      setOpenMenu(null);
                    }}
                    className={`flex min-h-[48px] w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-base font-bold transition-colors ${
                      active
                        ? 'bg-[#e6f3f2] text-[#006564]'
                        : 'text-slate-700 hover:bg-[#f3f9f8]'
                    }`}
                  >
                    <span>{LANGUAGE_LABELS[code]}</span>
                    {active && (
                      <Check className="h-4 w-4 text-[#006564]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Accessibility & Audio Dropdown Panel */}
          {openMenu === 'a11y' && (
            <div
              className="absolute right-0 top-[54px] z-50 w-64 space-y-1.5 rounded-2xl border border-[#cde3e2] bg-white p-2.5 text-[#0b1f3a] shadow-xl"
              role="menu"
              aria-label="Accessibility"
            >
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={settings.lowerHeightMode}
                onClick={() => onToggleSetting('lowerHeightMode')}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-bold transition-colors ${
                  settings.lowerHeightMode
                    ? 'bg-[#006564] text-white'
                    : 'bg-[#f3f9f8] text-[#0b1f3a] hover:bg-[#e6f3f2]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Accessibility className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.lowerHeightLabel}</span>
                </span>
                {settings.lowerHeightMode && (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={settings.voiceCuesEnabled}
                onClick={() => onToggleSetting('voiceCuesEnabled')}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-bold transition-colors ${
                  settings.voiceCuesEnabled
                    ? 'bg-[#e6f3f2] text-[#006564]'
                    : 'bg-slate-50 text-slate-600 hover:bg-[#f3f9f8]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {settings.voiceCuesEnabled ? (
                    <Volume2 className="h-4 w-4 shrink-0 text-[#006564]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{t.voiceLabel}</span>
                </span>
                {settings.voiceCuesEnabled && (
                  <Check className="h-4 w-4 shrink-0 text-[#006564]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={settings.reduceMotion}
                onClick={() => onToggleSetting('reduceMotion')}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-bold transition-colors ${
                  settings.reduceMotion
                    ? 'bg-[#006564] text-white'
                    : 'bg-[#f3f9f8] text-[#0b1f3a] hover:bg-[#e6f3f2]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.reduceMotionLabel}</span>
                </span>
                {settings.reduceMotion && (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Thin Progress Indicator across active steps */}
      {meta.stepIndex !== null && (
        <div className="border-t border-white/15 bg-[#005150] px-6 py-1.5 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-bold tracking-wide text-teal-50 tabular-nums">
              {t.stepProgress(meta.stepIndex, meta.totalSteps)}
            </span>
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20"
              role="progressbar"
              aria-valuenow={meta.stepIndex}
              aria-valuemin={1}
              aria-valuemax={meta.totalSteps}
            >
              <div
                className="h-full rounded-full bg-white transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
