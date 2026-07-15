import { useEffect, useState } from 'react';
import JivoneWordmark from './JivoneWordmark';
import MapGlobe from './map-globe';

type MouseState = { x: number; y: number };

export default function LandingPage() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mouse, setMouse] = useState<MouseState>({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 0.14;
      const y = (event.clientY / window.innerHeight - 0.5) * 0.1;
      setMouse({ x, y });
    };

    const handleScroll = () => {
      const progress = window.scrollY / (document.body.scrollHeight - window.innerHeight);
      setScrollProgress(Math.max(0, Math.min(1, progress || 0)));
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const quoteOneAlpha = scrollProgress < 0.3
    ? Math.min(1, (scrollProgress - 0.08) / 0.22) * 0.95
    : scrollProgress < 0.6
      ? 1 - (scrollProgress - 0.3) / 0.3
      : 0;
  const quoteOneY = scrollProgress < 0.6 ? 80 - scrollProgress * 120 : 190;
  const quoteTwoAlpha = scrollProgress > 0.35 && scrollProgress < 0.75
    ? Math.min(1, (scrollProgress - 0.35) / 0.2)
    : scrollProgress >= 0.75
      ? Math.max(0, 1 - (scrollProgress - 0.75) / 0.2)
      : 0;
  const quoteTwoX = scrollProgress < 0.6 ? -24 : -8;
  const ctaAlpha = scrollProgress > 0.92 ? Math.min(1, (scrollProgress - 0.92) / 0.08) : 0;
  const titleAlpha = scrollProgress < 0.12 || scrollProgress > 0.92 ? 1 - Math.min(0.7, Math.max(0, Math.abs(scrollProgress - 0.5) * 0.8)) : 0;

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="absolute inset-0 z-0">
        <div className="relative h-screen w-full overflow-hidden">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.22),transparent_30%),radial-gradient(circle_at_80%_15%,rgba(255,214,150,0.14),transparent_28%),radial-gradient(circle_at_50%_80%,rgba(255,255,255,0.08),transparent_40%)]" />
            <div className="absolute inset-0 opacity-70" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)', backgroundSize: '180px 180px' }} />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,5,13,0.35)_70%,rgba(1,3,8,0.72)_100%)]" />
          </div>
          <div className="absolute inset-0 opacity-90" style={{ transform: `translate(${mouse.x * 12}px, ${mouse.y * 8}px)` }}>
            <MapGlobe />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04),transparent_55%)]" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        <div className="relative w-full max-w-[40rem] px-4 sm:px-6 md:px-8" style={{ transform: `translate(${mouse.x * 10}px, ${mouse.y * 6}px)` }}>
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

      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="pointer-events-none absolute inset-0 z-20 flex h-full w-full flex-col justify-between overflow-hidden bg-transparent px-4 py-6 sm:px-6 md:px-10 lg:px-16">
          <div className="relative flex-1">
            <div
              className="pointer-events-none absolute right-3 top-[18%] max-w-[20rem] text-left transition-all duration-500 sm:right-8 sm:max-w-[24rem] md:right-12 md:max-w-[28rem] lg:right-16 lg:max-w-[32rem]"
              style={{ opacity: quoteOneAlpha, transform: `translateY(${quoteOneY}px)` }}
            >
              <p className="text-[0.72rem] uppercase tracking-[0.42em] text-white/45">01 / manifesto</p>
              <p className="mt-3 text-[0.85rem] leading-7 text-white/80 sm:text-[0.95rem]">
                “God, to me, it seems, is a verb, not a noun, proper or improper; is the articulation—not the art, objective or subjective...”
              </p>
              <p className="mt-3 text-[0.72rem] uppercase tracking-[0.32em] text-white/55">Buckminster Fuller</p>
            </div>

            <div
              className="pointer-events-none absolute left-3 top-[24%] max-w-[20rem] text-left transition-all duration-500 sm:left-8 sm:max-w-[24rem] md:left-12 md:max-w-[28rem] lg:left-16 lg:max-w-[32rem]"
              style={{ opacity: quoteTwoAlpha, transform: `translateX(${quoteTwoX}px)` }}
            >
              <p className="text-[0.72rem] uppercase tracking-[0.42em] text-white/45">02 / anatomy</p>
              <p className="mt-3 text-[0.85rem] leading-7 text-white/80 sm:text-[0.95rem]">
                “Human subtlety will never devise an invention more beautiful, more simple or more direct than does nature because in her inventions nothing is lacking, and nothing is superfluous.”
              </p>
              <p className="mt-3 text-[0.72rem] uppercase tracking-[0.32em] text-white/55">Leonardo da Vinci</p>
            </div>
          </div>

          <div className="pointer-events-none flex w-full justify-center pb-4 sm:pb-8">
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto text-[0.78rem] uppercase tracking-[0.35em] text-white/70 transition hover:text-white"
              style={{ opacity: ctaAlpha }}
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

