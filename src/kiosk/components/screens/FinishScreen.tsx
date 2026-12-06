import React, { useEffect, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { CathayBrushwing } from '../CathayBrushwing';
import { NikiMascot } from '../NikiMascot';

interface FinishScreenProps {
  lowerHeightMode: boolean;
  wasCancelled: boolean;
  t: KioskTranslations;
  onResetToIdle: () => void;
}

export const FinishScreen: React.FC<FinishScreenProps> = ({
  lowerHeightMode,
  wasCancelled,
  t,
  onResetToIdle,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(10);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          onResetToIdle();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [onResetToIdle]);

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-8' : 'justify-center'
      }`}
    >
      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 items-center gap-6 rounded-3xl border border-[#cde3e2] bg-white/95 p-6 shadow-md sm:p-8 md:grid-cols-12">
        <div className="flex flex-col md:col-span-8">
          <div className="mb-2 flex items-center gap-2 text-[#006564]">
            <CathayBrushwing className="h-5 w-6" />
            <span className="text-xs font-extrabold tracking-[0.16em]">CATHAY PACIFIC</span>
          </div>

          <div className="mb-5 flex items-center gap-4">
            <NikiMascot mood="happy" size="md" />
            <h1 className="text-balance text-3xl font-extrabold text-[#082424] sm:text-4xl">
              {wasCancelled ? t.finishCancelledTitle : t.finishTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#cde3e2] bg-[#f3f9f8] px-4 py-3.5">
            <ShieldCheck className="h-6 w-6 shrink-0 text-[#006564]" aria-hidden="true" />
            <span className="text-base font-extrabold text-[#082424]">
              {t.finishDeletedTitle}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono-tabular text-sm font-bold text-slate-600">
              {t.finishResetting(secondsLeft)}
            </span>

            <button
              type="button"
              onClick={onResetToIdle}
              className="flex min-h-[60px] min-w-[170px] items-center justify-center gap-2 rounded-2xl bg-[#006564] px-7 py-3.5 text-xl font-extrabold text-white shadow-sm transition-transform active:scale-[0.98] hover:bg-[#004e4d]"
            >
              <Check className="h-6 w-6" aria-hidden="true" />
              <span>{t.finishDoneBtn}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-[#cde3e2] bg-[#f3f9f8] p-5 text-center md:col-span-4">
          <svg
            viewBox="0 0 100 100"
            className="h-32 w-32 rounded-xl border border-[#cde3e2] bg-white p-2 text-[#082424]"
            aria-label="Feedback QR code"
          >
            <rect x="6" y="6" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="13" y="13" width="12" height="12" rx="1" fill="currentColor" />
            <rect x="68" y="6" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="75" y="13" width="12" height="12" rx="1" fill="currentColor" />
            <rect x="6" y="68" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="13" y="75" width="12" height="12" rx="1" fill="currentColor" />
            <path
              d="M42 10h8v8h-8zM54 14h6v12h-6zM42 26h10v6H42zM10 42h12v8H10zM28 42h10v14H28zM44 40h14v8H44zM66 40h10v10H66zM82 40h10v12H82zM44 54h10v12H44zM60 56h14v8H60zM80 60h12v14H80zM42 74h12v10H42zM60 72h12v18H60zM78 80h14v12H78z"
              fill="currentColor"
            />
          </svg>
          <p className="mt-3 text-sm font-extrabold text-[#082424]">
            {t.finishFeedbackTitle}
          </p>
        </div>
      </div>
    </div>
  );
};
