import { useEffect, useRef, useState } from 'react';
import { MONUMENTS } from './data/monuments';
import JivoneWordmark from './JivoneWordmark';
import MapGlobe from './map-globe';
import MonumentCarousel from './monument-carousel';

type MouseState = { x: number; y: number };

const clamp = (value: number) => Math.max(0, Math.min(1, value));

const fullerQuote = [
  "God, to me, it seems, is a verb, not a noun, proper or improper;",
  "is the articulation—not the art, objective or subjective...",
  '- Buckminster Fuller',
];

const vinciQuote = [
  'Human subtlety will never devise an invention more beautiful, more simple or more direct than does nature',
  'because in her inventions nothing is lacking, and nothing is superfluous.',
  '- Leonardo da Vinci',
];

export default function LandingPage() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mouse, setMouse] = useState<MouseState>({ x: 0, y: 0 });
  const [scrollUnlocked, setScrollUnlocked] = useState(false);
  const [mouseMoves, setMouseMoves] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const touchY = useRef<number | null>(null);
  const scrollStopTimer = useRef<number | null>(null);
  const [quoteState, setQuoteState] = useState({ fuller: 0, vinci: 0 });
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [earthInteractiveLocked, setEarthInteractiveLocked] = useState(false);
  const [activeMonumentIndex, setActiveMonumentIndex] = useState(0);
  const [exitHoldProgress, setExitHoldProgress] = useState(0);
  const scrollProgressRef = useRef(0);
  const earthInteractiveLockedRef = useRef(false);
  const exitHoldRef = useRef(0);
  const exitHoldDecayTimer = useRef<number | null>(null);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    earthInteractiveLockedRef.current = earthInteractiveLocked;
  }, [earthInteractiveLocked]);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsSmallScreen(window.innerWidth < 640); // Tailwind's 'sm' breakpoint is 640px
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => {
      window.removeEventListener('resize', checkScreenSize);
    };
  }, []);

  useEffect(() => {
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    if (isTouchDevice) setScrollUnlocked(true);

    const clearExitHoldDecay = () => {
      if (exitHoldDecayTimer.current !== null) {
        window.clearInterval(exitHoldDecayTimer.current);
        exitHoldDecayTimer.current = null;
      }
    };

    const startExitHoldDecay = () => {
      clearExitHoldDecay();
      exitHoldDecayTimer.current = window.setInterval(() => {
        if (exitHoldRef.current <= 0) return;
        exitHoldRef.current = Math.max(0, exitHoldRef.current - 0.012);
        setExitHoldProgress(exitHoldRef.current);
      }, 40);
    };

    const exitInteractivePhase = () => {
      earthInteractiveLockedRef.current = false;
      setEarthInteractiveLocked(false);
      exitHoldRef.current = 0;
      setExitHoldProgress(0);
      clearExitHoldDecay();
      setScrollProgress(0.85);
      scrollProgressRef.current = 0.85;
    };

    const addExitHold = (amount: number) => {
      exitHoldRef.current = Math.min(1, exitHoldRef.current + amount);
      setExitHoldProgress(exitHoldRef.current);
      if (exitHoldRef.current >= 1) {
        exitInteractivePhase();
        return;
      }
      startExitHoldDecay();
    };

    const enterInteractivePhase = () => {
      earthInteractiveLockedRef.current = true;
      setEarthInteractiveLocked(true);
      setActiveMonumentIndex(0);
      exitHoldRef.current = 0;
      setExitHoldProgress(0);
      setScrollProgress(0.78);
      scrollProgressRef.current = 0.78;
    };

    const handleMove = (event: MouseEvent) => {
      setMouse({
        x: (event.clientX / window.innerWidth - 0.5) * 0.14,
        y: (event.clientY / window.innerHeight - 0.5) * 0.1,
      });

      if (!isTouchDevice) {
        setMouseMoves((count) => {
          const nextCount = Math.min(count + 1, 3);
          if (nextCount === 3) setScrollUnlocked(true);
          return nextCount;
        });
      }
    };

    const advanceScene = (delta: number) => {
      setIsScrolling(true);
      if (scrollStopTimer.current !== null) window.clearTimeout(scrollStopTimer.current);
      scrollStopTimer.current = window.setTimeout(() => setIsScrolling(false), 120);

      const progress = scrollProgressRef.current;

      if (
        !earthInteractiveLockedRef.current &&
        delta > 0 &&
        progress >= 0.72 &&
        progress < 0.84
      ) {
        enterInteractivePhase();
        return;
      }

      if (earthInteractiveLockedRef.current) return;

      setScrollProgress((current) => {
        const resetSpeed = current >= 0.94 ? 0.12 : 1;
        const nextProgress = current + delta * resetSpeed;
        const wrapped = ((nextProgress % 1) + 1) % 1;
        scrollProgressRef.current = wrapped;
        return wrapped;
      });
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (!scrollUnlocked) return;

      if (earthInteractiveLockedRef.current) {
        if (event.deltaY > 0) {
          addExitHold(event.deltaY / 5200);
        } else {
          exitHoldRef.current = Math.max(0, exitHoldRef.current - 0.02);
          setExitHoldProgress(exitHoldRef.current);
        }
        return;
      }

      advanceScene(event.deltaY / 4200);
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchY.current = event.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (event: TouchEvent) => {
      event.preventDefault();
      const nextY = event.touches[0]?.clientY;
      if (!scrollUnlocked || nextY === undefined || touchY.current === null) return;

      if (earthInteractiveLockedRef.current) {
        const pullDown = nextY - touchY.current;
        if (pullDown > 0) {
          addExitHold(pullDown / 320);
        } else {
          exitHoldRef.current = Math.max(0, exitHoldRef.current - 0.015);
          setExitHoldProgress(exitHoldRef.current);
        }
        touchY.current = nextY;
        return;
      }

      advanceScene((touchY.current - nextY) / 2800);
      touchY.current = nextY;
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      if (scrollStopTimer.current !== null) window.clearTimeout(scrollStopTimer.current);
      clearExitHoldDecay();
    };
  }, [scrollUnlocked]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const sceneProgress = earthInteractiveLocked ? 0.78 : scrollProgress;
  const logoProgress = clamp((sceneProgress - 0.08) / 0.16);
  const returnProgress = clamp((sceneProgress - 0.94) / 0.06);
  const earthProgress = clamp(sceneProgress / 0.5) * (1 - returnProgress);
  const iframeProgress = clamp((sceneProgress - 0.84) / 0.08) * (1 - returnProgress);
  const flightProgress = clamp((sceneProgress - 0.84) / 0.08) * (1 - returnProgress);
  const fullerEnter = clamp((sceneProgress - 0.3) / 0.16);
  const fullerExit = 1 - clamp((sceneProgress - 0.54) / 0.07);
  const fullerProgress = fullerEnter * fullerExit * (1 - iframeProgress) * (1 - returnProgress);
  const vinciProgress = clamp((sceneProgress - 0.61) / 0.14) * (1 - iframeProgress) * (1 - returnProgress);
  const logoScale = 1 + logoProgress * 10;
  const logoOpacity = Math.max(1 - clamp((logoProgress - 0.55) / 0.45), returnProgress);
  const returnedLogoScale = logoScale + (1 - logoScale) * returnProgress;
  const fullerY = 105 - fullerProgress * 90;
  const vinciY = 105 - vinciProgress * 90;

  useEffect(() => {
    if (fullerProgress > 0.3) setQuoteState((q) => ({ ...q, fuller: 1 }));
    if (fullerProgress > 0.6) setQuoteState((q) => ({ ...q, fuller: 2 }));
    if (fullerProgress > 0.9) setQuoteState((q) => ({ ...q, fuller: 3 }));
    if (fullerProgress < 0.1) setQuoteState((q) => ({ ...q, fuller: 0 }));
  }, [fullerProgress]);

  useEffect(() => {
    if (vinciProgress > 0.3) setQuoteState((q) => ({ ...q, vinci: 1 }));
    if (vinciProgress > 0.6) setQuoteState((q) => ({ ...q, vinci: 2 }));
    if (vinciProgress > 0.9) setQuoteState((q) => ({ ...q, vinci: 3 }));
    if (vinciProgress < 0.1) setQuoteState((q) => ({ ...q, vinci: 0 }));
  }, [vinciProgress]);

  return (
    <div
      className="relative h-[100svh] overflow-hidden bg-black text-white"
      style={{ fontFamily: 'Verdana, Geneva, Tahoma, sans-serif' }}
    >
      <div className={`fixed inset-0 ${earthInteractiveLocked ? 'z-30' : 'z-0'}`}>
        <div className="relative h-screen w-full overflow-hidden">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.22),transparent_30%),radial-gradient(circle_at_80%_15%,rgba(255,214,150,0.14),transparent_28%),radial-gradient(circle_at_50%_80%,rgba(255,255,255,0.08),transparent_40%)]" />

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,5,13,0.35)_70%,rgba(1,3,8,0.72)_100%)]" />
          </div>
          <div
            className="absolute inset-0 opacity-90"
            style={{
              transform: earthInteractiveLocked ? 'none' : `translate(${mouse.x * 24}px, ${mouse.y * 16}px)`,
              pointerEvents: earthInteractiveLocked ? 'auto' : 'none',
            }}
          >
            <MapGlobe
              earthProgress={earthProgress}
              flightProgress={flightProgress}
              motionActive={isScrolling}
              interactive={earthInteractiveLocked}
              monuments={MONUMENTS}
              activeMonumentIndex={activeMonumentIndex}
              onMonumentChange={setActiveMonumentIndex}
            />
          </div>
          <div className="pointer-events-none absolute inset-.0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04),transparent_55%)]" />
        </div>
      </div>

      <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
        <div
          className="relative w-full max-w-[40rem] px-4 sm:px-6 md:px-8"
          style={{
            opacity: earthInteractiveLocked ? 0 : logoOpacity,
            transform: `translate(${mouse.x * 20}px, ${mouse.y * 12}px) scale(${returnedLogoScale})`,
            transition: 'opacity 220ms linear, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 rounded-full blur-3xl"
            style={{
              background: `radial-gradient(circle at ${50 + mouse.x * 32}% ${50 + mouse.y * 24}%, rgba(255,230,180,0.28), rgba(255,230,180,0.08) 32%, transparent 70%)`,
              transform: 'scale(1.12)',
            }}
          />
          <div className="relative z-10 flex justify-center">
            <JivoneWordmark mouse={mouse} />
          </div>
        </div>
      </div>

      <div className="pointer-events-none fixed inset-0 z-20">
        <div className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden bg-transparent px-4 py-6 sm:px-6 md:px-10 lg:px-16">
          <div className="relative flex-1">
            {isSmallScreen ? (
              <>
                <div
                  className="absolute inset-0 flex items-center justify-center text-center transition-[opacity,transform] duration-200 ease-out"
                  style={{
                    opacity: earthInteractiveLocked ? 0 : fullerProgress * 0.95,
                    transform: `translateY(${fullerY}px)`,
                    pointerEvents: 'none',
                  }}
                >
                  <p className="max-w-[17rem] text-base leading-6 text-white/85 sm:text-lg sm:leading-7">
                    {fullerQuote.map((line, i) => (
                      <span
                        key={i}
                        className={`transition-opacity duration-500 ${quoteState.fuller > i ? 'opacity-100' : 'opacity-0'}`}
                      >
                        {line}{' '}
                      </span>
                    ))}
                  </p>
                </div>
                <div
                  className="absolute inset-0 flex items-center justify-center text-center transition-[opacity,transform] duration-200 ease-out"
                  style={{
                    opacity: earthInteractiveLocked ? 0 : vinciProgress * 0.95,
                    transform: `translateY(${vinciY}px)`,
                    pointerEvents: 'none',
                  }}
                >
                  <p className="max-w-[17rem] text-base leading-6 text-white/85 sm:text-lg sm:leading-7">
                    {vinciQuote.map((line, i) => (
                      <span
                        key={i}
                        className={`transition-opacity duration-500 ${quoteState.vinci > i ? 'opacity-100' : 'opacity-0'}`}
                      >
                        {line}{' '}
                      </span>
                    ))}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div
                  className="absolute left-3 top-[9%] max-w-[17rem] text-left transition-[opacity,transform] duration-200 ease-out sm:left-8 sm:max-w-[19rem] md:left-12 md:max-w-[21rem] lg:left-16 lg:max-w-[23rem] sm:w-1/2 sm:max-w-none sm:pr-8"
                  style={{
                    opacity: earthInteractiveLocked ? 0 : fullerProgress * 0.95,
                    transform: `translateY(${fullerY}px)`,
                  }}
                >
                  <p className="text-base leading-6 text-white/85 sm:text-lg sm:leading-7">
                    {fullerQuote.map((line, i) => (
                      <span
                        key={i}
                        className={`transition-opacity duration-500 ${quoteState.fuller > i ? 'opacity-100' : 'opacity-0'}`}
                      >
                        {line}{' '}
                      </span>
                    ))}
                  </p>
                </div>

                <div
                  className="absolute right-3 top-[9%] max-w-[17rem] text-left transition-[opacity,transform] duration-200 ease-out sm:right-8 sm:max-w-[19rem] md:right-12 md:max-w-[21rem] lg:right-16 lg:max-w-[23rem] sm:w-1/2 sm:max-w-none sm:pl-8 sm:text-right"
                  style={{
                    opacity: earthInteractiveLocked ? 0 : vinciProgress * 0.95,
                    transform: `translateY(${vinciY}px)`,
                  }}
                >
                  <p className="text-base leading-6 text-white/85 sm:text-lg sm:leading-7">
                    {vinciQuote.map((line, i) => (
                      <span
                        key={i}
                        className={`transition-opacity duration-500 ${quoteState.vinci > i ? 'opacity-100' : 'opacity-0'}`}
                      >
                        {line}{' '}
                      </span>
                    ))}
                  </p>
                </div>
              </>
            )}
          </div>

          {!scrollUnlocked && (
            <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center text-[0.72rem] tracking-[0.12em] text-white/45">
              Move to awaken · {mouseMoves}/3
            </p>
          )}
        </div>
      </div>

      {earthInteractiveLocked && (
        <>
          <MonumentCarousel
            monuments={MONUMENTS}
            activeIndex={activeMonumentIndex}
            onIndexChange={setActiveMonumentIndex}
          />
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 pb-8">
          <p className="text-center text-[0.72rem] tracking-[0.12em] text-white/55">
            Swipe to travel · pull down and hold to continue
          </p>
          <div className="h-1 w-28 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-white/75 transition-[width] duration-100 ease-out"
              style={{ width: `${exitHoldProgress * 100}%` }}
            />
          </div>
        </div>
        </>
      )}
    </div>
  );
}
