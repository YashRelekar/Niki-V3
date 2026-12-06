import React from 'react';
import { ArrowRight, CameraOff, Printer, Trash2, X } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { BookingInfo } from '../../types/kiosk';

interface ConsentScreenProps {
  lowerHeightMode: boolean;
  booking: BookingInfo | null;
  t: KioskTranslations;
  onAgree: () => void;
  onDecline: () => void;
}

export const ConsentScreen: React.FC<ConsentScreenProps> = ({
  lowerHeightMode,
  booking,
  t,
  onAgree,
  onDecline,
}) => {
  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-8' : 'justify-center'
      }`}
    >
      <div className="mx-auto w-full max-w-4xl rounded-3xl border border-[#cde3e2] bg-white/95 p-6 shadow-md sm:p-8">
        <div className="mb-6">
          {booking && (
            <p className="mb-1 text-sm font-extrabold text-[#006564]">
              {t.consentWelcomeBooking(booking.code)}
            </p>
          )}
          <h1 className="text-balance text-3xl font-extrabold tracking-tight text-[#082424] sm:text-4xl">
            {t.consentTitle}
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-[#d9eceb] bg-[#f3f9f8] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#006564] shadow-xs">
              <CameraOff className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-lg font-extrabold leading-snug text-[#082424]">
              {t.consentPoint1Title}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 rounded-2xl border border-[#d9eceb] bg-[#f3f9f8] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#006564] shadow-xs">
              <Printer className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-lg font-extrabold leading-snug text-[#082424]">
              {t.consentPoint2Title}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 rounded-2xl border border-[#d9eceb] bg-[#f3f9f8] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#006564] shadow-xs">
              <Trash2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-lg font-extrabold leading-snug text-[#082424]">
              {t.consentPoint3Title}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onDecline}
            className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-6 py-3.5 text-lg font-bold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#006564]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            <span>{t.consentNoThanks}</span>
          </button>

          <button
            type="button"
            onClick={onAgree}
            className="flex min-h-[72px] flex-1 items-center justify-center gap-3 rounded-2xl bg-[#006564] px-8 py-4 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d] sm:max-w-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082424]"
          >
            <span>{t.consentAgreeStart}</span>
            <ArrowRight className="h-6 w-6 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
