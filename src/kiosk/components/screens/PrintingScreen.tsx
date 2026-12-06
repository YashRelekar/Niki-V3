import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowDown, CheckCircle2, FastForward } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { CapturedPhoto } from '../../types/kiosk';
import { CathayBrushwing } from '../CathayBrushwing';
import { NikiMascot } from '../NikiMascot';

interface PrintingScreenProps {
  lowerHeightMode: boolean;
  reduceMotion: boolean;
  selectedPhoto: CapturedPhoto | null;
  t: KioskTranslations;
  onCollected: () => void;
  onReportJam: () => void;
}

export const PrintingScreen: React.FC<PrintingScreenProps> = ({
  lowerHeightMode,
  reduceMotion,
  selectedPhoto,
  t,
  onCollected,
  onReportJam,
}) => {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    if (progress >= 100) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return Math.min(100, prev + 4);
      });
    }, 260);
    return () => window.clearInterval(timer);
  }, [progress]);

  const isReady = progress >= 100;
  const estimatedSeconds = Math.max(0, Math.round(((100 - progress) / 100) * 40));

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-7' : 'justify-center'
      }`}
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-6 rounded-3xl border border-[#cde3e2] bg-white/95 p-6 shadow-md lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div className="flex items-center gap-4">
            <NikiMascot mood={isReady ? 'happy' : 'printing'} size="md" />
            <h1 className="text-2xl font-extrabold text-[#082424] sm:text-3xl">
              {isReady ? t.printingReadyTitle : t.printingTitle}
            </h1>
          </div>

          <div className="mt-6 rounded-2xl border border-[#d9eceb] bg-[#f3f9f8] p-5">
            <div className="mb-2 flex items-center justify-between gap-4">
              <span className="text-lg font-extrabold text-[#082424]">
                {isReady ? t.printingArrowCue : t.printingEstimate(estimatedSeconds)}
              </span>
              <span className="font-mono-tabular text-2xl font-extrabold text-[#006564]">
                {progress}%
              </span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-[#cfe5e4]">
              <div
                className="h-full rounded-full bg-[#006564] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>

            {!isReady && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setProgress(100)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-[#006564] hover:bg-[#e6f3f2]"
                >
                  <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.printingDemoSkip}</span>
                </button>
              </div>
            )}
          </div>

          {isReady && (
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onCollected}
                className="flex min-h-[70px] flex-1 items-center justify-center gap-3 rounded-2xl bg-[#006564] px-6 py-4 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d]"
              >
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                <span>{t.printingGotPhoto}</span>
              </button>

              <button
                type="button"
                onClick={onReportJam}
                className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-5 py-3 text-base font-bold text-amber-950 transition-colors hover:bg-amber-100"
              >
                <AlertTriangle className="h-5 w-5 text-amber-700" aria-hidden="true" />
                <span>{t.printingStuckHelp}</span>
              </button>
            </div>
          )}
        </div>

        {/* Dispenser Slot Animation */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#cde3e2] bg-gradient-to-b from-[#f3f9f8] to-[#e2f1f0] p-5 lg:col-span-5">
          <div className="relative flex w-full max-w-[240px] flex-col items-center">
            <div className="z-10 h-5 w-full rounded-full border-2 border-[#082424] bg-[#082424] shadow-inner" />

            <div className="relative -mt-2 h-52 w-44 overflow-hidden">
              <div
                className="mx-auto w-40 rounded-lg border border-slate-200 bg-white p-2 pb-4 shadow-lg transition-transform duration-300"
                style={{
                  transform: `translateY(${isReady ? '14px' : `${-110 + progress * 1.15}px`})`,
                }}
              >
                {selectedPhoto ? (
                  <img
                    src={selectedPhoto.dataUrl}
                    alt="Printing Polaroid"
                    className="aspect-[4/3] w-full rounded object-cover"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full rounded bg-[#cfe5e4]" />
                )}
                <div className="mt-2 flex items-center justify-center gap-1.5 text-[#006564]">
                  <CathayBrushwing className="h-3.5 w-4" />
                  <span className="text-[10px] font-bold tracking-[0.12em]">CATHAY PACIFIC</span>
                </div>
              </div>
            </div>

            <div className="mt-2 flex flex-col items-center gap-1 text-[#006564]">
              <ArrowDown
                className={`h-9 w-9 stroke-[3] ${
                  isReady && !reduceMotion ? 'animate-slot-arrow' : ''
                }`}
                aria-hidden="true"
              />
              <span className="text-center text-sm font-extrabold">
                {isReady ? t.printingArrowCue : t.printingSlotHint}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
