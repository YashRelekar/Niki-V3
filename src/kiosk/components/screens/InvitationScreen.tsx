import React, { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { KioskTranslations } from '../../i18n/translations';
import { capturePhotoFromVideoOrDemo } from '../../utils/cameraPreview';
import { LiveCameraPreview } from '../LiveCameraPreview';
import { NikiMascot } from '../NikiMascot';

interface InvitationScreenProps {
  lowerHeightMode: boolean;
  cameraSource: 'auto' | 'demo';
  onToggleCameraSource: () => void;
  t: KioskTranslations;
  speak: (text: string) => void;
  onFirstPhotoCaptured: (dataUrl: string) => void;
  onCancel: () => void;
  isGhost?: boolean;
}

export const InvitationScreen: React.FC<InvitationScreenProps> = ({
  lowerHeightMode,
  cameraSource,
  onToggleCameraSource,
  t,
  speak,
  onFirstPhotoCaptured,
  onCancel,
  isGhost = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = window.setTimeout(() => {
        setCountdown((c) => (c !== null ? c - 1 : null));
      }, 950);
      return () => window.clearTimeout(timer);
    }

    speak(t.inviteSmileSpeak);
    setFlash(true);
    const dataUrl = capturePhotoFromVideoOrDemo(videoRef.current, 1);

    const flashTimer = window.setTimeout(() => {
      setFlash(false);
      onFirstPhotoCaptured(dataUrl);
    }, 320);

    return () => window.clearTimeout(flashTimer);
  }, [countdown, onFirstPhotoCaptured, speak, t.inviteSmileSpeak]);

  const handleStartCountdown = () => {
    if (countdown !== null) return;
    speak(t.inviteVoiceSpeak);
    setCountdown(3);
  };

  return (
    <div
      className={`flex h-full w-full flex-col px-6 py-4 sm:px-10 ${
        lowerHeightMode ? 'justify-end pb-7' : 'justify-center'
      }`}
    >
      <div className="mx-auto grid h-full max-h-[580px] w-full max-w-6xl grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="min-h-[260px] lg:col-span-7">
          <LiveCameraPreview
            videoRef={videoRef}
            cameraSource={cameraSource}
            onToggleSource={onToggleCameraSource}
            showFramingGuide={true}
            countdownValue={countdown !== null && countdown > 0 ? countdown : null}
            flashActive={flash}
            disableWebcam={isGhost}
            t={t}
          />
        </div>

        <div
          className={`flex flex-col justify-between rounded-3xl border border-[#cde3e2] bg-white/95 p-6 shadow-md lg:col-span-5 ${
            lowerHeightMode ? 'order-last' : ''
          }`}
        >
          <div className="my-auto flex items-center gap-4">
            <NikiMascot
              mood={countdown !== null ? 'countdown' : 'awake'}
              size="md"
              countdownValue={countdown !== null && countdown > 0 ? countdown : null}
            />
            <div>
              <h1 className="text-2xl font-extrabold leading-tight text-[#082424] sm:text-3xl">
                {t.inviteTitle}
              </h1>
              <p className="mt-1.5 text-base font-medium text-slate-600">
                {t.inviteSubtitle}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              disabled={countdown !== null}
              onClick={handleStartCountdown}
              className="flex min-h-[76px] w-full items-center justify-center gap-3 rounded-2xl bg-[#006564] px-6 py-4 text-xl font-extrabold text-white shadow-md transition-transform active:scale-[0.98] hover:bg-[#004e4d] disabled:cursor-wait disabled:opacity-80"
            >
              <Camera className="h-7 w-7 shrink-0" aria-hidden="true" />
              <span>
                {countdown !== null && countdown > 0
                  ? `${countdown}…`
                  : t.inviteStartCountdown}
              </span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-base font-bold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
              <span>{t.inviteCancel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
