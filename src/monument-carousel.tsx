import { useRef } from 'react';
import type { Monument } from './data/monuments';
import type { CalloutScreenPos } from './map-globe';
import { CoinIcon } from './astronaut-hud';

type MonumentCarouselProps = {
  monuments: Monument[];
  activeIndex: number;
  onIndexChange: (index: number) => void;
  calloutPos?: CalloutScreenPos | null;
  coins: number;
  unlocked: string[];
  /** Shown when the visitor can't afford this site yet. */
  earnHint: string;
  onUnlock: (monument: Monument) => void;
};

const SWIPE_THRESHOLD = 40;

export default function MonumentCarousel({
  monuments,
  activeIndex,
  onIndexChange,
  calloutPos,
  coins,
  unlocked,
  earnHint,
  onUnlock,
}: MonumentCarouselProps) {
  const dragStartX = useRef(0);
  const isDragging = useRef(false);
  const activeMonument = monuments[activeIndex];

  const applySwipe = (totalDeltaX: number) => {
    if (Math.abs(totalDeltaX) <= SWIPE_THRESHOLD) return;
    const next =
      totalDeltaX > 0
        ? (activeIndex - 1 + monuments.length) % monuments.length
        : (activeIndex + 1) % monuments.length;
    onIndexChange(next);
  };

  const handlePointerDown = (event: React.PointerEvent) => {
    isDragging.current = true;
    dragStartX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    if (!isDragging.current) return;
    const totalDeltaX = event.clientX - dragStartX.current;
    applySwipe(totalDeltaX);
    isDragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  if (!activeMonument) return null;

  const isUnlocked = unlocked.includes(activeMonument.id);
  const canUnlock = coins >= activeMonument.enterCost;
  const anchored = Boolean(calloutPos?.visible);
  const left = calloutPos?.x ?? window.innerWidth / 2;
  const top = calloutPos?.y ?? window.innerHeight * 0.35;

  return (
    <div
      data-no-advance
      className="pointer-events-none fixed z-40"
      style={{
        left,
        top,
        transform: 'translate(-50%, calc(-100% - 12px))',
        opacity: anchored ? 1 : 0,
        // Hidden callouts must not catch taps meant for the globe.
        visibility: anchored ? 'visible' : 'hidden',
        transition: 'opacity 180ms ease-out, visibility 180ms',
      }}
    >
      <div
        key={activeMonument.id}
        className="pointer-events-auto flex max-w-[16rem] touch-none select-none flex-col items-center gap-2 text-center sm:max-w-xs sm:gap-2.5"
      >
        <p
          className="cursor-grab px-1 text-[0.7rem] leading-4 text-white/75 active:cursor-grabbing sm:text-xs sm:leading-5"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {activeMonument.description}
        </p>

        <div className="flex items-center justify-center gap-2">
          <a
            href="https://jiv.one"
            target="_blank"
            rel="noopener noreferrer"
            data-no-advance
            className="cursor-pointer whitespace-nowrap rounded-md bg-black/35 px-2.5 py-1.5 font-mono text-[0.7rem] tracking-wider text-zinc-200 backdrop-blur-[2px]"
          >
            Meet the Base →
          </a>
          {isUnlocked ? null : (
            <button
              type="button"
              disabled={!canUnlock}
              onClick={() => onUnlock(activeMonument)}
              className="flex items-center gap-1 rounded-md bg-black/35 px-2 py-1.5 text-[0.65rem] text-white/60 enabled:cursor-pointer enabled:text-white"
            >
              Unlock <CoinIcon className="" /> {activeMonument.enterCost.toLocaleString()}
            </button>
          )}
        </div>
        {isUnlocked ? (
          <p className="text-[0.65rem] text-emerald-300">Unlocked · opening soon</p>
        ) : canUnlock ? null : (
          <p className="text-[0.65rem] text-white/60">{earnHint}</p>
        )}

        {/* Leader line toward building */}
        <div
          className="pointer-events-none mx-auto h-5 w-px bg-gradient-to-b from-white/45 to-transparent"
          aria-hidden
        />
      </div>
    </div>
  );
}
