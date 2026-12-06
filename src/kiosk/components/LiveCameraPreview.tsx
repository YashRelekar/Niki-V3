import React, { useEffect, useState } from 'react';
import { Camera, Users } from 'lucide-react';
import { KioskTranslations } from '../i18n/translations';

interface LiveCameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraSource: 'auto' | 'demo';
  onToggleSource: () => void;
  showFramingGuide?: boolean;
  countdownValue?: number | null;
  flashActive?: boolean;
  cameraFault?: boolean;
  disableWebcam?: boolean;
  t: KioskTranslations;
}

export const LiveCameraPreview: React.FC<LiveCameraPreviewProps> = ({
  videoRef,
  cameraSource,
  onToggleSource,
  showFramingGuide = true,
  countdownValue = null,
  flashActive = false,
  cameraFault = false,
  disableWebcam = false,
  t,
}) => {
  const [hasLiveStream, setHasLiveStream] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;

    if (disableWebcam || cameraFault || cameraSource === 'demo') {
      setHasLiveStream(false);
      return;
    }

    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      navigator.mediaDevices.getUserMedia
    ) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } })
        .then((mediaStream) => {
          if (cancelled) {
            mediaStream.getTracks().forEach((track) => track.stop());
            return;
          }
          stream = mediaStream;
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
            videoRef.current.play().catch(() => {});
          }
          setHasLiveStream(true);
        })
        .catch(() => {
          if (!cancelled) setHasLiveStream(false);
        });
    } else {
      setHasLiveStream(false);
    }

    return () => {
      cancelled = true;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [disableWebcam, cameraFault, cameraSource, videoRef]);

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-3xl border-4 bg-[#0b1f3a] shadow-lg transition-all duration-150 ${
        countdownValue !== null
          ? 'border-amber-400 ring-8 ring-amber-300/60'
          : 'border-white'
      }`}
    >
      {/* Live webcam stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`h-full w-full -scale-x-100 object-cover ${
          hasLiveStream && cameraSource === 'auto' ? 'block' : 'hidden'
        }`}
      />

      {/* Friendly illustrated airport camera preview fallback when webcam is unavailable or demo mode is active */}
      {(!hasLiveStream || cameraSource === 'demo') && (
        <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-slate-200">
          {/* Terminal window lines */}
          <svg
            viewBox="0 0 800 500"
            className="absolute inset-0 h-full w-full object-cover"
            aria-hidden="true"
          >
            <g stroke="#94a3b8" strokeOpacity="0.35" strokeWidth="4">
              <line x1="160" y1="0" x2="160" y2="340" />
              <line x1="360" y1="0" x2="360" y2="340" />
              <line x1="560" y1="0" x2="560" y2="340" />
              <line x1="0" y1="340" x2="800" y2="340" />
            </g>
            {/* Distant plane outside window */}
            <path d="M560 95 L635 80 L618 106 Z" fill="#0284c7" opacity="0.85" />
            {/* Clouds */}
            <g fill="#ffffff" opacity="0.85">
              <circle cx="190" cy="115" r="32" />
              <circle cx="225" cy="108" r="38" />
              <circle cx="265" cy="118" r="28" />
            </g>
            {/* Friendly travelers posing */}
            <g transform="translate(335, 315)">
              <rect x="-52" y="-15" width="104" height="145" rx="30" fill="#006564" />
              <circle cx="0" cy="-62" r="40" fill="#fbd3b6" />
              <path d="M-40 -72 A40 40 0 0 1 40 -72 Z" fill="#1e293b" />
              <circle cx="-13" cy="-62" r="4" fill="#0f172a" />
              <circle cx="13" cy="-62" r="4" fill="#0f172a" />
              <path
                d="M-12 -49 Q0 -38 12 -49"
                stroke="#0f172a"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </g>
            <g transform="translate(465, 355)">
              <rect x="-40" y="-10" width="80" height="115" rx="24" fill="#0284c7" />
              <circle cx="0" cy="-46" r="32" fill="#fde0c8" />
              <path d="M-32 -54 A32 32 0 0 1 32 -54 Z" fill="#334155" />
              <circle cx="-10" cy="-46" r="3.5" fill="#0f172a" />
              <circle cx="10" cy="-46" r="3.5" fill="#0f172a" />
              <path
                d="M-10 -35 Q0 -26 10 -35"
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </svg>
        </div>
      )}

      {/* Framing guide overlay for groups & families */}
      {showFramingGuide && (
        <div className="pointer-events-none absolute inset-5 flex flex-col justify-between rounded-2xl border-2 border-dashed border-white/75 p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1f3a]/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
              <Users className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              {t.inviteFrameHint}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/90 px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-white" />
              {t.cameraOnBadge}
            </span>
          </div>

          {/* Corner brackets */}
          <div className="mx-auto my-auto h-36 w-56 rounded-3xl border-2 border-white/60 sm:h-44 sm:w-72" />

          <div className="h-4" />
        </div>
      )}

      {/* Big 3-2-1 Countdown & LED visual ring */}
      {countdownValue !== null && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0b1f3a]/35 backdrop-blur-[2px]">
          <div className="flex h-36 w-36 items-center justify-center rounded-full border-8 border-amber-300 bg-[#0b1f3a]/90 text-white shadow-2xl">
            <span className="font-mono-tabular text-7xl font-extrabold">
              {countdownValue}
            </span>
          </div>
        </div>
      )}

      {/* Camera shutter flash */}
      {flashActive && (
        <div className="pointer-events-none absolute inset-0 bg-white opacity-90 transition-opacity duration-150" />
      )}

      {/* Source switch button (bottom-right, unobtrusive, >=44px tap target) */}
      <button
        type="button"
        onClick={onToggleSource}
        className="absolute bottom-3 right-3 z-10 flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white/90 px-3.5 py-2 text-xs font-bold text-[#0b1f3a] shadow-md backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-sky-700"
      >
        <Camera className="h-4 w-4 text-sky-700" aria-hidden="true" />
        <span>{cameraSource === 'demo' ? t.inviteLiveToggle : t.inviteDemoToggle}</span>
      </button>
    </div>
  );
};
