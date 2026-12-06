import React, { useRef, useState } from 'react';
import { ArrowRight, Camera, RotateCcw } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { CapturedPhoto } from '../../types/kiosk';
import { capturePhotoFromVideoOrDemo } from '../../utils/cameraPreview';
import { LiveCameraPreview } from '../LiveCameraPreview';

interface CaptureScreenProps {
  lowerHeightMode: boolean;
  cameraSource: 'auto' | 'demo';
  onToggleCameraSource: () => void;
  photos: CapturedPhoto[];
  onAddPhoto: (photo: CapturedPhoto) => void;
  onRetakeLast: () => void;
  onProceedToSelect: () => void;
  t: KioskTranslations;
  isGhost?: boolean;
}

const MAX_PHOTOS = 3;

export const CaptureScreen: React.FC<CaptureScreenProps> = ({
  lowerHeightMode,
  cameraSource,
  onToggleCameraSource,
  photos,
  onAddPhoto,
  onRetakeLast,
  onProceedToSelect,
  t,
  isGhost = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);

  const remaining = Math.max(0, MAX_PHOTOS - photos.length);
  const canProceed = photos.length >= 2;

  const triggerSnap = () => {
    if (countdown !== null || photos.length >= MAX_PHOTOS) return;
    setCountdown(2);

    window.setTimeout(() => setCountdown(1), 650);
    window.setTimeout(() => {
      setCountdown(null);
      setFlash(true);
      const nextNum = photos.length + 1;
      const dataUrl = capturePhotoFromVideoOrDemo(videoRef.current, nextNum);
      onAddPhoto({
        id: `photo-${Date.now()}-${nextNum}`,
        dataUrl,
        label: t.capturePhotoLabel(nextNum),
        takenAt: Date.now(),
        recommended: nextNum === 2,
      });
      window.setTimeout(() => setFlash(false), 200);
    }, 1300);
  };

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-7' : 'justify-center'
      }`}
    >
      <div className="mx-auto grid h-full max-h-[580px] w-full max-w-6xl grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="min-h-[250px] lg:col-span-7">
          <LiveCameraPreview
            videoRef={videoRef}
            cameraSource={cameraSource}
            onToggleSource={onToggleCameraSource}
            showFramingGuide={true}
            countdownValue={countdown}
            flashActive={flash}
            disableWebcam={isGhost}
            t={t}
          />
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#cde3e2] bg-white/95 p-5 shadow-md lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-2xl font-extrabold text-[#082424]">{t.captureTitle}</h1>
              <span className="font-mono-tabular rounded-xl bg-[#e6f3f2] px-3 py-1.5 text-sm font-extrabold text-[#006564]">
                {photos.length}/{MAX_PHOTOS}
              </span>
            </div>
            <p className="mt-1 text-lg font-bold text-[#006564]">
              {remaining > 0 ? t.captureRemaining(remaining) : t.captureAllDone}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => {
                const shot = photos[idx];
                return (
                  <div
                    key={idx}
                    className={`flex aspect-[4/4.5] flex-col overflow-hidden rounded-xl border-2 p-1.5 ${
                      shot
                        ? 'border-[#006564] bg-white shadow-sm'
                        : 'border-dashed border-[#9cc9c7] bg-[#f3f9f8]'
                    }`}
                  >
                    {shot ? (
                      <>
                        <img
                          src={shot.dataUrl}
                          alt={shot.label}
                          className="h-full w-full flex-1 rounded-lg object-cover"
                        />
                        <span className="mt-1 text-center text-[11px] font-bold text-[#082424]">
                          {t.capturePhotoLabel(idx + 1)}
                        </span>
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#7fb5b3]">
                        {idx + 1}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            {remaining > 0 ? (
              <button
                type="button"
                disabled={countdown !== null}
                onClick={triggerSnap}
                className="flex min-h-[70px] w-full items-center justify-center gap-3 rounded-2xl bg-[#006564] px-6 py-4 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d] disabled:opacity-75"
              >
                <Camera className="h-6 w-6" aria-hidden="true" />
                <span>
                  {countdown !== null ? `${countdown}…` : t.captureTakePhoto}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onProceedToSelect}
                className="flex min-h-[72px] w-full items-center justify-center gap-3 rounded-2xl bg-[#006564] px-6 py-4 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d]"
              >
                <span>{t.captureNextChoose}</span>
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={photos.length === 0 || countdown !== null}
                onClick={onRetakeLast}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#cde3e2] bg-[#f3f9f8] px-4 py-2.5 text-sm font-bold text-[#082424] transition-colors hover:bg-[#e6f3f2] disabled:opacity-45"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.captureRetakeLast}</span>
              </button>

              {remaining > 0 && (
                <button
                  type="button"
                  disabled={!canProceed}
                  onClick={onProceedToSelect}
                  className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#006564] bg-white px-4 py-2.5 text-sm font-extrabold text-[#006564] transition-colors hover:bg-[#f3f9f8] disabled:border-slate-200 disabled:text-slate-400"
                >
                  <span className="truncate">{t.captureAutoNext}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
