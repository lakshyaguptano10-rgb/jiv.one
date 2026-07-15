import { useCallback, useEffect, useRef, useState } from 'react';
import JivoneWordmark from './JivoneWordmark';
import MapGlobe from './map-globe';

type MouseState = { x: number; y: number };

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function LandingPage() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mouse, setMouse] = useState<MouseState>({ x: 0, y: 0 });
  const [scrollUnlocked, setScrollUnlocked] = useState(false);
  const [mouseMoves, setMouseMoves] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const touchY = useRef<number | null>(null);
  const scrollStopTimer = useRef<number | null>(null);
  useEffect(() => {
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    if (isTouchDevice) setScrollUnlocked(true);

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
      setScrollProgress((progress) => {
        const resetSpeed = progress >= 0.94 ? 0.12 : 1;
        const nextProgress = progress + delta * resetSpeed;
        return ((nextProgress % 1) + 1) % 1;
      });
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (scrollUnlocked) advanceScene(event.deltaY / 4200);
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchY.current = event.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (event: TouchEvent) => {
      event.preventDefault();
      const nextY = event.touches[0]?.clientY;
      if (!scrollUnlocked || nextY === undefined || touchY.current === null) return;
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
    };
  }, [scrollUnlocked]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const logoProgress = clamp((scrollProgress - 0.08) / 0.48);
  const returnProgress = clamp((scrollProgress - 0.94) / 0.06);
  const earthProgress = clamp(scrollProgress / 0.5) * (1 - returnProgress);
  const iframeProgress = clamp((scrollProgress - 0.84) / 0.08) * (1 - returnProgress);
  const flightProgress = clamp((scrollProgress - 0.84) / 0.08) * (1 - returnProgress);
  const fullerProgress = clamp((scrollProgress - 0.5) / 0.16) * (1 - iframeProgress);
  const vinciProgress = clamp((scrollProgress - 0.67) / 0.16) * (1 - iframeProgress);
  const logoScale = 1 + logoProgress * 10;
  const logoOpacity = Math.max(1 - clamp((logoProgress - 0.55) / 0.45), returnProgress);
  const returnedLogoScale = logoScale + (1 - logoScale) * returnProgress;
  const fullerY = 105 - fullerProgress * 90;
  const vinciY = 105 - vinciProgress * 90;

  return (
    <div
      className="relative h-[100svh] overflow-hidden bg-black text-white"
      style={{ fontFamily: 'Verdana, Geneva, Tahoma, sans-serif' }}
    >
      <div className="fixed inset-0 z-0">
        <div className="relative h-screen w-full overflow-hidden">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.22),transparent_30%),radial-gradient(circle_at_80%_15%,rgba(255,214,150,0.14),transparent_28%),radial-gradient(circle_at_50%_80%,rgba(255,255,255,0.08),transparent_40%)]" />
            <div className="absolute inset-0 opacity-70" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)', backgroundSize: '180px 180px' }} />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,5,13,0.35)_70%,rgba(1,3,8,0.72)_100%)]" />
          </div>
          <div className="absolute inset-0 opacity-90" style={{ transform: `translate(${mouse.x * 12}px, ${mouse.y * 8}px)` }}>
            <MapGlobe earthProgress={earthProgress} flightProgress={flightProgress} motionActive={isScrolling} />
          </div>
          <div className="pointer-events-none absolute inset-.0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04),transparent_55%)]" />
        </div>
      </div>

      <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
        <div
          className="relative w-full max-w-[40rem] px-4 sm:px-6 md:px-8"
          style={{
            opacity: logoOpacity,
            transform: `translate(${mouse.x * 10}px, ${mouse.y * 6}px) scale(${returnedLogoScale})`,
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
            <div
              className="absolute left-3 top-[9%] max-w-[17rem] text-left transition-[opacity,transform] duration-200 ease-out sm:left-8 sm:max-w-[19rem] md:left-12 md:max-w-[21rem] lg:left-16 lg:max-w-[23rem]"
              style={{ opacity: fullerProgress * 0.95, transform: `translateY(${fullerY}px)` }}
            >
              <p className="text-[1.05rem] leading-8 text-white/85 sm:text-[1.2rem] sm:leading-9">
                “God, to me, it seems, is a verb, not a noun, proper or improper; is the articulation—not the art, objective or subjective..."
              </p>
              <p className="mt-4 text-[0.78rem] tracking-[0.12em] text-white/60">- Buckminster Fuller</p>
            </div>

            <div
              className="absolute right-3 top-[9%] max-w-[17rem] text-left transition-[opacity,transform] duration-200 ease-out sm:right-8 sm:max-w-[19rem] md:right-12 md:max-w-[21rem] lg:right-16 lg:max-w-[23rem]"
              style={{ opacity: vinciProgress * 0.95, transform: `translateY(${vinciY}px)` }}
            >
              <p className="text-[1.05rem] leading-8 text-white/85 sm:text-[1.2rem] sm:leading-9">
                “Human subtlety will never devise an invention more beautiful, more simple or more direct than does nature because in her inventions nothing is lacking, and nothing is superfluous."
              </p>
              <p className="mt-4 text-[0.78rem] tracking-[0.12em] text-white/60">- Leonardo da Vinci</p>
            </div>
          </div>

          {!scrollUnlocked && (
            <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center text-[0.72rem] tracking-[0.12em] text-white/45">
              Move to awaken · {mouseMoves}/3
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
