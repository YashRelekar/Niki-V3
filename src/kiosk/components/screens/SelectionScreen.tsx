import React from 'react';
import { Award, Check, Printer, RotateCcw } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { CapturedPhoto } from '../../types/kiosk';
import { CathayBrushwing } from '../CathayBrushwing';

interface SelectionScreenProps {
  lowerHeightMode: boolean;
  photos: CapturedPhoto[];
  selectedPhotoId: string | null;
  onSelectPhoto: (id: string) => void;
  onRetake: () => void;
  onPrintSelected: () => void;
  t: KioskTranslations;
}

export const SelectionScreen: React.FC<SelectionScreenProps> = ({
  lowerHeightMode,
  photos,
  selectedPhotoId,
  onSelectPhoto,
  onRetake,
  onPrintSelected,
  t,
}) => {
  const displayPhotos = photos.slice(0, 3);
  const activeId =
    selectedPhotoId && displayPhotos.some((p) => p.id === selectedPhotoId)
      ? selectedPhotoId
      : displayPhotos.find((p) => p.recommended)?.id ?? displayPhotos[0]?.id ?? null;

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-7' : 'justify-center'
      }`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 rounded-3xl border border-[#cde3e2] bg-white/95 p-6 shadow-md">
        <h1 className="text-2xl font-extrabold text-[#082424] sm:text-3xl">
          {t.selectionTitle}
        </h1>

        <div
          className={`grid gap-5 ${
            displayPhotos.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
          }`}
        >
          {displayPhotos.map((photo, index) => {
            const isSelected = photo.id === activeId;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onSelectPhoto(photo.id)}
                aria-pressed={isSelected}
                className={`group relative flex flex-col rounded-2xl border-4 p-3 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#006564] ${
                  isSelected
                    ? 'scale-[1.02] border-[#006564] bg-[#f3f9f8] shadow-xl ring-4 ring-[#006564]/20'
                    : 'border-slate-200 bg-white hover:border-[#9cc9c7] hover:bg-[#f3f9f8]/50'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100">
                  <img
                    src={photo.dataUrl}
                    alt={photo.label}
                    className="h-full w-full object-cover"
                  />

                  {photo.recommended && (
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-[#006564] px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
                      <Award className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      <span>{t.selectionRecommended}</span>
                    </span>
                  )}

                  <span
                    className={`absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                      isSelected
                        ? 'border-white bg-[#006564] text-white shadow-md'
                        : 'border-white/90 bg-black/30 text-transparent'
                    }`}
                  >
                    <Check className="h-6 w-6 stroke-[3]" aria-hidden="true" />
                  </span>
                </div>

                {/* Polaroid frame footer with subtle Cathay Brushwing */}
                <div className="mt-3 flex items-center justify-between px-1">
                  <span className="flex items-center gap-2 text-lg font-extrabold text-[#082424]">
                    <CathayBrushwing className="h-4 w-5 text-[#006564]" />
                    <span>{t.capturePhotoLabel(index + 1)}</span>
                  </span>
                  <span
                    className={`text-sm font-extrabold ${
                      isSelected ? 'text-[#006564]' : 'text-slate-400'
                    }`}
                  >
                    {isSelected ? t.selectionSelected : ''}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onRetake}
            className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border-2 border-[#cde3e2] bg-[#f3f9f8] px-6 py-3 text-lg font-bold text-[#082424] transition-colors hover:bg-[#e6f3f2]"
          >
            <RotateCcw className="h-5 w-5 text-[#006564]" aria-hidden="true" />
            <span>{t.selectionRetake}</span>
          </button>

          <button
            type="button"
            disabled={!activeId}
            onClick={onPrintSelected}
            className="flex min-h-[72px] flex-1 items-center justify-center gap-3 rounded-2xl bg-[#006564] px-8 py-4 text-2xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d] sm:max-w-md disabled:opacity-50"
          >
            <Printer className="h-7 w-7" aria-hidden="true" />
            <span>{t.selectionPrintThis}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
