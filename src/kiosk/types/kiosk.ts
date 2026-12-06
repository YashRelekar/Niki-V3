export type ScreenId =
  | 'idle'
  | 'booking'
  | 'consent'
  | 'invitation'
  | 'capture'
  | 'selection'
  | 'printing'
  | 'finish'
  | 'error_jam'
  | 'error_paper'
  | 'error_camera';

export type LanguageCode = 'en' | 'zh-TW' | 'zh-CN' | 'ja';

export type TransitionStage = 'takeoff' | 'cruise' | 'landing' | 'return';

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  label: string;
  takenAt: number;
  recommended?: boolean;
  poseSeed?: number;
}

export interface BookingInfo {
  code: string;
  guestName?: string;
}

export interface KioskSettings {
  lowerHeightMode: boolean;
  reduceMotion: boolean;
  voiceCuesEnabled: boolean;
  cameraSource: 'auto' | 'demo';
}

export interface HardwareState {
  paperRemaining: number;
  printerStatus: 'ok' | 'jam' | 'out_of_paper';
  cameraStatus: 'ok' | 'fault';
  sessionCount: number;
}

export const SCREEN_META: Record<
  ScreenId,
  { numberLabel: string; stepIndex: number | null; totalSteps: number }
> = {
  idle: { numberLabel: 'Screen 1 · Idle / Walk-Up', stepIndex: null, totalSteps: 5 },
  booking: { numberLabel: 'Screen 1B · Cathay Booking', stepIndex: null, totalSteps: 5 },
  consent: { numberLabel: 'Screen 2 · Consent & Privacy', stepIndex: 1, totalSteps: 5 },
  invitation: { numberLabel: 'Screen 3 · Get Ready & Countdown', stepIndex: 2, totalSteps: 5 },
  capture: { numberLabel: 'Screen 4 · Photo Capture', stepIndex: 3, totalSteps: 5 },
  selection: { numberLabel: 'Screen 5 · Photo Selection', stepIndex: 4, totalSteps: 5 },
  printing: { numberLabel: 'Screen 6 · Printing & Pickup', stepIndex: 5, totalSteps: 5 },
  finish: { numberLabel: 'Screen 7 · Finish & Deletion', stepIndex: null, totalSteps: 5 },
  error_jam: { numberLabel: 'Error · Printer Jam', stepIndex: null, totalSteps: 5 },
  error_paper: { numberLabel: 'Error · Out of Paper', stepIndex: null, totalSteps: 5 },
  error_camera: { numberLabel: 'Error · Camera Fault', stepIndex: null, totalSteps: 5 },
};
