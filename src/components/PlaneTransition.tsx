import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';

/**
 * PlaneTransition — full-screen side-profile airplane wipe between kiosk
 * screens (adapted from Betsy's AirplaneTransition).
 *
 * A jade-gradient plane silhouette sweeps across the screen; the area behind
 * its fuselage is an opaque Cathay-teal mask that reveals the incoming screen
 * in its wake. Reduce Motion collapses it to a quick cross-fade.
 */

interface PlaneTransitionProps {
  transitionKey: number;
  reduceMotion: boolean;
  soundEnabled: boolean;
  onComplete: () => void;
}

// Shared AudioContext, unlocked on the user's first gesture so the whoosh
// can sound from the very first transition (autoplay policy otherwise
// suspends any context created before interaction).
let sharedAudioCtx: AudioContext | null = null;

function unlockAudio() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
  } catch {
    // Ignore blocked audio contexts
  }
}

if (typeof window !== 'undefined') {
  const unlock = () => {
    unlockAudio();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
}

function playSoftWhoosh() {
  unlockAudio();
  if (!sharedAudioCtx || sharedAudioCtx.state !== 'running') return;
  try {
    const ctx = sharedAudioCtx;
    const duration = 0.65;
    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.1, ctx.currentTime);
    filter.frequency.setValueAtTime(240, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(640, ctx.currentTime + 0.32);
    filter.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + duration);
  } catch {
    // Ignore blocked audio contexts
  }
}

export const PlaneTransition: React.FC<PlaneTransitionProps> = ({
  transitionKey,
  reduceMotion,
  soundEnabled,
  onComplete,
}) => {
  const maskLayerRef = useRef<HTMLDivElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);
  const fadeLayerRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  // Unmount after the sweep so the contrails don't linger on screen
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDone(false);
  }, [transitionKey]);

  useEffect(() => {
    if (transitionKey === 0) return;

    if (reduceMotion) {
      const el = fadeLayerRef.current;
      if (!el) {
        onCompleteRef.current();
        return;
      }
      el.style.opacity = '1';
      const controls = animate(1, 0, {
        duration: 0.26,
        ease: 'easeInOut',
        onUpdate: (v) => {
          if (fadeLayerRef.current) {
            fadeLayerRef.current.style.opacity = String(v);
          }
        },
        onComplete: () => {
          setDone(true);
          onCompleteRef.current();
        },
      });
      return () => controls.stop();
    }

    if (soundEnabled) {
      playSoftWhoosh();
    }

    // Immediate nose entry & wipe: starts with nose at +24vw so content changes right away
    const PLANE_W = 94; // vw
    const START_LEFT = -70; // vw
    const END_LEFT = 104; // vw

    const updateFrame = (p: number) => {
      const planeLeft = START_LEFT + (END_LEFT - START_LEFT) * p;
      const tilt = p > 0.6 ? -2.2 * ((p - 0.6) / 0.4) : 0;

      if (planeRef.current) {
        planeRef.current.style.transform = `translate3d(${planeLeft}vw, 0, 0) rotate(${tilt}deg)`;
      }

      if (maskLayerRef.current) {
        // Interior contour spine inside the opaque gradient silhouette
        const xTailTop = planeLeft + 0.11 * PLANE_W;
        const xTailBase = planeLeft + 0.24 * PLANE_W;
        const xFuselageFront = planeLeft + 0.88 * PLANE_W;
        const xEngineWing = planeLeft + 0.56 * PLANE_W;
        const xWingTip = planeLeft + 0.28 * PLANE_W;

        maskLayerRef.current.style.clipPath = `polygon(
          ${xTailTop}vw 0%,
          100vw 0%,
          100vw 100%,
          ${xWingTip}vw 100%,
          ${xEngineWing}vw 62%,
          ${xFuselageFront}vw 58%,
          ${xFuselageFront}vw 38%,
          ${xTailBase}vw 36%,
          ${xTailBase}vw 28%
        )`;
      }
    };

    updateFrame(0);

    // Smooth, immediate 0.72s glide with zero start lag
    const controls = animate(0, 1, {
      duration: 0.72,
      ease: [0.28, 0.08, 0.24, 1],
      onUpdate: updateFrame,
      onComplete: () => {
        setDone(true);
        onCompleteRef.current();
      },
    });

    return () => controls.stop();
  }, [transitionKey, reduceMotion, soundEnabled]);

  if (transitionKey === 0 || done) return null;

  if (reduceMotion) {
    return (
      <div
        ref={fadeLayerRef}
        className="pointer-events-none absolute inset-0 z-40 bg-[#006564]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      aria-hidden="true"
    >
      {/* Opaque Cathay-teal mask clipped along the plane's curved silhouette */}
      <div
        ref={maskLayerRef}
        className="pointer-events-none absolute inset-0 bg-[#013030]"
      />

      {/* Soft Sky-Blended Gradient Airplane Silhouette + Faint Contrails */}
      <div
        ref={planeRef}
        className="pointer-events-none absolute inset-y-0 left-0 w-[94vw] will-change-transform"
        style={{ transformOrigin: '50% 50%' }}
      >
        {/* Faint contrails trailing behind horizontal stabilizer & wingtip */}
        <div
          className="pointer-events-none absolute right-[94%] top-[46%] h-1.5 w-[40vw] rounded-full"
          style={{
            background:
              'linear-gradient(to left, rgba(255,255,255,0.68), rgba(255,255,255,0))',
          }}
        />
        <div
          className="pointer-events-none absolute right-[72%] bottom-[2%] h-1.5 w-[35vw] rounded-full"
          style={{
            background:
              'linear-gradient(to left, rgba(255,255,255,0.58), rgba(255,255,255,0))',
          }}
        />

        {/* Atmospheric sky-jade gradient silhouette */}
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
          className="h-full w-full drop-shadow-sm"
        >
          <defs>
            <linearGradient id="planeSkyBlend" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cce7e5" />
              <stop offset="45%" stopColor="#84c3c0" />
              <stop offset="80%" stopColor="#58a3a0" />
              <stop offset="100%" stopColor="#d5eceb" />
            </linearGradient>
          </defs>

          <path
            fill="url(#planeSkyBlend)"
            stroke="#ffffff"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            d="
              M 45 0
              L 175 0
              L 325 220
              L 815 225
              C 890 225, 950 258, 988 296
              C 1004 312, 1004 330, 984 344
              C 942 367, 862 368, 760 368
              L 715 368
              L 720 420
              C 720 436, 704 446, 680 446
              L 560 446
              C 542 446, 534 434, 534 418
              L 538 368
              L 495 368
              L 360 600
              L 205 600
              L 345 368
              L 200 366
              L 165 298
              L 15 292
              L 20 264
              L 112 238
              Z
            "
          />
        </svg>
      </div>
    </div>
  );
};
