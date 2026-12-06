import React, { useState } from 'react';
import { ArrowRight, Camera, QrCode } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { CathayBrushwing } from '../CathayBrushwing';
import { NikiMascot } from '../NikiMascot';

interface IdleScreenProps {
  lowerHeightMode: boolean;
  reduceMotion: boolean;
  t: KioskTranslations;
  onStartWalkUp: () => void;
  onOpenBooking: () => void;
}

export const IdleScreen: React.FC<IdleScreenProps> = ({
  lowerHeightMode,
  reduceMotion,
  t,
  onStartWalkUp,
  onOpenBooking,
}) => {
  const [sleepingPreview, setSleepingPreview] = useState(false);

  if (sleepingPreview) {
    return (
      <button
        type="button"
        onClick={() => setSleepingPreview(false)}
        className="flex h-full w-full flex-col items-center justify-center gap-6 px-6 text-center focus-visible:outline-2 focus-visible:outline-[#006564]"
      >
        <div className={reduceMotion ? '' : 'animate-gentle-bob'}>
          <NikiMascot mood="sleeping" size="lg" />
        </div>
        <p className="font-mono-tabular text-4xl font-extrabold tracking-tight text-[#082424] sm:text-5xl">
          {t.idleSleepBubble}
        </p>
        <p className="text-xl font-semibold text-[#006564]">{t.idleSleepHint}</p>
      </button>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-6 sm:px-12 ${
        lowerHeightMode ? 'justify-end pb-10' : 'justify-center'
      }`}
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Mascot + Cathay brand touch + crisp 1-line headline */}
        <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
          <button
            type="button"
            onClick={() => setSleepingPreview(true)}
            className={`mb-5 rounded-3xl p-1 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[#006564] ${
              reduceMotion ? '' : 'animate-gentle-bob'
            }`}
            aria-label={t.idleSleepBubble}
          >
            <NikiMascot mood="awake" size="lg" />
          </button>

          <div className="mb-2 flex items-center gap-2 text-[#006564]">
            <CathayBrushwing className="h-5 w-6" />
            <span className="text-xs font-extrabold tracking-[0.18em]">
              CATHAY PACIFIC
            </span>
          </div>

          <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight text-[#082424] sm:text-5xl">
            {t.idleHeadline}
          </h1>
          <p className="mt-3 text-lg font-semibold text-[#2d5251]">{t.idleNoAccount}</p>
        </div>

        {/* Right: Clean Cathay Jade primary CTA + crisp secondary booking */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-[#cde3e2] bg-white/95 p-6 shadow-md sm:p-8">
            <button
              type="button"
              onClick={onStartWalkUp}
              className="flex min-h-[86px] w-full items-center justify-between gap-4 rounded-2xl bg-[#006564] px-7 py-5 text-left text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082424]"
            >
              <span className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Camera className="h-7 w-7" aria-hidden="true" />
                </span>
                <span className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {t.idleStartWalkUp}
                </span>
              </span>
              <ArrowRight className="h-8 w-8 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenBooking}
              className="mt-4 flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border-2 border-[#b9d9d7] bg-[#f3f9f8] px-6 py-4 text-left text-[#082424] transition-colors active:scale-[0.98] hover:bg-[#e6f3f2] focus-visible:outline-2 focus-visible:outline-[#006564]"
            >
              <span className="flex items-center gap-3.5">
                <QrCode className="h-6 w-6 shrink-0 text-[#006564]" aria-hidden="true" />
                <span className="text-lg font-bold sm:text-xl">{t.idleHaveBooking}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#006564]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
