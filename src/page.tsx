import { useEffect, useRef, useState } from 'react';
import AstronautHud from './astronaut-hud';
import { MONUMENTS, type Monument } from './data/monuments';
import JivoneWordmark from './JivoneWordmark';
import LinkedInHoverMark, { LINKEDIN_URL } from './LinkedInHoverMark';
import MapGlobe from './map-globe';
import MonumentCarousel from './monument-carousel';

type MouseState = { x: number; y: number };

const clamp = (value: number) => Math.max(0, Math.min(1, value));

const INTERACTIVE_ENTER = 0.8;
const INTERACTIVE_HOLD = 0.82;
/** Idle auto-pilot duration from lock screen to interactive (~15s). */
const AUTO_PILOT_DURATION_S = 15;
const AUTO_PILOT_RATE = INTERACTIVE_ENTER / AUTO_PILOT_DURATION_S;
const SESSION_START = { coins: 10000, carbon: 50, silicon: 50 };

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

function LinkedInIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.23 0z" />
    </svg>
  );
}

export default function LandingPage() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mouse, setMouse] = useState<MouseState>({ x: 0, y: 0 });
  const [scrollUnlocked, setScrollUnlocked] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const touchY = useRef<number | null>(null);
  const scrollStopTimer = useRef<number | null>(null);
  const [quoteState, setQuoteState] = useState({ fuller: 0, vinci: 0 });
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [earthInteractiveLocked, setEarthInteractiveLocked] = useState(false);
  const [activeMonumentIndex, setActiveMonumentIndex] = useState(0);
  const [exitHoldProgress, setExitHoldProgress] = useState(0);
  const [coins, setCoins] = useState(SESSION_START.coins);
  const [carbon, setCarbon] = useState(SESSION_START.carbon);
  const [silicon, setSilicon] = useState(SESSION_START.silicon);
  const [enterStatus, setEnterStatus] = useState<string | null>(null);
  const [wordmarkHovered, setWordmarkHovered] = useState(false);
  const [hasCompletedRun, setHasCompletedRun] = useState(false);
  const scrollProgressRef = useRef(0);
  const earthInteractiveLockedRef = useRef(false);
  const exitHoldRef = useRef(0);
  const exitHoldDecayTimer = useRef<number | null>(null);
  const exitInteractivePhaseRef = useRef<() => void>(() => {});
  const autoPilotActiveRef = useRef(false);
  const autoPilotRafRef = useRef<number | null>(null);
  const enterStatusTimer = useRef<number | null>(null);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    earthInteractiveLockedRef.current = earthInteractiveLocked;
  }, [earthInteractiveLocked]);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsSmallScreen(window.innerWidth < 640);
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

    const stopAutoPilot = () => {
      autoPilotActiveRef.current = false;
      if (autoPilotRafRef.current !== null) {
        window.cancelAnimationFrame(autoPilotRafRef.current);
        autoPilotRafRef.current = null;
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
      stopAutoPilot();
      earthInteractiveLockedRef.current = false;
      setEarthInteractiveLocked(false);
      exitHoldRef.current = 0;
      setExitHoldProgress(0);
      clearExitHoldDecay();
      setScrollProgress(0);
      scrollProgressRef.current = 0;
      setQuoteState({ fuller: 0, vinci: 0 });
      setCoins(SESSION_START.coins);
      setCarbon(SESSION_START.carbon);
      setSilicon(SESSION_START.silicon);
      setEnterStatus(null);
      setHasCompletedRun(true);
    };
    exitInteractivePhaseRef.current = exitInteractivePhase;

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
      stopAutoPilot();
      earthInteractiveLockedRef.current = true;
      setEarthInteractiveLocked(true);
      setActiveMonumentIndex(0);
      exitHoldRef.current = 0;
      setExitHoldProgress(0);
      setScrollProgress(INTERACTIVE_HOLD);
      scrollProgressRef.current = INTERACTIVE_HOLD;
      setCoins(SESSION_START.coins);
      setCarbon(SESSION_START.carbon);
      setSilicon(SESSION_START.silicon);
      setEnterStatus(null);
      setHasCompletedRun(false);
    };

    const startAutoPilot = () => {
      if (autoPilotActiveRef.current || earthInteractiveLockedRef.current) return;
      autoPilotActiveRef.current = true;
      let last = performance.now();

      const tick = (now: number) => {
        if (!autoPilotActiveRef.current || earthInteractiveLockedRef.current) {
          autoPilotRafRef.current = null;
          return;
        }

        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const progress = scrollProgressRef.current;

        if (progress >= INTERACTIVE_ENTER) {
          enterInteractivePhase();
          return;
        }

        const next = Math.min(INTERACTIVE_ENTER, progress + AUTO_PILOT_RATE * dt);
        scrollProgressRef.current = next;
        setScrollProgress(next);

        if (next >= INTERACTIVE_ENTER) {
          enterInteractivePhase();
          return;
        }

        autoPilotRafRef.current = window.requestAnimationFrame(tick);
      };

      autoPilotRafRef.current = window.requestAnimationFrame(tick);
    };

    let moveCount = 0;
    const handleMove = (event: MouseEvent) => {
      setMouse({
        x: (event.clientX / window.innerWidth - 0.5) * 0.14,
        y: (event.clientY / window.innerHeight - 0.5) * 0.1,
      });

      if (!isTouchDevice && moveCount < 3) {
        moveCount += 1;
        if (moveCount >= 3) setScrollUnlocked(true);
      }
    };

    const advanceScene = (delta: number) => {
      setIsScrolling(true);
      if (scrollStopTimer.current !== null) window.clearTimeout(scrollStopTimer.current);
      scrollStopTimer.current = window.setTimeout(() => setIsScrolling(false), 120);

      if (earthInteractiveLockedRef.current) return;

      if (delta > 0) {
        startAutoPilot();
      } else if (delta < 0) {
        stopAutoPilot();
      }

      const progress = scrollProgressRef.current;
      const next = clamp(progress + delta);

      // Leave post-cycle landing copy once the user actually starts a new journey.
      if (delta > 0 && next > 0.06) {
        setHasCompletedRun(false);
      }

      if (delta > 0 && next >= INTERACTIVE_ENTER) {
        enterInteractivePhase();
        return;
      }

      scrollProgressRef.current = next;
      setScrollProgress(next);
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (!scrollUnlocked) return;

      if (earthInteractiveLockedRef.current) {
        if (event.deltaY > 0) {
          addExitHold(event.deltaY / 2600);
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
          addExitHold(pullDown / 160);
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
      stopAutoPilot();
    };
  }, [scrollUnlocked]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const sceneProgress = earthInteractiveLocked ? INTERACTIVE_HOLD : scrollProgress;

  // Lock title dissolves as HUD comes online.
  const logoProgress = clamp((sceneProgress - 0.06) / 0.14);
  const logoScale = 1 + logoProgress * 8;
  const logoOpacity = earthInteractiveLocked ? 0 : 1 - clamp((logoProgress - 0.35) / 0.65);

  // Astronaut HUD: fade in after lock, stay through quotes and interactive.
  const hudEnter = clamp((sceneProgress - 0.06) / 0.12);
  const hudOpacity = earthInteractiveLocked ? 1 : hudEnter;

  const isLockScreen = !earthInteractiveLocked && scrollProgress < 0.02;
  // After one cycle, keep tagline on the landing/title screen until the journey resumes.
  const showPostCycleTagline = hasCompletedRun && !earthInteractiveLocked && scrollProgress < 0.08;
  const showLinkedInIcon = isLockScreen && !hasCompletedRun && wordmarkHovered;

  const handleMonumentEnter = (monument: Monument) => {
    if (coins < monument.enterCost) return;
    setCoins((c) => c - monument.enterCost);
    setEnterStatus('Coming online…');
    if (enterStatusTimer.current !== null) window.clearTimeout(enterStatusTimer.current);
    enterStatusTimer.current = window.setTimeout(() => setEnterStatus(null), 2200);
  };

  useEffect(() => {
    return () => {
      if (enterStatusTimer.current !== null) window.clearTimeout(enterStatusTimer.current);
    };
  }, []);

  // Quotes
  const fullerEnter = clamp((sceneProgress - 0.22) / 0.1);
  const fullerExit = 1 - clamp((sceneProgress - 0.38) / 0.06);
  const fullerProgress = fullerEnter * fullerExit;
  const vinciEnter = clamp((sceneProgress - 0.4) / 0.1);
  const vinciExit = 1 - clamp((sceneProgress - 0.58) / 0.06);
  const vinciProgress = vinciEnter * vinciExit;

  // Earth approaches through the journey; no post-interactive flight.
  const earthProgress = clamp(sceneProgress / 0.75);
  const flightProgress = 0;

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
              motionActive={isScrolling || (!earthInteractiveLocked && scrollProgress > 0 && scrollProgress < INTERACTIVE_ENTER)}
              interactive={earthInteractiveLocked}
              monuments={MONUMENTS}
              activeMonumentIndex={activeMonumentIndex}
              onMonumentChange={setActiveMonumentIndex}
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04),transparent_55%)]" />
        </div>
      </div>

      <AstronautHud
        opacity={hudOpacity}
        carbon={carbon}
        silicon={silicon}
        coins={coins}
        title={earthInteractiveLocked ? MONUMENTS[activeMonumentIndex]?.name : undefined}
      />

      <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
        <div
          className="relative flex w-full max-w-[40rem] flex-col items-center px-4 sm:px-6 md:px-8"
          style={{
            opacity: logoOpacity,
            transform: `translate(${mouse.x * 20}px, ${mouse.y * 12}px) scale(${logoScale})`,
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
          <div
            className={`relative z-10 flex w-full flex-col items-center ${
              isLockScreen || showPostCycleTagline ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            onMouseEnter={() => setWordmarkHovered(true)}
            onMouseLeave={() => setWordmarkHovered(false)}
          >
            <JivoneWordmark mouse={mouse} />
            {/* Reserved under-title slot — constant height so the wordmark never shifts */}
            <div className="relative mt-5 flex min-h-[5.75rem] w-full max-w-md flex-col items-center justify-start gap-2.5 px-2 sm:min-h-[6.25rem] sm:gap-3">
              {/* Pre-cycle: LinkedIn mark centered under title */}
              <div className="absolute inset-x-0 top-2 flex justify-center">
                <LinkedInHoverMark visible={showLinkedInIcon && !showPostCycleTagline} />
              </div>
              {/* Post-cycle: tagline + LinkedIn row */}
              <p
                className={`text-center text-xs leading-5 text-white/70 transition-opacity duration-200 sm:text-sm sm:leading-6 md:text-base md:leading-7 ${
                  showPostCycleTagline ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                An attempt to build a true carbon-silicon community for the world.
              </p>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-2 text-white/55 transition-all duration-200 hover:text-white/85 ${
                  showPostCycleTagline ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-label="LinkedIn profile"
                tabIndex={showPostCycleTagline ? 0 : -1}
              >
                <LinkedInIcon />
                <span className="text-[0.65rem] tracking-[0.12em] sm:text-xs">for more info</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none fixed inset-0 z-30">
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
        </div>
      </div>

      {earthInteractiveLocked && (
        <>
          <MonumentCarousel
            monuments={MONUMENTS}
            activeIndex={activeMonumentIndex}
            coins={coins}
            onIndexChange={setActiveMonumentIndex}
            onEnter={handleMonumentEnter}
            statusMessage={enterStatus}
          />
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8">
            <div
              className="pointer-events-auto group flex cursor-pointer flex-col items-center gap-2 opacity-30 transition-opacity duration-200 hover:opacity-90"
              onClick={() => exitInteractivePhaseRef.current()}
            >
              <p className="text-center text-[0.65rem] tracking-[0.12em] text-white/80 sm:text-[0.72rem]">
                Swipe to travel · click to exit
              </p>
              <div className="h-1 w-28 overflow-hidden rounded-full bg-white/25 group-hover:bg-white/35">
                <div
                  className="h-full rounded-full bg-white/80 transition-[width] duration-100 ease-out"
                  style={{ width: `${exitHoldProgress * 100}%` }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
