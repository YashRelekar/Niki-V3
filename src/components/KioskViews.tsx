import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  ArrowDown,
  ArrowLeft,
  Printer,
  ArrowRight,
  Plane,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { AirplaneSlider } from './AirplaneSlider';
import { ScrambleText } from './ScrambleText';
import { NikiSpeechService } from '../services/tts';
import {
  IDLE_SCRIPT,
  PRESENCE_SCRIPT,
  PRINTING_STAGE_SCRIPT,
  PRINT_SUCCESS_SCRIPT,
  PAPER_JAM_REASSURANCE,
  PAPER_JAM_SCRIPT,
  GOODBYE_SCRIPT,
} from '../data/scripts';

interface ViewProps {
  deviceIdiom?: 'pad' | 'phone';
}

// 1. IDLE VIEW matching IdleView.swift
export const IdleView: React.FC<ViewProps & { onWakeUp?: () => void }> = ({
  deviceIdiom = 'pad',
  onWakeUp,
}) => {
  return (
    <div
      onClick={onWakeUp}
      className="w-full h-full flex flex-col items-center justify-center text-center p-6 cursor-pointer select-none"
    >
      <div
        className="font-bold tracking-tight transition-transform duration-300 text-5xl sm:text-6xl md:text-7xl lg:text-8xl animate-niki-breathe"
      >
        {IDLE_SCRIPT.kaomoji}
      </div>
      <p className="mt-6 whitespace-pre-line text-pretty text-white/85 text-lg font-medium k-enter k-d2">
        {IDLE_SCRIPT.status}
      </p>
    </div>
  );
};

// 2. INITIAL VIEW (DETECT_PRESENCE) matching InitialView.swift
export const InitialView: React.FC<ViewProps & { onApproach?: () => void }> = ({
  deviceIdiom = 'pad',
  onApproach,
}) => {
  return (
    <div
      onClick={onApproach}
      className="w-full h-full flex flex-col items-center justify-center text-center p-6 sm:p-8 select-none cursor-pointer"
    >
      <h1 className="font-extrabold leading-tight text-balance drop-shadow-md text-4xl sm:text-5xl md:text-6xl k-enter">
        <ScrambleText text={PRESENCE_SCRIPT.headline} />
      </h1>
      <p className="mt-4 font-normal text-white/85 leading-snug text-pretty text-2xl md:text-[26px] k-enter k-d2">
        <ScrambleText text={PRESENCE_SCRIPT.sub} delay={160} />
      </p>
    </div>
  );
};

// 4. IMAGE SELECTION VIEW matching ImageSelectionView.swift
interface ImageSelectionViewProps extends ViewProps {
  photoURLs: string[];
  onSelectPhotoAtIndex: (index: number) => void;
  onCancel?: () => void;
}

export const ImageSelectionView: React.FC<ImageSelectionViewProps> = ({
  photoURLs,
  onSelectPhotoAtIndex,
  onCancel,
  deviceIdiom = 'pad',
}) => {
  // Nothing is preselected: Print stays disabled until the guest taps a photo.
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [loadingNext, setLoadingNext] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const isPad = deviceIdiom === 'pad';

  // One state: the highlighted photo IS the selected photo. A tap makes the
  // first selection; after that, scroll and slider move it too, so whatever is
  // highlighted is what gets printed.
  const indexForProgress = (progress: number) =>
    Math.min(
      photoURLs.length - 1,
      Math.max(0, Math.round(progress * (photoURLs.length - 1)))
    );

  const handleSliderChange = (progress: number) => {
    setScrollProgress(progress);
    if (selectedIndex !== null) setSelectedIndex(indexForProgress(progress));
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const maxScroll = container.scrollWidth - container.clientWidth;
      // Direct 1:1 mapping — no smooth-scroll easing, so the track feels
      // as immediate as the rest of the app.
      container.scrollLeft = maxScroll * progress;
    }
  };

  const handleContainerScroll = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (maxScroll > 0) {
        const progress = container.scrollLeft / maxScroll;
        setScrollProgress(progress);
        if (selectedIndex !== null) setSelectedIndex(indexForProgress(progress));
      }
    }
  };

  const handleSelect = () => {
    if (selectedIndex === null) return;
    setLoadingNext(true);
    onSelectPhotoAtIndex(selectedIndex);
  };

  const handlePhotoClick = (index: number) => {
    const progress = photoURLs.length > 1 ? index / (photoURLs.length - 1) : 0;
    setSelectedIndex(index);
    setScrollProgress(progress);
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const maxScroll = container.scrollWidth - container.clientWidth;
      container.scrollLeft = maxScroll * progress;
    }
  };

  return (
    <div
      className={`w-full h-full flex flex-col justify-between select-none px-5 pb-5 sm:px-8 sm:pb-8 md:px-10 md:pb-10 pt-[72px] overflow-hidden ${
        loadingNext ? 'opacity-30 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Header — information only; the action lives in the bottom bar */}
      <div className="space-y-1 k-enter">
        <h1 className="font-extrabold text-3xl sm:text-4xl md:text-[42px] leading-tight text-balance">
          <ScrambleText text="Choose your photo" />
        </h1>
        <p className="text-white/90 text-lg md:text-xl text-pretty">
          <ScrambleText
            text="Tap a photo below to select it for souvenir printing."
            delay={120}
          />
        </p>
      </div>

      {/* Horizontal Photo Gallery with Custom Airplane Scroll Track */}
      <div className="w-full my-auto flex flex-col gap-4 py-2">
        <div
          ref={scrollContainerRef}
          onScroll={handleContainerScroll}
          className="w-full max-w-[88%] mx-auto overflow-x-auto scrollbar-none flex items-center gap-4 sm:gap-6 py-4 px-2 [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]"
        >
          {photoURLs.map((url, index) => {
            const isSelected = selectedIndex === index;
            return (
              <div
                key={index}
                onClick={() => handlePhotoClick(index)}
                className={`relative flex-shrink-0 cursor-pointer rounded-2xl overflow-hidden transition-[transform,border-color] duration-200 border-4 ${
                  isSelected
                    ? 'border-white shadow-2xl ring-4 ring-teal-400/80'
                    : 'border-transparent scale-[0.82]'
                }`}
                style={{
                  width: isPad ? 480 : 340,
                  height: isPad ? 330 : 235,
                }}
              >
                {/* Only the image dims when unselected, so the tag stays readable */}
                <img
                  src={url}
                  alt={`Photo ${index + 1}`}
                  className={`w-full h-full object-cover transition-[opacity,filter] duration-200 ${
                    isSelected ? '' : 'opacity-45 saturate-[0.6]'
                  }`}
                />

                {/* Index Tag: unselected photos are scaled to 0.82, so their tag is set
                    larger to still render at 18px */}
                <div
                  className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/80 text-white font-bold tabular-nums ${
                    isSelected ? 'text-lg' : 'text-[22px]'
                  }`}
                >
                  Photo #{index + 1}
                </div>

                {/* Selection indicator: check = selected, empty circle = unselected */}
                <div
                  className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center k-pop ${
                    isSelected
                      ? 'bg-brand border-2 border-white shadow-lg'
                      : 'border-2 border-white/80 bg-black/25'
                  }`}
                >
                  {isSelected && <Check className="w-5 h-5 text-white stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Airplane Track Slider matching Swift HorizontalScrollView + Airplane thumb */}
        <div className="px-2">
          <AirplaneSlider
            progress={scrollProgress}
            onChange={handleSliderChange}
          />
        </div>
      </div>

      {/* Bottom Action Bar — thumb-reachable primary CTA */}
      <div className="w-full flex items-center justify-between gap-4 pt-1 k-enter k-d3">
        <div className="text-lg text-teal-100 font-medium min-w-0">
          {selectedIndex === null ? (
            'No photo selected'
          ) : (
            <>Selected: <strong className="text-white">Photo #{selectedIndex + 1}</strong> of {photoURLs.length}</>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {onCancel && (
            <button
              onClick={onCancel}
              className="flex min-h-[72px] items-center gap-2 px-5 rounded-2xl text-white/90 hover:text-white hover:bg-white/10 text-lg font-bold transition active:scale-[0.98]"
            >
              <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Back</span>
            </button>
          )}

          <button
            onClick={handleSelect}
            disabled={photoURLs.length === 0 || loadingNext || selectedIndex === null}
            className="k-btn-primary k-btn-on-canvas"
          >
            <Printer className="w-6 h-6 text-brand" aria-hidden="true" />
            {selectedIndex === null ? (
              <span>Print photo</span>
            ) : (
              <span>Print Photo #<span className="tabular-nums">{selectedIndex + 1}</span></span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// 5. PRINTING VIEW: while printing, the photo slides out of the dispenser
// slot (tray arrow below). Once finished, the same layout becomes the
// finished screen: one action (Done, auto-continues) and a quiet jam link.
const FINISHED_AUTO_ADVANCE_S = 8;

export const PrintingView: React.FC<
  ViewProps & {
    chosenPhoto?: string;
    onDone?: () => void;
    onPaperJam?: () => void;
    /** Open directly on the finished screen (PRINT_SUCCESS state), skipping the print animation. */
    startFinished?: boolean;
    /** Show the "Skip to Finish" shortcut (Dev mode only). */
    showDevSkip?: boolean;
    /** Deletes the session photos once printing finishes; the privacy line shows after it resolves. */
    onPrinted?: () => Promise<void>;
  }
> = ({ deviceIdiom = 'pad', chosenPhoto, onDone, onPaperJam, startFinished = false, showDevSkip = false, onPrinted }) => {
  const [progress, setProgress] = useState(startFinished ? 100 : 0);
  const [isFinished, setIsFinished] = useState(startFinished);
  const [autoAdvanceRemaining, setAutoAdvanceRemaining] = useState(FINISHED_AUTO_ADVANCE_S);
  const [photoDeleted, setPhotoDeleted] = useState(false);

  // Once the print is out, delete the photo from Niki; only then confirm it on screen
  const onPrintedRef = useRef(onPrinted);
  useEffect(() => {
    onPrintedRef.current = onPrinted;
  });
  useEffect(() => {
    if (!isFinished) return;
    let cancelled = false;
    Promise.resolve(onPrintedRef.current?.()).then(() => {
      if (!cancelled) setPhotoDeleted(true);
    });
    return () => {
      cancelled = true;
    };
  }, [isFinished]);

  useEffect(() => {
    // TTS auto-starts immediately on mount when entering PRINT_PHOTO.
    // The session is unlocked by the earlier user wake tap; there are NO
    // user-facing playback controls — narration stops automatically when
    // the guest moves on, the component unmounts, or the monologue completes.
    /* print page is silent - the animation narrates itself */

    if (startFinished) return;

    // Auto-progress print job over 4.2 seconds
    const startTime = Date.now();
    const duration = 4200;
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed >= duration) {
        clearInterval(interval);
        setIsFinished(true);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      NikiSpeechService.shared.stop();
    };
  }, []);

  // Latest onDone without restarting the countdown when the parent re-renders
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  // When printing finishes, start auto-advance countdown if user doesn't press anything.
  // The updater stays pure; the parent callback fires from an effect, not during render.
  useEffect(() => {
    if (!isFinished) return;

    const timer = setInterval(() => {
      setAutoAdvanceRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isFinished]);

  useEffect(() => {
    if (isFinished && autoAdvanceRemaining === 0) onDoneRef.current?.();
  }, [isFinished, autoAdvanceRemaining]);

  // Stage description based on print percentage
  const getStageDescription = () => {
    if (progress < 30) return PRINTING_STAGE_SCRIPT[0];
    if (progress < 75) return PRINTING_STAGE_SCRIPT[1];
    if (progress < 100) return PRINTING_STAGE_SCRIPT[2];
    return 'Souvenir photo dispensed in tray below.';
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-8 select-none overflow-hidden">
      {/* One composition: fixed-width left column + panel, centred as a group.
          The same frame is used while printing and once finished, so nothing shifts. */}
      {/* Column width 410.5px = the "Your photo is ready!" title width at 42px, so the
          title and Done share both edges. The column is vertically centred on the panel. */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 max-w-full k-enter">
        {/* Left: status + progress while printing; finished message + actions after */}
        <div
          className={`w-full max-w-[410.5px] lg:w-[410.5px] flex flex-col items-center lg:items-start text-center lg:text-left ${
            isFinished ? '' : 'gap-4'
          }`}
        >
          {!isFinished ? (
            <>
              <h1 className="font-extrabold drop-shadow text-3xl sm:text-4xl md:text-[42px] leading-tight text-balance text-white">
                Printing… <span className="tabular-nums">{progress}%</span>
              </h1>

              <div className="w-full">
                <div className="w-full h-3 bg-black/30 rounded-full overflow-hidden shadow-inner">
                  <div
                    className="h-full w-full origin-left transition-transform duration-150 ease-out rounded-full bg-gradient-to-r from-teal-300 via-teal-400 to-emerald-400"
                    style={{ transform: `scaleX(${progress / 100})` }}
                  />
                </div>
                <p className="mt-3 text-teal-100 text-lg font-medium text-pretty">
                  {getStageDescription()}
                </p>
              </div>

              {onDone && showDevSkip && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFinished(true);
                  }}
                  className="px-5 py-2 rounded-lg bg-brand-deep hover:bg-brand-dark border border-teal-800/70 text-teal-100 text-lg font-medium transition active:scale-[0.97] shadow"
                >
                  Skip to Finish
                </button>
              )}
            </>
          ) : (
            <>
              <div>
                <h1 className="font-extrabold drop-shadow text-3xl sm:text-4xl md:text-[42px] leading-tight text-balance lg:whitespace-nowrap text-white">
                  {PRINT_SUCCESS_SCRIPT.readyTitle}
                </h1>

                {/* Required privacy confirmation, shown only once the photo is actually deleted.
                    Space is reserved so the layout doesn't shift when it appears. */}
                <p
                  role="status"
                  className={`mt-3 flex items-center justify-center lg:justify-start gap-2 text-white/90 text-lg font-medium k-enter k-d1 ${
                    photoDeleted ? '' : 'invisible'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                  {PRINT_SUCCESS_SCRIPT.photoDeleted}
                </p>
              </div>

              {/* Done spans the column. 32px above it; the link's text sits 16px below
                  it (8px gap + the link's own 8px padding) */}
              <div className="mt-8 flex flex-col items-center lg:items-start gap-2 w-full k-enter k-d2">
                <button
                  onClick={() => onDone?.()}
                  className="k-btn-primary k-btn-on-canvas w-full tabular-nums"
                >
                  {PRINT_SUCCESS_SCRIPT.doneButton} ({autoAdvanceRemaining})
                </button>

                <button
                  onClick={() => onPaperJam?.()}
                  className="lg:-ml-4 px-4 py-2 rounded-xl text-white/85 hover:text-white hover:bg-white/10 text-lg font-medium underline underline-offset-4 decoration-white/40 transition active:scale-[0.97]"
                >
                  {PRINT_SUCCESS_SCRIPT.noPrintLink}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right: dispenser slot — the photo slides out, pointing at the tray below */}
        <div className="shrink-0 flex justify-center">
          <div className="rounded-3xl bg-white/10 border border-white/15 p-5 w-[300px] max-w-full k-enter k-d1">
            <div className="relative flex flex-col items-center">
              {/* Printer slot */}
              <div className="z-10 h-5 w-full rounded-full border-2 border-teal-950 bg-teal-950 shadow-inner" />

              {/* Photo emerging */}
              <div className="relative -mt-2 h-56 w-52 overflow-hidden">
                <div
                  className="mx-auto w-48 rounded-lg bg-white p-2 pb-3 shadow-xl transition-transform duration-300"
                  style={{
                    transform: `translateY(${isFinished ? '14px' : `${-164 + progress * 1.79}px`})`,
                  }}
                >
                  {chosenPhoto ? (
                    <img
                      src={chosenPhoto}
                      alt="Printing souvenir"
                      className="aspect-[4/3] w-full rounded object-cover"
                    />
                  ) : (
                    <div className="aspect-[4/3] w-full rounded bg-teal-800/20" />
                  )}
                  <div className="mt-2 flex items-center justify-center gap-1.5 text-brand">
                    <Printer className="w-3 h-3" />
                    <span className="text-[10px] font-bold tracking-[0.12em]">
                      CATHAY PACIFIC
                    </span>
                  </div>
                </div>
              </div>

              {/* Cue pointing at the tray below */}
              <div className="mt-2 flex flex-col items-center gap-1 text-teal-100">
                <ArrowDown
                  className={`h-8 w-8 stroke-[3] ${isFinished ? 'animate-bounce' : ''}`}
                  aria-hidden="true"
                />
                <span className="text-center text-lg font-extrabold text-pretty">
                  {isFinished ? PRINT_SUCCESS_SCRIPT.readyBody : 'Photo comes out here'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


// 5b. PAPER JAM RECOVERY VIEW (Alternate screen when paper jam is reported)
// "Holding pattern": a small plane circles the printer, then flies off and
// the screen hands back to PRINT_PHOTO at 6s (reprint, then the finished screen).
const JAM_RECOVERY_MS = 6000;
const JAM_EXIT_MS = 800; // plane flies off + circle settles in the last 0.8s

// Trail dots behind the plane: angle (deg, counter-clockwise from the plane),
// size and opacity taper off further from the plane.
const ORBIT_TRAIL = Array.from({ length: 9 }, (_, i) => ({
  angle: 16 + i * 11,
  size: 7.2 - i * 0.6,
  opacity: 0.85 - i * 0.09,
}));
const ORBIT_RADIUS = 46; // % of the orbit box

export const PaperJamRecoveryView: React.FC<
  ViewProps & { chosenPhoto?: string; onResolved?: () => void; showDevSkip?: boolean }
> = ({ onResolved, showDevSkip = false }) => {
  const [filling, setFilling] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [staffCalled, setStaffCalled] = useState(false);

  // Latest onResolved without restarting the timers when the parent re-renders
  const onResolvedRef = useRef(onResolved);
  useEffect(() => {
    onResolvedRef.current = onResolved;
  });

  useEffect(() => {
    NikiSpeechService.shared.speak(PAPER_JAM_REASSURANCE, 'CALM');

    // Start the fill on the next frame so the bar animates from 0
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setFilling(true)),
    );
    const timers = [
      ...PAPER_JAM_SCRIPT.statuses.slice(1).map((st, i) =>
        setTimeout(() => setStatusIndex(i + 1), st.at),
      ),
      setTimeout(() => setExiting(true), JAM_RECOVERY_MS - JAM_EXIT_MS),
      setTimeout(() => onResolvedRef.current?.(), JAM_RECOVERY_MS),
    ];

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      // Never let the line bleed into the next screen
      NikiSpeechService.shared.stop();
    };
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-6 sm:p-8 select-none overflow-hidden">
      <div className="flex flex-col items-center w-full max-w-5xl">
        {/* Printer in a white circle, with a plane in a holding pattern */}
        <div className="relative w-[179px] h-[179px] sm:w-[205px] sm:h-[205px] flex items-center justify-center k-enter">
          <div
            className={`k-reduce-glow w-[102px] h-[102px] sm:w-[115px] sm:h-[115px] rounded-full bg-white shadow-xl shadow-black/20 flex items-center justify-center ${
              exiting ? 'k-settle' : ''
            }`}
          >
            <Printer className="w-11 h-11 sm:w-[51px] sm:h-[51px] text-brand" strokeWidth={2} />
          </div>

          <div className="k-orbit-wrap absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute inset-0 k-orbit">
              {ORBIT_TRAIL.map((dot) => {
                const rad = (-dot.angle * Math.PI) / 180;
                return (
                  <span
                    key={dot.angle}
                    className="absolute rounded-full bg-white transition-opacity duration-500"
                    style={{
                      width: dot.size,
                      height: dot.size,
                      left: `${50 + ORBIT_RADIUS * Math.sin(rad)}%`,
                      top: `${50 - ORBIT_RADIUS * Math.cos(rad)}%`,
                      transform: 'translate(-50%, -50%)',
                      opacity: exiting ? 0 : dot.opacity,
                    }}
                  />
                );
              })}
              {/* Plane at the top of the loop, nose along the clockwise path */}
              <div
                className={`absolute left-1/2 ${exiting ? 'k-fly-off' : ''}`}
                style={{ top: `${50 - ORBIT_RADIUS}%`, transform: 'translate(-50%, -50%)' }}
              >
                <Plane
                  className="w-[29px] h-[29px] sm:w-8 sm:h-8 text-white fill-white drop-shadow-md"
                  style={{ transform: 'rotate(45deg)' }}
                />
              </div>
            </div>
          </div>
        </div>

        <h1
          className={`mt-5 font-extrabold text-[25px] sm:text-[34px] md:text-[42px] leading-tight text-balance drop-shadow k-enter k-d1 ${
            exiting ? 'text-white' : 'k-shimmer'
          }`}
        >
          {PAPER_JAM_SCRIPT.headline}
        </h1>

        <p className="mt-3 text-teal-50 text-lg md:text-[19px] max-w-3xl text-pretty k-enter k-d2">
          {PAPER_JAM_SCRIPT.body}
        </p>

        <div className="mt-8 w-[230px] sm:w-[307px] md:w-[358px] k-enter k-d3">
          <div
            role="progressbar"
            aria-label={PAPER_JAM_SCRIPT.statuses[statusIndex].text}
            className="h-[11px] bg-black/30 rounded-full overflow-hidden shadow-inner"
          >
            <div
              className="k-jam-bar h-full w-full origin-left rounded-full bg-gradient-to-r from-teal-200 via-teal-300 to-white"
              style={{
                transform: `scaleX(${filling ? 1 : 0})`,
                transition: `transform ${JAM_RECOVERY_MS}ms cubic-bezier(0.45, 0, 0.55, 1)`, // ease-in-out
              }}
            />
          </div>
          {/* Status: stacked lines cross-fade in place */}
          <div className="relative mt-3 h-7" aria-live="polite">
            {PAPER_JAM_SCRIPT.statuses.map((st, i) => (
              <p
                key={st.text}
                className={`absolute inset-0 text-teal-100 text-lg font-medium transition-opacity duration-500 ${
                  i === statusIndex ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden={i !== statusIndex}
              >
                {st.text}
              </p>
            ))}
          </div>
        </div>

        {/* Secondary help, available from the start; fixed height so the
            confirmation swap doesn't nudge the centred group */}
        <div className="mt-4 h-10 flex items-center justify-center">
          {staffCalled ? (
            <p className="flex items-center gap-2 text-white text-lg font-medium k-enter" role="status">
              <CheckCircle2 className="w-5 h-5 text-teal-200" />
              {PAPER_JAM_SCRIPT.staffOnTheWay}
            </p>
          ) : (
            <button
              onClick={() => setStaffCalled(true)}
              className="px-4 py-2 rounded-xl text-white/85 hover:text-white hover:bg-white/10 text-lg font-medium underline underline-offset-4 decoration-white/40 transition active:scale-[0.97]"
            >
              {PAPER_JAM_SCRIPT.callStaff}
            </button>
          )}
        </div>
      </div>

      {/* Dev skip for the presentation (Dev mode only) */}
      {showDevSkip && onResolved && (
        <button
          onClick={onResolved}
          className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition active:scale-95"
        >
          {PAPER_JAM_SCRIPT.skipButton}
        </button>
      )}
    </div>
  );
};

// 6. PRINT SUCCESS VIEW matching PrintSuccessView.swift
export const PrintSuccessView: React.FC<
  ViewProps & { chosenPhoto?: string; onFinish?: () => void }
> = ({ deviceIdiom = 'pad', chosenPhoto, onFinish }) => {
  const [secondsRemaining, setSecondsRemaining] = useState(5);

  // Latest onFinish without restarting the countdown when the parent re-renders
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  // The updater stays pure; the parent callback fires from an effect, not during render.
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (secondsRemaining === 0) onFinishRef.current?.();
  }, [secondsRemaining]);

  return (
    <div
      onClick={onFinish}
      className="w-full h-full flex flex-col items-center justify-center text-center p-6 sm:p-8 select-none cursor-pointer"
    >
      <PartyPopper aria-hidden="true" className="w-12 h-12 sm:w-14 sm:h-14 mb-3 text-teal-100 k-pop" />

      {chosenPhoto && (
        <div className="relative mb-4 w-48 h-36 sm:w-60 sm:h-44 rounded-2xl overflow-hidden border-4 border-white shadow-2xl bg-white k-enter k-d1">
          <img src={chosenPhoto} alt="Souvenir photo" className="w-full h-full object-cover" />
        </div>
      )}

      <h1 className="font-bold text-white drop-shadow text-3xl sm:text-4xl md:text-5xl lg:text-6xl k-enter k-d2">
        <ScrambleText text={PRINT_SUCCESS_SCRIPT.headline} delay={180} />
      </h1>
      <p className="mt-3 text-white/90 text-base sm:text-lg md:text-xl font-medium k-enter k-d3">
        {PRINT_SUCCESS_SCRIPT.collectLine}
      </p>

      <div className="mt-6 inline-flex items-center gap-3 px-4 py-2 rounded-full bg-brand-deep border border-teal-800/80 text-teal-100 text-xs sm:text-sm tabular-nums shadow-lg k-enter k-d4">
        <span>{PRINT_SUCCESS_SCRIPT.countdown} <strong>{secondsRemaining}s</strong></span>
        <span className="text-teal-200/80">{PRINT_SUCCESS_SCRIPT.tapToFinish}</span>
      </div>
    </div>
  );
};

// 7. GOODBYE VIEW matching GoodbyeView.swift with automatic reset back to IDLE
export const GoodbyeView: React.FC<ViewProps & { onComplete?: () => void }> = ({
  deviceIdiom = 'pad',
  onComplete,
}) => {
  // Latest onComplete without resetting the 2.5s timer when the parent re-renders
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      onCompleteRef.current?.();
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      onClick={onComplete}
      className="w-full h-full flex flex-col items-center justify-center text-center p-6 sm:p-8 select-none cursor-pointer"
    >
      <Plane aria-hidden="true" className="w-12 h-12 sm:w-14 sm:h-14 mb-4 text-teal-100 k-enter k-d1" />

      <h1 className="font-extrabold text-white drop-shadow text-3xl sm:text-4xl md:text-[42px] leading-tight text-balance k-enter k-d2">
        <ScrambleText text={GOODBYE_SCRIPT.headline} delay={140} />
      </h1>

      <p className="mt-3 text-white/85 text-lg max-w-2xl text-pretty k-enter k-d3">
        {GOODBYE_SCRIPT.body}
      </p>
    </div>
  );
};

// 8. THINKING VIEW matching ThinkingView.swift
export const ThinkingView: React.FC<ViewProps> = () => {
  return (
    <div className="w-full h-full flex flex-col justify-between select-none animate-pulse p-6 sm:p-8 md:p-12">
      <div className="space-y-4 pt-4">
        <div className="h-12 w-3/4 bg-white/30 rounded-xl" />
        <div className="h-16 w-1/2 bg-white/20 rounded-xl" />
      </div>

      <div className="w-full flex justify-center py-6">
        <div className="h-14 w-60 bg-white/30 rounded-2xl" />
      </div>

      <div className="flex justify-end pb-2">
        <div className="h-6 w-20 bg-white/20 rounded-lg" />
      </div>
    </div>
  );
};
