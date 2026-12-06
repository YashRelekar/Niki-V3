import React from 'react';
import { CameraOff, FileWarning, Home, Printer, UserCheck } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { NikiMascot } from '../NikiMascot';

interface ErrorScreenProps {
  type: 'jam' | 'paper' | 'camera';
  lowerHeightMode: boolean;
  t: KioskTranslations;
  onReturnHome: () => void;
}

export const ErrorScreen: React.FC<ErrorScreenProps> = ({
  type,
  lowerHeightMode,
  t,
  onReturnHome,
}) => {
  const config = {
    jam: {
      icon: Printer,
      title: t.errorJamTitle,
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    },
    paper: {
      icon: FileWarning,
      title: t.errorPaperTitle,
      badgeColor: 'bg-[#e6f3f2] text-[#006564] border-[#b9d9d7]',
    },
    camera: {
      icon: CameraOff,
      title: t.errorCameraTitle,
      badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    },
  }[type];

  const Icon = config.icon;

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-8' : 'justify-center'
      }`}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center rounded-3xl border border-[#cde3e2] bg-white/95 p-7 text-center shadow-md sm:p-9">
        <div className="mb-4 flex items-center gap-4">
          <NikiMascot mood="oops" size="md" />
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 ${config.badgeColor}`}
          >
            <Icon className="h-9 w-9" aria-hidden="true" />
          </div>
        </div>

        <h1 className="text-balance text-3xl font-extrabold text-[#082424] sm:text-4xl">
          {config.title}
        </h1>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 px-6 py-4 text-left">
          <UserCheck className="h-7 w-7 shrink-0 text-amber-800" aria-hidden="true" />
          <span className="text-xl font-extrabold text-[#082424]">{t.errorAskStaff}</span>
        </div>

        <button
          type="button"
          onClick={onReturnHome}
          className="mt-6 flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl bg-[#006564] px-7 py-3.5 text-lg font-extrabold text-white transition-colors hover:bg-[#004e4d]"
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>{t.errorBackHome}</span>
        </button>
      </div>
    </div>
  );
};
