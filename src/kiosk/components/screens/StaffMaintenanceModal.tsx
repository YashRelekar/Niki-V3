import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Delete,
  Lock,
  Printer,
  RefreshCw,
  Shield,
  Wrench,
  X,
} from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { HardwareState, ScreenId } from '../../types/kiosk';

interface StaffMaintenanceModalProps {
  open: boolean;
  hardware: HardwareState;
  t: KioskTranslations;
  onRefillPaper: () => void;
  onClearJam: () => void;
  onResetCamera: () => void;
  onSimulateFault: (screen: ScreenId) => void;
  onClose: () => void;
}

const PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const StaffMaintenanceModal: React.FC<StaffMaintenanceModalProps> = ({
  open,
  hardware,
  t,
  onRefillPaper,
  onClearJam,
  onResetCamera,
  onSimulateFault,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [wrongPin, setWrongPin] = useState(false);

  if (!open) return null;

  const handleDigit = (d: string) => {
    setWrongPin(false);
    setPin((prev) => (prev.length < 4 ? prev + d : prev));
  };

  const handleUnlock = () => {
    if (pin === '2026') {
      setUnlocked(true);
      setWrongPin(false);
    } else {
      setWrongPin(true);
    }
  };

  const handleClose = () => {
    setPin('');
    setUnlocked(false);
    setWrongPin(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1f3a]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.staffTitle}
    >
      <div className="w-full max-w-2xl rounded-3xl border border-slate-700 bg-[#0f2942] p-6 text-white shadow-2xl sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-700 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
              <Wrench className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold">{t.staffTitle}</h2>
              <p className="text-xs font-medium text-sky-200">
                Hidden airport operator console
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            aria-label={t.staffCancel}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {!unlocked ? (
          <div className="mx-auto max-w-sm">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-sky-200">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{t.staffPinPrompt}</span>
            </div>

            <div className="mb-3 flex items-center gap-2">
              <div className="font-mono-tabular flex min-h-[54px] flex-1 items-center justify-center rounded-2xl border border-slate-600 bg-[#0b1f3a] text-2xl font-bold tracking-[0.5em]">
                {pin.replace(/./g, '•') || '----'}
              </div>
              <button
                type="button"
                onClick={() => setPin((p) => p.slice(0, -1))}
                className="flex min-h-[54px] min-w-[54px] items-center justify-center rounded-2xl bg-white/10 hover:bg-white/20"
                aria-label="Backspace"
              >
                <Delete className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {wrongPin && (
              <p className="mb-3 text-center text-sm font-bold text-amber-300">
                {t.staffWrongPin}
              </p>
            )}

            <div className="grid grid-cols-5 gap-2">
              {PIN_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleDigit(k)}
                  className="font-mono-tabular min-h-[48px] rounded-xl bg-white/10 text-lg font-bold hover:bg-white/20"
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[50px] flex-1 rounded-2xl border border-slate-600 bg-transparent px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/10"
              >
                {t.staffCancel}
              </button>
              <button
                type="button"
                onClick={handleUnlock}
                className="min-h-[50px] flex-1 rounded-2xl bg-[#0284c7] px-4 py-2.5 text-base font-extrabold text-white hover:bg-[#0369a1]"
              >
                {t.staffUnlock}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Hardware Diagnostics Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-700 bg-[#0b1f3a] p-4">
                <span className="text-xs font-semibold text-sky-300">
                  {t.staffPaperRemaining}
                </span>
                <p className="font-mono-tabular mt-1 text-2xl font-extrabold">
                  {hardware.paperRemaining} / 50
                </p>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-[#0b1f3a] p-4">
                <span className="text-xs font-semibold text-sky-300">Printer Module</span>
                <p className="mt-1 flex items-center gap-1.5 text-lg font-bold">
                  <CheckCircle2
                    className={`h-5 w-5 ${
                      hardware.printerStatus === 'ok' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{hardware.printerStatus.toUpperCase()}</span>
                </p>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-[#0b1f3a] p-4">
                <span className="text-xs font-semibold text-sky-300">Camera & Privacy</span>
                <p className="mt-1 flex items-center gap-1.5 text-lg font-bold">
                  <Shield className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                  <span>{hardware.cameraStatus.toUpperCase()} · 0 stored</span>
                </p>
              </div>
            </div>

            {/* Maintenance Actions */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={onRefillPaper}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 py-3 text-sm font-extrabold text-white hover:bg-sky-500"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{t.staffRefillPaper}</span>
              </button>

              <button
                type="button"
                onClick={onClearJam}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#006564] px-4 py-3 text-sm font-extrabold text-white hover:bg-emerald-700"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{t.staffClearJam}</span>
              </button>

              <button
                type="button"
                onClick={onResetCamera}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-slate-700 px-4 py-3 text-sm font-extrabold text-white hover:bg-slate-600"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{t.staffResetCamera}</span>
              </button>
            </div>

            {/* Trigger error screens for verification */}
            <div className="rounded-2xl border border-slate-700 bg-[#0b1f3a]/70 p-4">
              <p className="mb-2.5 text-xs font-bold text-sky-200">
                Test Passenger Error Screens
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSimulateFault('error_jam');
                    handleClose();
                  }}
                  className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                >
                  Trigger Printer Jam
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSimulateFault('error_paper');
                    handleClose();
                  }}
                  className="rounded-xl border border-sky-400/50 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-200 hover:bg-sky-500/25"
                >
                  Trigger Out of Paper
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSimulateFault('error_camera');
                    handleClose();
                  }}
                  className="rounded-xl border border-rose-400/50 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                >
                  Trigger Camera Fault
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-white px-6 py-3 text-base font-extrabold text-[#0b1f3a] hover:bg-sky-50"
            >
              {t.staffExit}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
