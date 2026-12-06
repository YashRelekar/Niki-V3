/**
 * NIKI Screen Scripts & Copy — single source of truth.
 *
 * Every line of dialogue, monologue, and static screen copy lives here so the
 * booth's voice can be re-tuned in one place without touching UI components
 * or the backend state machine.
 */

/** Demo-flyer name used to personalize the invite greeting. Overridable via localStore settings (`demoName`). */
export const DEFAULT_DEMO_NAME = 'Candbot';

/** 1. IDLE — sleeping kaomoji + status line. */
export const IDLE_SCRIPT = {
  kaomoji: '(ᴗ˳ᴗ)ᶻ𝗓𐰁 .ᐟ',
  status: 'Kiosk sleeping\nTap anywhere to wake',
} as const;

/** 2. DETECT_PRESENCE — first greeting as the flyer approaches. */
export const PRESENCE_SCRIPT = {
  headline: 'Hello, flyer!',
  sub: 'Come closer!',
  cta: 'Step forward or tap to interact',
} as const;

/** 6. PRINT_PHOTO — Niki's technology monologue, pre-split into lines. */
export const PRINTING_MONOLOGUE_LINES: string[] = [
  "Hi! I'm Niki, your friendly little robot.",
  "You're probably wondering how I can move, talk, see, and still look this cute.",
  "Well… it's not magic — it's some pretty cool technology!",
  'I use a Vision-Language Model so I can see the world and chat with you about it.',
  'SLAM helps me walk around while building a map in my head at the same time.',
  'LoRAs let me add a fun, personal twist to every photo I create.',
  'And with MCP, all these abilities come together like my arms, legs, and tiny robot brain.',
  "Pretty cool, right? Let's explore together!",
];

/** Stage copy shown under the printing progress bar. */
export const PRINTING_STAGE_SCRIPT = [
  'Optimizing souvenir resolution & colors...',
  'Thermal printing souvenir postcard...',
  'Finalizing glossy finish & dispensing...',
] as const;

export const PRINT_SUCCESS_SCRIPT = {
  finishedHeadline: 'Printing Finished!',
  trayLine: 'Please check the dispenser tray below for your printed souvenir.',
  collectLine: 'Please collect your souvenir print from the tray below.',
  badge: 'Cathay Pacific Souvenir',
  headline: 'Print success!',
  emoji: '🎉',
  countdown: 'Returning to start in',
  tapToFinish: 'Tap anywhere to finish now',
} as const;

/** 7. PAPER_JAM_RECOVERY — Niki's spoken reassurance (CALM emotion, ~2.5s). */
export const PAPER_JAM_REASSURANCE = 'Just a moment. Your photo is on its way.';

export const PAPER_JAM_SCRIPT = {
  headline: 'Your photo is on its way',
  body: 'Niki is fixing a small paper hiccup. Nothing for you to do.',
  /** Status line under the progress bar, keyed by elapsed seconds. */
  statuses: [
    { at: 0, text: 'Fixing the paper' },
    { at: 2000, text: 'Getting ready' },
    { at: 4000, text: 'Printing again' },
  ],
  callStaff: 'Call staff',
  staffOnTheWay: 'A staff member is on the way',
  skipButton: 'Fast-forward to Ready',
} as const;

/** 8. GOODBYE — farewell before the automatic reset to IDLE. */
export const GOODBYE_SCRIPT = {
  emoji: '✈️',
  headline: 'Have a wonderful journey!',
  body: 'Thank you for visiting Cathay Pacific. Resetting kiosk for the next guest...',
  footer: 'Returning to home screen...',
} as const;

/** Voice-test sample used by the Dev Studio. */
export const VOICE_TEST_SAMPLE =
  "Hi! I'm Niki, your friendly Cathay Pacific photo companion! Ready to capture some beautiful memories?";
