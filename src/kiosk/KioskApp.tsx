import { useCallback, useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { AirplaneTransition } from './components/AirplaneTransition';
import { KioskChrome } from './components/KioskChrome';
import { SkyBackdrop } from './components/SkyBackdrop';
import { BookingScreen } from './components/screens/BookingScreen';
import { CaptureScreen } from './components/screens/CaptureScreen';
import { ConsentScreen } from './components/screens/ConsentScreen';
import { ErrorScreen } from './components/screens/ErrorScreen';
import { FinishScreen } from './components/screens/FinishScreen';
import { IdleScreen } from './components/screens/IdleScreen';
import { InvitationScreen } from './components/screens/InvitationScreen';
import { PrintingScreen } from './components/screens/PrintingScreen';
import { SelectionScreen } from './components/screens/SelectionScreen';
import { StaffMaintenanceModal } from './components/screens/StaffMaintenanceModal';
import { useInactivityReset, useTapGuard } from './hooks/useTapGuard';
import { useVoiceCue } from './hooks/useVoiceCue';
import { TRANSLATIONS } from './i18n/translations';
import {
  BookingInfo,
  CapturedPhoto,
  HardwareState,
  KioskSettings,
  LanguageCode,
  ScreenId,
} from './types/kiosk';
import { capturePhotoFromVideoOrDemo } from './utils/cameraPreview';

interface OutgoingSnapshot {
  screen: ScreenId;
  booking: BookingInfo | null;
  photos: CapturedPhoto[];
  selectedPhotoId: string | null;
  wasCancelled: boolean;
}

export function KioskApp() {
  const [screen, setScreen] = useState<ScreenId>('idle');
  const [transitionKey, setTransitionKey] = useState(0);
  const [outgoing, setOutgoing] = useState<OutgoingSnapshot | null>(null);

  const [language, setLanguage] = useState<LanguageCode>('en');
  const [booking, setBooking] = useState<BookingInfo | null>(null);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [wasCancelled, setWasCancelled] = useState(false);

  const [staffOpen, setStaffOpen] = useState(false);

  const [settings, setSettings] = useState<KioskSettings>(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return {
      lowerHeightMode: false,
      reduceMotion: Boolean(prefersReduced),
      voiceCuesEnabled: true,
      cameraSource: 'auto',
    };
  });

  const [hardware, setHardware] = useState<HardwareState>({
    paperRemaining: 36,
    printerStatus: 'ok',
    cameraStatus: 'ok',
    sessionCount: 14,
  });

  const snapshotRef = useRef<OutgoingSnapshot>({
    screen,
    booking,
    photos,
    selectedPhotoId,
    wasCancelled,
  });
  snapshotRef.current = {
    screen,
    booking,
    photos,
    selectedPhotoId,
    wasCancelled,
  };

  const t = TRANSLATIONS[language];
  const tapGuard = useTapGuard(420);
  const { speak, stop: stopVoice } = useVoiceCue(settings.voiceCuesEnabled, language);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = (e: MediaQueryListEvent) => {
      setSettings((s) => ({ ...s, reduceMotion: e.matches }));
    };
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const navigateTo = useCallback((next: ScreenId) => {
    const current = snapshotRef.current;
    if (current.screen === next) return;
    setOutgoing(current);
    setTransitionKey((k) => k + 1);
    setScreen(next);
  }, []);

  const resetSessionToIdle = useCallback(() => {
    stopVoice();
    navigateTo('idle');
    setBooking(null);
    setPhotos([]);
    setSelectedPhotoId(null);
    setWasCancelled(false);
  }, [navigateTo, stopVoice]);

  const inactivityActive =
    !staffOpen &&
    screen !== 'idle' &&
    screen !== 'printing' &&
    screen !== 'finish';

  const { warningSeconds, bumpActivity } = useInactivityReset({
    active: inactivityActive,
    timeoutMs: 20000,
    warningDurationSec: 5,
    onReset: resetSessionToIdle,
  });

  const ensureSamplePhotos = useCallback((): CapturedPhoto[] => {
    const samples: CapturedPhoto[] = [1, 2, 3].map((num) => ({
      id: `demo-${Date.now()}-${num}`,
      dataUrl: capturePhotoFromVideoOrDemo(null, num),
      label: t.capturePhotoLabel(num),
      takenAt: Date.now(),
      recommended: num === 2,
    }));
    setPhotos(samples);
    setSelectedPhotoId(samples[1].id);
    return samples;
  }, [t]);

  const handleToggleSetting = (
    key: 'lowerHeightMode' | 'reduceMotion' | 'voiceCuesEnabled'
  ) => {
    bumpActivity();
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleStartFlow = tapGuard(() => {
    bumpActivity();
    if (hardware.cameraStatus === 'fault') {
      navigateTo('error_camera');
      return;
    }
    if (hardware.printerStatus === 'out_of_paper' || hardware.paperRemaining <= 0) {
      navigateTo('error_paper');
      return;
    }
    if (hardware.printerStatus === 'jam') {
      navigateTo('error_jam');
      return;
    }
    navigateTo('consent');
    setBooking(null);
    setPhotos([]);
    setSelectedPhotoId(null);
    setWasCancelled(false);
  });

  const renderScreen = (
    targetScreen: ScreenId,
    state: {
      booking: BookingInfo | null;
      photos: CapturedPhoto[];
      selectedPhotoId: string | null;
      wasCancelled: boolean;
    },
    isGhost = false
  ) => {
    const noop = () => {};
    const selectedPhoto =
      state.photos.find((p) => p.id === state.selectedPhotoId) ??
      state.photos.find((p) => p.recommended) ??
      state.photos[0] ??
      null;

    switch (targetScreen) {
      case 'idle':
        return (
          <IdleScreen
            lowerHeightMode={settings.lowerHeightMode}
            reduceMotion={settings.reduceMotion}
            t={t}
            onStartWalkUp={isGhost ? noop : handleStartFlow}
            onOpenBooking={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    navigateTo('booking');
                  })
            }
          />
        );
      case 'booking':
        return (
          <BookingScreen
            lowerHeightMode={settings.lowerHeightMode}
            t={t}
            onConfirmBooking={
              isGhost
                ? noop
                : tapGuard((info: BookingInfo) => {
                    bumpActivity();
                    setBooking(info);
                    navigateTo('consent');
                  })
            }
            onBack={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    navigateTo('idle');
                  })
            }
          />
        );
      case 'consent':
        return (
          <ConsentScreen
            lowerHeightMode={settings.lowerHeightMode}
            booking={state.booking}
            t={t}
            onAgree={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    if (hardware.cameraStatus === 'fault') {
                      navigateTo('error_camera');
                      return;
                    }
                    setPhotos([]);
                    setSelectedPhotoId(null);
                    navigateTo('invitation');
                  })
            }
            onDecline={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    navigateTo('finish');
                    setPhotos([]);
                    setSelectedPhotoId(null);
                    setWasCancelled(true);
                  })
            }
          />
        );
      case 'invitation':
        return (
          <InvitationScreen
            lowerHeightMode={settings.lowerHeightMode}
            cameraSource={settings.cameraSource}
            onToggleCameraSource={
              isGhost
                ? noop
                : () =>
                    setSettings((s) => ({
                      ...s,
                      cameraSource: s.cameraSource === 'auto' ? 'demo' : 'auto',
                    }))
            }
            t={t}
            speak={isGhost ? noop : speak}
            onFirstPhotoCaptured={
              isGhost
                ? noop
                : (dataUrl) => {
                    bumpActivity();
                    const first: CapturedPhoto = {
                      id: `photo-${Date.now()}-1`,
                      dataUrl,
                      label: t.capturePhotoLabel(1),
                      takenAt: Date.now(),
                      recommended: false,
                    };
                    setPhotos([first]);
                    navigateTo('capture');
                  }
            }
            onCancel={
              isGhost
                ? noop
                : tapGuard(() => {
                    stopVoice();
                    navigateTo('finish');
                    setPhotos([]);
                    setWasCancelled(true);
                  })
            }
            isGhost={isGhost}
          />
        );
      case 'capture':
        return (
          <CaptureScreen
            lowerHeightMode={settings.lowerHeightMode}
            cameraSource={settings.cameraSource}
            onToggleCameraSource={
              isGhost
                ? noop
                : () =>
                    setSettings((s) => ({
                      ...s,
                      cameraSource: s.cameraSource === 'auto' ? 'demo' : 'auto',
                    }))
            }
            photos={state.photos}
            onAddPhoto={
              isGhost
                ? noop
                : (photo) => {
                    bumpActivity();
                    setPhotos((prev) => [...prev, photo].slice(0, 3));
                  }
            }
            onRetakeLast={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    setPhotos((prev) => prev.slice(0, -1));
                  })
            }
            onProceedToSelect={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    const list =
                      state.photos.length >= 2 ? state.photos : ensureSamplePhotos();
                    const rec = list.find((p) => p.recommended) ?? list[0];
                    if (rec) setSelectedPhotoId(rec.id);
                    navigateTo('selection');
                  })
            }
            t={t}
            isGhost={isGhost}
          />
        );
      case 'selection':
        return (
          <SelectionScreen
            lowerHeightMode={settings.lowerHeightMode}
            photos={state.photos}
            selectedPhotoId={state.selectedPhotoId}
            onSelectPhoto={
              isGhost
                ? noop
                : (id) => {
                    bumpActivity();
                    setSelectedPhotoId(id);
                  }
            }
            onRetake={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    setPhotos((prev) => prev.slice(0, -1));
                    navigateTo('capture');
                  })
            }
            onPrintSelected={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    if (hardware.printerStatus === 'jam') {
                      navigateTo('error_jam');
                      return;
                    }
                    if (
                      hardware.paperRemaining <= 0 ||
                      hardware.printerStatus === 'out_of_paper'
                    ) {
                      navigateTo('error_paper');
                      return;
                    }
                    setHardware((h) => ({
                      ...h,
                      paperRemaining: Math.max(0, h.paperRemaining - 1),
                      sessionCount: h.sessionCount + 1,
                    }));
                    navigateTo('printing');
                  })
            }
            t={t}
          />
        );
      case 'printing':
        return (
          <PrintingScreen
            lowerHeightMode={settings.lowerHeightMode}
            reduceMotion={settings.reduceMotion}
            selectedPhoto={selectedPhoto}
            t={t}
            onCollected={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    navigateTo('finish');
                    setPhotos([]);
                    setSelectedPhotoId(null);
                    setWasCancelled(false);
                  })
            }
            onReportJam={
              isGhost
                ? noop
                : tapGuard(() => {
                    bumpActivity();
                    navigateTo('error_jam');
                    setPhotos([]);
                    setSelectedPhotoId(null);
                    setHardware((h) => ({ ...h, printerStatus: 'jam' }));
                  })
            }
          />
        );
      case 'finish':
        return (
          <FinishScreen
            lowerHeightMode={settings.lowerHeightMode}
            wasCancelled={state.wasCancelled}
            t={t}
            onResetToIdle={isGhost ? noop : resetSessionToIdle}
          />
        );
      case 'error_jam':
        return (
          <ErrorScreen
            type="jam"
            lowerHeightMode={settings.lowerHeightMode}
            t={t}
            onReturnHome={isGhost ? noop : resetSessionToIdle}
          />
        );
      case 'error_paper':
        return (
          <ErrorScreen
            type="paper"
            lowerHeightMode={settings.lowerHeightMode}
            t={t}
            onReturnHome={isGhost ? noop : resetSessionToIdle}
          />
        );
      case 'error_camera':
        return (
          <ErrorScreen
            type="camera"
            lowerHeightMode={settings.lowerHeightMode}
            t={t}
            onReturnHome={isGhost ? noop : resetSessionToIdle}
          />
        );
    }
  };

  const cameraActive = screen === 'invitation' || screen === 'capture';

  return (
    <div
      onPointerDown={bumpActivity}
      className={`relative flex h-screen w-screen flex-col overflow-hidden bg-[#e6f3f2] ${
        settings.reduceMotion ? 'reduce-motion' : ''
      }`}
    >
      <SkyBackdrop reduceMotion={settings.reduceMotion} />

      <KioskChrome
        screen={screen}
        language={language}
        onChangeLanguage={(lang) => {
          bumpActivity();
          setLanguage(lang);
        }}
        settings={settings}
        onToggleSetting={handleToggleSetting}
        cameraActive={cameraActive}
        t={t}
        onTriggerStaffMode={() => setStaffOpen(true)}
        onExitToHome={resetSessionToIdle}
      />

      <main className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden">
        {renderScreen(
          screen,
          { booking, photos, selectedPhotoId, wasCancelled },
          false
        )}
      </main>

      {/* Full-Height Side-Profile Airplane Wipe Transition (non-blocking) */}
      <AirplaneTransition
        transitionKey={transitionKey}
        reduceMotion={settings.reduceMotion}
        soundEnabled={settings.voiceCuesEnabled}
        outgoingContent={
          outgoing ? (
            <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#e6f3f2]">
              <SkyBackdrop reduceMotion={true} />
              <KioskChrome
                screen={outgoing.screen}
                language={language}
                onChangeLanguage={() => {}}
                settings={settings}
                onToggleSetting={() => {}}
                cameraActive={
                  outgoing.screen === 'invitation' || outgoing.screen === 'capture'
                }
                t={t}
                onTriggerStaffMode={() => {}}
                onExitToHome={() => {}}
              />
              <div className="relative z-10 flex-1 overflow-hidden">
                {renderScreen(outgoing.screen, outgoing, true)}
              </div>
            </div>
          ) : null
        }
        onComplete={() => setOutgoing(null)}
      />

      {/* Gentle 20-second Inactivity Warning Overlay */}
      {warningSeconds !== null && (
        <div
          className="absolute inset-x-0 bottom-5 z-30 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl border-2 border-amber-300 bg-white/95 px-5 py-4 shadow-2xl backdrop-blur-md"
          role="alert"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-extrabold text-[#082424]">
                {t.inactivityWarningTitle}
              </p>
              <p className="text-sm font-semibold text-slate-600">
                {t.inactivityWarningCountdown(warningSeconds)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={resetSessionToIdle}
              className="min-h-[48px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              {t.inactivityResetNow}
            </button>
            <button
              type="button"
              onClick={bumpActivity}
              className="min-h-[48px] rounded-xl bg-[#006564] px-4 py-2 text-sm font-extrabold text-white hover:bg-[#004e4d]"
            >
              {t.inactivityKeepGoing}
            </button>
          </div>
        </div>
      )}

      {/* Hidden Staff Maintenance Mode (triple-tap or hold top-left brand mark, PIN: 2026) */}
      <StaffMaintenanceModal
        open={staffOpen}
        hardware={hardware}
        t={t}
        onRefillPaper={() => {
          setHardware((h) => ({ ...h, paperRemaining: 50, printerStatus: 'ok' }));
          if (screen === 'error_paper') navigateTo('idle');
        }}
        onClearJam={() => {
          setHardware((h) => ({ ...h, printerStatus: 'ok' }));
          if (screen === 'error_jam') navigateTo('idle');
        }}
        onResetCamera={() => {
          setHardware((h) => ({ ...h, cameraStatus: 'ok' }));
          if (screen === 'error_camera') navigateTo('idle');
        }}
        onSimulateFault={(errScreen) => {
          if (errScreen === 'error_jam') {
            setHardware((h) => ({ ...h, printerStatus: 'jam' }));
          } else if (errScreen === 'error_paper') {
            setHardware((h) => ({ ...h, paperRemaining: 0, printerStatus: 'out_of_paper' }));
          } else if (errScreen === 'error_camera') {
            setHardware((h) => ({ ...h, cameraStatus: 'fault' }));
          }
          navigateTo(errScreen);
        }}
        onClose={() => setStaffOpen(false)}
      />
    </div>
  );
}
