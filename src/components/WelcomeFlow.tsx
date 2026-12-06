import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  Delete,
  Printer,
  QrCode,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ScrambleText } from './ScrambleText';

/**
 * Welcome-flow gates inserted between presence detection and the invite:
 * WelcomeChoiceView (walk-up vs booking) → BookingView (code keypad) →
 * ConsentView (the "How we use your photo" info card).
 *
 * All three follow the kiosk design system: solid Cathay-teal stage, white
 * cards, teal primary CTAs, k-enter choreography, scramble headline.
 */

/* ── 1. Choice: walk-up or booking ── */

export const WelcomeChoiceView: React.FC<{
  onStart: () => void;
  onBooking: () => void;
}> = ({ onStart, onBooking }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 select-none">
      <h1 className="font-bold leading-tight drop-shadow-md text-3xl sm:text-4xl md:text-5xl lg:text-6xl k-enter">
        <ScrambleText text="Welcome, flyer!" />
      </h1>
      <p className="mt-4 font-normal text-white/90 text-xl sm:text-2xl md:text-3xl k-enter k-d2">
        <ScrambleText text="How would you like to board?" delay={140} />
      </p>

      <div className="mt-10 w-full max-w-md flex flex-col gap-4 k-enter k-d3">
        {/* Primary: walk-up */}
        <button
          onClick={onStart}
          className="flex min-h-[72px] w-full items-center justify-between gap-4 rounded-2xl bg-white px-7 py-4 text-left text-[#006564] shadow-2xl transition-transform active:scale-[0.98] hover:bg-white/95"
        >
          <span className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#006564]/10">
              <Camera className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-xl font-extrabold">Start</span>
              <span className="block text-sm font-semibold text-[#006564]/70">
                Free souvenir photo · No app needed
              </span>
            </span>
          </span>
          <ArrowRight className="h-6 w-6 shrink-0 stroke-[2.5]" />
        </button>

        {/* Secondary: booking code */}
        <button
          onClick={onBooking}
          className="flex min-h-[60px] w-full items-center justify-between gap-4 rounded-2xl bg-[#013030] border border-teal-800/80 px-7 py-3.5 text-left text-teal-100 shadow-lg transition-transform active:scale-[0.98] hover:bg-[#02403c]"
        >
          <span className="flex items-center gap-4">
            <QrCode className="h-6 w-6 text-teal-300 shrink-0" />
            <span className="text-lg font-bold">I have a booking</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 opacity-70" />
        </button>
      </div>
    </div>
  );
};

/* ── 2. Booking code entry ── */

const KEYPAD_KEYS = ['C', 'X', '2', '0', '6', '1', '3', '4', '5', '7', '8', '9'];

export const BookingView: React.FC<{
  onConfirm: (code: string) => void;
  onBack: () => void;
}> = ({ onConfirm, onBack }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const press = (char: string) => {
    setError(false);
    setCode((prev) => (prev.length < 8 ? prev + char : prev));
  };

  const confirm = () => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setError(true);
      return;
    }
    onConfirm(clean);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-5 py-6 select-none overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl bg-white/95 p-6 sm:p-8 shadow-2xl k-enter">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#013030]">
            <ScrambleText text="Cathay Booking" />
          </h1>
          <button
            onClick={onBack}
            className="flex min-h-[50px] items-center gap-2 rounded-2xl border border-teal-800/30 bg-[#f3f9f8] px-5 py-2.5 text-base font-bold text-[#013030] transition-colors hover:bg-[#e6f3f2]"
          >
            <ArrowLeft className="h-5 w-5 text-[#006564]" />
            <span>Back</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* QR panel */}
          <div className="flex flex-col items-center justify-between rounded-2xl border-2 border-dashed border-teal-700/40 bg-[#f3f9f8] p-5 text-center md:col-span-5">
            <div className="my-auto flex flex-col items-center">
              <div className="mb-3 flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-[#006564] bg-white shadow-sm">
                <QrCode className="h-16 w-16 text-[#006564]" />
              </div>
              <h2 className="text-lg font-extrabold text-[#013030]">
                Scan app QR
              </h2>
            </div>
            <button
              onClick={() => onConfirm('CX2026')}
              className="mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#006564] px-4 py-3 text-base font-bold text-white shadow-sm transition-transform active:scale-[0.98] hover:bg-[#005554]"
            >
              <Sparkles className="h-5 w-5" />
              <span>Try demo code</span>
            </button>
          </div>

          {/* Keypad panel */}
          <div className="flex flex-col md:col-span-7">
            <input
              type="text"
              aria-label="Booking code"
              value={code}
              onChange={(e) => {
                setError(false);
                setCode(e.target.value.toUpperCase().slice(0, 8));
              }}
              placeholder="Code (e.g. CX2026)"
              className={`font-mono-tabular min-h-[56px] w-full rounded-2xl border-2 px-4 text-2xl font-bold tracking-widest text-[#013030] placeholder:text-base placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none ${
                error
                  ? 'border-red-400 bg-red-50'
                  : 'border-teal-800/30 bg-[#f3f9f8] focus:border-[#006564] focus:bg-white'
              }`}
            />
            {error && (
              <p className="mt-1.5 text-sm font-bold text-red-600">
                Enter a code or scan QR.
              </p>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {KEYPAD_KEYS.map((k) => (
                <button
                  key={k}
                  onClick={() => press(k)}
                  className="min-h-[56px] rounded-2xl border border-teal-800/20 bg-[#f3f9f8] font-mono-tabular text-xl font-bold text-[#013030] transition-transform active:scale-95 hover:bg-[#e6f3f2]"
                >
                  {k}
                </button>
              ))}
              <button
                onClick={() => {
                  setError(false);
                  setCode((prev) => prev.slice(0, -1));
                }}
                aria-label="Backspace"
                className="min-h-[56px] rounded-2xl border border-teal-800/20 bg-[#f3f9f8] flex items-center justify-center transition-transform active:scale-95 hover:bg-[#e6f3f2]"
              >
                <Delete className="h-5 w-5 text-[#006564]" />
              </button>
            </div>

            <button
              onClick={confirm}
              className="mt-4 flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl bg-[#006564] px-8 py-4 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#005554]"
            >
              <span>Continue</span>
              <ArrowRight className="h-6 w-6 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── 3. "How we use your photo" consent info card ── */

export const ConsentView: React.FC<{
  bookingCode: string | null;
  onAgree: () => void;
  onDecline: () => void;
}> = ({ bookingCode, onAgree, onDecline }) => {
  const points = [
    {
      icon: CameraOff,
      title: 'Camera stays off',
      desc: 'It only turns on when you tap Start',
    },
    {
      icon: Printer,
      title: 'Only for your print',
      desc: 'We never save or share your photo',
    },
    {
      icon: Trash2,
      title: 'Deleted after printing',
      desc: 'Nothing stays on Niki Jr',
    },
  ];

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-6 py-8 select-none">
      {/* Fixed width (~18% narrower than before) so the title no longer sets the
          card's width and leaves space on its right; the full-width buttons
          define the right edge. Equal padding on all four sides. */}
      <div className="w-[26rem] max-w-full rounded-3xl bg-white/95 p-7 md:w-[32rem] md:p-8 shadow-2xl k-enter text-left">
        <div className="mb-8">
          {bookingCode && (
            <p className="mb-1 text-sm font-extrabold text-[#006564]">
              Booking {bookingCode}
            </p>
          )}
          <h1 className="text-balance text-[1.75rem] font-extrabold tracking-tight text-[#013030] md:text-4xl">
            <ScrambleText text="How we use your photo" />
          </h1>
        </div>

        {/* Plain information list — deliberately not tile-like or interactive */}
        <ul role="list" className="flex flex-col gap-5">
          {points.map((p, i) => (
            <li
              key={p.title}
              className={`flex items-start gap-4 k-enter k-d${i + 1}`}
            >
              {/* Icon box is exactly one heading line tall (h-7 = leading-7),
                  so the icon is centred on the subheading, not between lines. */}
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center text-[#006564]"
              >
                <p.icon className="h-6.5 w-6.5" />
              </span>
              <span className="flex flex-col">
                <span className="text-xl font-extrabold leading-7 text-[#013030]">
                  {p.title}
                </span>
                <span className="mt-1 text-[15px] font-semibold leading-snug text-slate-500 md:text-base">
                  {p.desc}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-2.5 k-enter k-d3">
          <button
            onClick={onAgree}
            className="flex min-h-[62px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#006564] px-6 py-3.5 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#005554] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#006564]/40"
          >
            <span>Start</span>
            <ArrowRight aria-hidden="true" className="h-6 w-6 shrink-0" />
          </button>
          <button
            type="button"
            onClick={onDecline}
            className="flex min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-slate-300 bg-white px-6 py-3 text-lg font-bold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006564] focus-visible:ring-offset-2"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Small shared piece: checked state row (kept for future use) ── */

export const ConsentCheckRow: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex items-center gap-2 text-sm font-semibold text-[#013030]/80">
    <Check className="h-4 w-4 text-[#006564]" />
    <span>{label}</span>
  </div>
);
