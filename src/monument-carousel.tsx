import { useRef } from 'react';
import type { Monument } from './data/monuments';
import type { CalloutScreenPos } from './map-globe';
import { CoinIcon } from './astronaut-hud';

type MonumentCarouselProps = {
  monuments: Monument[];
  activeIndex: number;
  coins: number;
  onIndexChange: (index: number) => void;
  onEnter: (monument: Monument) => void;
  statusMessage?: string | null;
  calloutPos?: CalloutScreenPos | null;
};

const SWIPE_THRESHOLD = 40;

function GreenTriangle() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className="text-emerald-400"
      style={{
        filter:
          'drop-shadow(0 0 4px rgba(52,211,153,0.85)) drop-shadow(0 0 10px rgba(16,185,129,0.55))',
      }}
    >
      <path d="M4 2.5v11L13.5 8 4 2.5z" fill="currentColor" />
    </svg>
  );
}

export default function MonumentCarousel({
  monuments,
  activeIndex,
  coins,
  onIndexChange,
  onEnter,
  statusMessage,
  calloutPos,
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

  const canEnter = coins >= activeMonument.enterCost;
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
        transition: 'opacity 180ms ease-out',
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

        <button
          type="button"
          disabled={!canEnter}
          onClick={() => onEnter(activeMonument)}
          className={`flex flex-row items-center gap-2 rounded-md bg-black/35 px-2.5 py-1.5 backdrop-blur-[2px] transition-opacity ${
            canEnter ? 'cursor-pointer' : 'cursor-not-allowed'
          }`}
          aria-label={`Enter for ${activeMonument.enterCost.toLocaleString()} coins`}
        >
          <GreenTriangle />
          <span
            className={`flex items-center gap-1 font-mono text-[0.7rem] tracking-wider ${
              canEnter ? 'text-zinc-200' : 'text-white/25'
            }`}
          >
            <CoinIcon className={canEnter ? 'text-zinc-300' : 'text-white/25'} />
            {activeMonument.enterCost.toLocaleString()}
          </span>
        </button>

        {statusMessage ? (
          <p className="font-mono text-[0.65rem] tracking-[0.12em] text-emerald-300/80">{statusMessage}</p>
        ) : null}

        {/* Leader line toward building */}
        <div
          className="pointer-events-none mx-auto h-5 w-px bg-gradient-to-b from-white/45 to-transparent"
          aria-hidden
        />
      </div>
    </div>
  );
}
