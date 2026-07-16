import { useRef } from 'react';
import type { Monument } from './data/monuments';
import { CoinIcon } from './astronaut-hud';

type MonumentCarouselProps = {
  monuments: Monument[];
  activeIndex: number;
  coins: number;
  onIndexChange: (index: number) => void;
  onEnter: (monument: Monument) => void;
  statusMessage?: string | null;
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

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-16 sm:px-10 sm:pt-28 md:pt-32">
      <div
        key={activeMonument.id}
        className="pointer-events-auto flex max-w-sm touch-none select-none flex-col items-center gap-3 text-center transition-opacity duration-200 ease-out sm:max-w-lg sm:gap-4"
      >
        <p
          className="cursor-grab px-1 text-xs leading-5 text-white/75 active:cursor-grabbing sm:text-sm sm:leading-6"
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
          className={`flex flex-row items-center gap-2 transition-opacity ${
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
      </div>
    </div>
  );
}
