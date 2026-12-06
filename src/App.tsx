/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { backendService } from './services/backend';
import { localStore } from './services/storage';
import { NikiSpeechService } from './services/tts';
import { BackendStatePayload, KioskStateType } from './types';

// Components
import { MeteorBackground } from './components/MeteorBackground';
import { CameraView } from './components/CameraView';
import {
  IdleView,
  InitialView,
  ImageSelectionView,
  PrintingView,
  PaperJamRecoveryView,
  GoodbyeView,
  ThinkingView,
} from './components/KioskViews';
import { DevToggle } from './components/DevToggle';
import { PlaneTransition } from './components/PlaneTransition';
import {
  KioskAccessibilityMenu,
  KioskA11ySettings,
} from './components/KioskAccessibilityMenu';
import {
  WelcomeChoiceView,
  BookingView,
  ConsentView,
} from './components/WelcomeFlow';
import { DevModeWorkspace } from './components/DevModeWorkspace';
import { StorageManagerModal } from './components/StorageManagerModal';
import { PWAInstallModal } from './components/PWAInstallModal';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';

export default function App() {
  const [backendState, setBackendState] = useState<BackendStatePayload>({
    turn: 'user',
    state_label: 'Waiting for flyer',
    niki_ui_state: { type: 'display', state: 'IDLE', text: '(ᴗ˳ᴗ)ᶻ𝗓𐰁 .ᐟ' },
  });

  // Top-level Mode: 'user' (pristine customer kiosk frame) vs 'dev' (replaces frame interior with dev tools)
  const [previewMode, setPreviewMode] = useState<'user' | 'dev'>('user');

  const [isOffline, setIsOffline] = useState(true);
  const [isTtsEnabled, setIsTtsEnabled] = useState(true);
  const [photoCount, setPhotoCount] = useState(0);

  // Modals
  const [showStorageModal, setShowStorageModal] = useState(false);
  const [showPWAModal, setShowPWAModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);

  // Welcome-flow gate between presence detection and the invite:
  // choice (walk-up vs booking) → booking keypad → consent → invite
  const [flowGate, setFlowGate] = useState<'none' | 'choice' | 'booking' | 'consent'>('none');
  const [bookingCode, setBookingCode] = useState<string | null>(null);

  // Accessibility settings (Betsy-style chrome menu)
  const [a11y, setA11y] = useState<KioskA11ySettings>(() => ({
    lowerHeightMode: false,
    voiceCuesEnabled: true,
    reduceMotion:
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  }));

  // Subscribe to backend state engine
  useEffect(() => {
    const unsubscribe = backendService.subscribe((state) => {
      setBackendState(state);
    });

    backendService.startPolling(1000);

    // Initial settings
    const settings = localStore.getSettings();
    setIsOffline(settings.isOfflineMode);
    setIsTtsEnabled(settings.autoSpeakTTS);
    NikiSpeechService.shared.setEnabled(settings.autoSpeakTTS);

    // Photo count
    localStore.getAllPhotos().then((photos) => setPhotoCount(photos.length));

    return () => {
      unsubscribe();
      backendService.stopPolling();
    };
  }, []);

  const refreshPhotoCount = useCallback(async () => {
    const photos = await localStore.getAllPhotos();
    setPhotoCount(photos.length);
  }, []);

  // Mode toggles
  const handleToggleOffline = (val: boolean) => {
    setIsOffline(val);
    backendService.setOfflineMode(val);
  };

  const handleToggleTts = () => {
    const next = !isTtsEnabled;
    setIsTtsEnabled(next);
    NikiSpeechService.shared.setEnabled(next);
  };

  // Actions from Kiosk
  const handleWakeUp = () => {
    // Prime/unlock speechSynthesis within this explicit user gesture (iOS policy)
    NikiSpeechService.shared.unlock();
    backendService.transitionKioskState('DETECT_PRESENCE');
  };

  const handleSelectPhoto = async (index: number) => {
    await backendService.handleUserInput(String(index));
    await refreshPhotoCount();
  };

  // Saves run in order, so a Retake can wait for its photo to be stored before deleting it
  const saveChainRef = useRef<Promise<void>>(Promise.resolve());

  const handlePhotoCaptured = async (dataUrl: string) => {
    saveChainRef.current = saveChainRef.current.then(() => backendService.savePhoto(dataUrl));
    await saveChainRef.current;
    await refreshPhotoCount();
  };

  const handlePhotoRetaken = async (dataUrl: string) => {
    await saveChainRef.current;
    await localStore.deletePhotoByDataUrl(dataUrl);
    await refreshPhotoCount();
  };

  // Printing finished: delete the chosen photo before the finished screen confirms it
  const handlePrinted = async () => {
    await localStore.clearAllPhotos();
    await refreshPhotoCount();
  };

  const currentKioskState: KioskStateType =
    backendState.niki_ui_state?.state || 'IDLE';

  // Full-screen airplane wipe: every kiosk screen change triggers one pass
  const [transitionKey, setTransitionKey] = useState(0);
  const prevStateRef = useRef<KioskStateType>(currentKioskState);
  useEffect(() => {
    if (prevStateRef.current !== currentKioskState) {
      prevStateRef.current = currentKioskState;
      if (currentKioskState !== 'IDLE') setTransitionKey((k) => k + 1);
    }
  }, [currentKioskState]);

  // Keep TTS in sync with the voice-cues accessibility toggle
  useEffect(() => {
    NikiSpeechService.shared.setEnabled(a11y.voiceCuesEnabled && isTtsEnabled);
  }, [a11y.voiceCuesEnabled, isTtsEnabled]);

  // Inactivity timeout (User mode): 30 s without a touch on any screen after Idle
  // turns the camera off (CameraView unmounts), deletes session photos and returns to Idle.
  const INACTIVITY_MS = 30_000;
  const sessionActive = currentKioskState !== 'IDLE';
  const handleInactivityRef = useRef<() => void>(() => {});
  handleInactivityRef.current = async () => {
    setFlowGate('none');
    setBookingCode(null);
    NikiSpeechService.shared.stop();
    await localStore.clearAllPhotos();
    await refreshPhotoCount();
    backendService.transitionKioskState('IDLE');
  };
  useEffect(() => {
    if (previewMode !== 'user' || !sessionActive) return;
    let timer = window.setTimeout(() => handleInactivityRef.current(), INACTIVITY_MS);
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => handleInactivityRef.current(), INACTIVITY_MS);
    };
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [previewMode, sessionActive]);

  const handleToggleA11y = (key: keyof KioskA11ySettings) => {
    setA11y((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Welcome-flow gate handlers
  const handlePresenceApproach = () => setFlowGate('choice');
  const handleConsentAgree = () => {
    setFlowGate('none');
    NikiSpeechService.shared.unlock();
    // Consent accepted → straight into the camera (invite page removed)
    backendService.transitionKioskState('CAPTURE_PHOTOS');
  };
  const handleConsentDecline = () => {
    setFlowGate('none');
    NikiSpeechService.shared.stop();
    backendService.transitionKioskState('GOODBYE');
  };

  // Render the current Kiosk screen
  const renderKioskContent = () => {
    switch (currentKioskState) {
      case 'IDLE':
        return (
          <IdleView
            deviceIdiom="pad"
            onWakeUp={handleWakeUp}
          />
        );
      case 'DETECT_PRESENCE':
        return (
          <InitialView
            deviceIdiom="pad"
            onApproach={handlePresenceApproach}
          />
        );
      case 'WAIT_FOR_USER_ENGAGEMENT':
      case 'CAPTURE_PHOTOS':
        return (
          <CameraView
            cameraUUID={backendState.event_uuids?.camera_taking_event || backendState.niki_ui_state?.camera_uuid}
            onPhotoSubmitted={handlePhotoCaptured}
            onPhotoRetaken={handlePhotoRetaken}
            onFinishSession={() =>
              backendService.transitionKioskState('WAIT_FOR_USER_CHOOSE_PHOTO')
            }
            onCancel={() =>
              // Cancel restarts the welcome flow at the presence greeting
              backendService.transitionKioskState('DETECT_PRESENCE')
            }
          />
        );
      case 'WAIT_FOR_USER_CHOOSE_PHOTO':
        return (
          <ImageSelectionView
            deviceIdiom="pad"
            photoURLs={backendState.niki_ui_state?.photos || []}
            onSelectPhotoAtIndex={handleSelectPhoto}
            onCancel={async () => {
              // Back to the camera for a fresh set of shots
              await localStore.clearAllPhotos();
              await refreshPhotoCount();
              backendService.transitionKioskState('CAPTURE_PHOTOS');
            }}
          />
        );
      case 'PRINT_PHOTO':
        return (
          <PrintingView
            deviceIdiom="pad"
            chosenPhoto={backendState.niki_ui_state?.chosenPhoto}
            showDevSkip={previewMode === 'dev'}
            onPrinted={handlePrinted}
            onDone={() =>
              backendService.transitionKioskState('GOODBYE')
            }
            onPaperJam={() =>
              backendService.transitionKioskState('PAPER_JAM_RECOVERY')
            }
          />
        );
      case 'PAPER_JAM_RECOVERY':
        return (
          <PaperJamRecoveryView
            deviceIdiom="pad"
            chosenPhoto={backendState.niki_ui_state?.chosenPhoto}
            showDevSkip={previewMode === 'dev'}
            onResolved={() =>
              // Reprint: back to the printing animation, which ends on the finished screen
              backendService.transitionKioskState('PRINT_PHOTO')
            }
          />
        );
      case 'PRINT_SUCCESS':
        // Reached from the backend and Dev Studio: open straight on the finished screen
        return (
          <PrintingView
            deviceIdiom="pad"
            chosenPhoto={backendState.niki_ui_state?.chosenPhoto}
            startFinished
            showDevSkip={previewMode === 'dev'}
            onPrinted={handlePrinted}
            onDone={() =>
              backendService.transitionKioskState('GOODBYE')
            }
            onPaperJam={() =>
              backendService.transitionKioskState('PAPER_JAM_RECOVERY')
            }
          />
        );
      case 'GOODBYE':
        return (
          <GoodbyeView
            deviceIdiom="pad"
            onComplete={async () => {
              await localStore.clearAllPhotos();
              await refreshPhotoCount();
              // Stop any goodbye narration before returning to the sleeping kiosk
              NikiSpeechService.shared.stop();
              backendService.transitionKioskState('IDLE');
            }}
          />
        );
      case 'THINKING':
        return (
          <ThinkingView
            deviceIdiom="pad"
          />
        );
      default:
        return (
          <IdleView
            deviceIdiom="pad"
            onWakeUp={handleWakeUp}
          />
        );
    }
  };

  return (
    // Edge-to-edge fullscreen: mobile-first, no device bezel. Safe-area aware
    // so it fills iPhone (notch/Dynamic Island), iPad, and Android edge-to-edge
    // when launched from the Home Screen.
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-ground-deep flex flex-col select-none font-sans pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      {/* MODE 1: USER MODE — clean flyer kiosk experience */}
      {previewMode === 'user' && (
        <>
          {/* Discreet corner Dev Mode toggle (staff only) */}
          <DevToggle onEnterDev={() => setPreviewMode('dev')} />

          <div className="relative w-full flex-1 min-h-0 overflow-hidden flex flex-col bg-brand">
            {/* Cathay Canvas Meteor Shower Background */}
            <MeteorBackground color="#ffffff" opacity={0.4} />

            {/* Kiosk Content Overlay */}
            <div
              className={`relative z-10 w-full h-full flex flex-col ${
                a11y.reduceMotion ? 'reduce-motion' : ''
              }`}
            >
              <KioskAccessibilityMenu
                settings={a11y}
                onToggle={handleToggleA11y}
              />

              <div
                className="w-full h-full flex flex-col transition-transform duration-300 ease-out"
                style={
                  a11y.lowerHeightMode
                    ? { transform: 'translateY(11vh)' }
                    : undefined
                }
              >
                {flowGate === 'choice' && currentKioskState === 'DETECT_PRESENCE' ? (
                  <WelcomeChoiceView
                    onStart={() => setFlowGate('consent')}
                    onBooking={() => setFlowGate('booking')}
                  />
                ) : flowGate === 'booking' && currentKioskState === 'DETECT_PRESENCE' ? (
                  <BookingView
                    onConfirm={(code) => {
                      setBookingCode(code);
                      setFlowGate('consent');
                    }}
                    onBack={() => setFlowGate('none')}
                  />
                ) : flowGate === 'consent' && currentKioskState === 'DETECT_PRESENCE' ? (
                  <ConsentView
                    bookingCode={bookingCode}
                    onAgree={handleConsentAgree}
                    onDecline={handleConsentDecline}
                  />
                ) : (
                  renderKioskContent()
                )}
              </div>
            </div>

            {/* Full-screen airplane wipe on every screen change */}
            <PlaneTransition
              transitionKey={transitionKey}
              reduceMotion={a11y.reduceMotion}
              soundEnabled={a11y.voiceCuesEnabled}
              onComplete={() => {}}
            />
          </div>
        </>
      )}

      {/* MODE 2: DEV MODE (full Developer & Admin Studio) */}
      {previewMode === 'dev' && (
        <div className="w-full flex-1 min-h-0 flex flex-col">
          <DevModeWorkspace
            backendState={backendState}
            currentKioskState={currentKioskState}
            onTransitionState={(s) => backendService.transitionKioskState(s)}
            isOffline={isOffline}
            onToggleOffline={handleToggleOffline}
            isTtsEnabled={isTtsEnabled}
            onToggleTts={handleToggleTts}
            onOpenVoiceModal={() => setShowVoiceModal(true)}
            onOpenStorageModal={() => setShowStorageModal(true)}
            onOpenPWAModal={() => setShowPWAModal(true)}
            onExitDevMode={() => setPreviewMode('user')}
            photoCount={photoCount}
            renderKioskContent={renderKioskContent}
            refreshPhotoCount={refreshPhotoCount}
          />
        </div>
      )}

      {/* Modals Accessible from Dev Mode */}
      <StorageManagerModal
        isOpen={showStorageModal}
        onClose={() => {
          setShowStorageModal(false);
          refreshPhotoCount();
        }}
      />

      <PWAInstallModal
        isOpen={showPWAModal}
        onClose={() => setShowPWAModal(false)}
      />

      <VoiceSettingsModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
      />
    </div>
  );
}
