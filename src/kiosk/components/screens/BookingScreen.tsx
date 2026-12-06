import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Delete, QrCode, Sparkles } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { BookingInfo } from '../../types/kiosk';

interface BookingScreenProps {
  lowerHeightMode: boolean;
  t: KioskTranslations;
  onConfirmBooking: (info: BookingInfo) => void;
  onBack: () => void;
}

const KEYPAD_KEYS = ['C', 'X', '2', '0', '6', '1', '3', '4', '5', '7', '8', '9'];

export const BookingScreen: React.FC<BookingScreenProps> = ({
  lowerHeightMode,
  t,
  onConfirmBooking,
  onBack,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const handleKeyPress = (char: string) => {
    setError(false);
    setCode((prev) => (prev.length < 8 ? prev + char : prev));
  };

  const handleBackspace = () => {
    setError(false);
    setCode((prev) => prev.slice(0, -1));
  };

  const handleContinue = () => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setError(true);
      return;
    }
    onConfirmBooking({ code: clean });
  };

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-8' : 'justify-center'
      }`}
    >
      <div className="mx-auto w-full max-w-5xl rounded-3xl border border-[#cde3e2] bg-white/95 p-6 shadow-md sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-[#082424] sm:text-3xl">
            {t.bookingTitle}
          </h1>
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[50px] items-center gap-2 rounded-2xl border border-[#cde3e2] bg-[#f3f9f8] px-5 py-2.5 text-base font-bold text-[#082424] transition-colors hover:bg-[#e6f3f2]"
          >
            <ArrowLeft className="h-5 w-5 text-[#006564]" aria-hidden="true" />
            <span>{t.bookingBackToWalkUp}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-12">
          {/* QR Scan box */}
          <div className="flex flex-col items-center justify-between rounded-2xl border-2 border-dashed border-[#9cc9c7] bg-[#f3f9f8] p-5 text-center md:col-span-5">
            <div className="my-auto flex flex-col items-center">
              <div className="mb-3 flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-[#006564] bg-white shadow-sm">
                <QrCode className="h-16 w-16 text-[#006564]" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-extrabold text-[#082424]">{t.bookingQrTitle}</h2>
            </div>

            <button
              type="button"
              onClick={() => onConfirmBooking({ code: 'CX889' })}
              className="mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#006564] px-4 py-3 text-base font-bold text-white shadow-sm transition-transform active:scale-[0.98] hover:bg-[#004e4d]"
            >
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>{t.bookingSimulateQr}</span>
            </button>
          </div>

          {/* Touch keypad entry */}
          <div className="flex flex-col justify-between md:col-span-7">
            <div>
              <div className="flex items-center gap-2">
                <input
                  id="booking-code-input"
                  type="text"
                  aria-label={t.bookingCodePlaceholder}
                  value={code}
                  onChange={(e) => {
                    setError(false);
                    setCode(e.target.value.toUpperCase().slice(0, 8));
                  }}
                  placeholder={t.bookingCodePlaceholder}
                  className="font-mono-tabular min-h-[56px] w-full rounded-2xl border-2 border-[#cde3e2] bg-[#f3f9f8] px-4 text-2xl font-bold tracking-widest text-[#082424] placeholder:text-base placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#006564] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Backspace"
                  className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border border-[#cde3e2] bg-slate-100 text-[#082424] hover:bg-slate-200"
                >
                  <Delete className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              {error && (
                <p className="mt-1.5 text-sm font-bold text-rose-700">{t.bookingErrorEmpty}</p>
              )}

              <div className="mt-3 grid grid-cols-6 gap-2">
                {KEYPAD_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeyPress(key)}
                    className="font-mono-tabular flex min-h-[48px] items-center justify-center rounded-xl border border-[#cde3e2] bg-[#f3f9f8] text-lg font-bold text-[#082424] transition-colors active:scale-95 hover:bg-[#e6f3f2]"
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setError(false);
                  setCode('CX2026');
                }}
                className="min-h-[48px] rounded-xl px-3 text-sm font-bold text-[#006564] underline underline-offset-4 hover:text-[#004e4d]"
              >
                {t.bookingQuickDemo}
              </button>

              <button
                type="button"
                onClick={handleContinue}
                className="flex min-h-[60px] min-w-[190px] items-center justify-center gap-2 rounded-2xl bg-[#006564] px-7 py-3.5 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d]"
              >
                <span>{t.bookingConfirm}</span>
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
