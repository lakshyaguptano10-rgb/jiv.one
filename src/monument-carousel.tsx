import { useRef } from 'react';
import type { Monument } from './data/monuments';

type MonumentCarouselProps = {
  monuments: Monument[];
  activeIndex: number;
  onIndexChange: (index: number) => void;
};

const SWIPE_THRESHOLD = 40;

export default function MonumentCarousel({
  monuments,
  activeIndex,
  onIndexChange,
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

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-6 pt-10 sm:px-10 sm:pt-12 md:pt-14">
      <p
        key={activeMonument.id}
        className="pointer-events-auto max-w-md cursor-grab touch-none select-none text-center text-base leading-7 text-white/82 transition-opacity duration-200 ease-out active:cursor-grabbing sm:max-w-lg sm:text-lg sm:leading-8"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {activeMonument.description}
      </p>
    </div>
  );
}
