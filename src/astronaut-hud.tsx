import type { ReactNode } from 'react';
import { PROFILE_REWARD_COINS } from './profile-generator/types';

type AstronautHudProps = {
  opacity?: number;
  carbon?: number;
  silicon?: number;
  coins?: number;
  title?: string;
  /** When true, skip glass blur rim so meters stay sharp over the globe. */
  interactive?: boolean;
  hasProfile?: boolean;
  profileRewardAvailable?: boolean;
  profilePulse?: boolean;
  onOpenProfile?: () => void;
};

function LeafIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-emerald-400/90">
      <path
        d="M5 19c6-1 10-5 12-12 1 7-2 13-8 15-2.5.8-4 .5-4-3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M9 14c2-3 4-5 8-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CircuitIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-sky-400/90">
      <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="14" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 7h4M7 10v4M17 10v4M14 17H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="14" cy="7" r="1.2" fill="currentColor" />
      <circle cx="7" cy="14" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Plain silver disc — no currency symbol. */
function CoinIcon({ className = 'text-zinc-300' }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className={`shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.22" />
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

function MeterBar({
  icon,
  value,
  colorClass,
  trackClass,
}: {
  icon: ReactNode;
  value: number;
  colorClass: string;
  trackClass: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {icon}
      <div className={`h-1 w-14 overflow-hidden rounded-full sm:w-24 md:w-28 ${trackClass}`}>
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-out ${colorClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

function ProfileGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-emerald-300/90">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function AstronautHud({
  opacity = 0,
  carbon = 50,
  silicon = 50,
  coins = 0,
  title,
  interactive = false,
  hasProfile = false,
  profileRewardAvailable = false,
  profilePulse = false,
  onOpenProfile,
}: AstronautHudProps) {
  if (opacity <= 0.01) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden ${interactive ? 'z-[35]' : 'z-[25]'}`}
      style={{ opacity }}
    >
      {/*
        Inverted glass rim: clear center window, glass only in the border ring.
        Mask punches a hole so the fill/blur never covers the main view.
        In interactive mode: thin border only — no blur so HUD details stay sharp.
      */}
      {interactive ? (
        <div
          className="absolute inset-3 sm:inset-3 md:inset-4"
          style={{
            borderRadius: '38% / 34%',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: 'inset 0 0 24px rgba(0,0,0,0.12)',
            pointerEvents: 'none',
          }}
        />
      ) : (
        <>
          <div
            className="absolute inset-3 sm:inset-3 md:inset-4"
            style={{
              borderRadius: '42% / 38%',
              padding: '8px',
              background:
                'linear-gradient(160deg, rgba(255,255,255,0.22) 0%, rgba(200,220,240,0.08) 35%, rgba(255,255,255,0.04) 70%, rgba(255,255,255,0.14) 100%)',
              boxShadow:
                '0 0 0 1px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.28), 0 8px 28px rgba(0,0,0,0.25)',
              WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              WebkitMaskComposite: 'xor',
              mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              maskComposite: 'exclude',
              backdropFilter: 'blur(10px) saturate(1.15)',
            }}
          />
          <div
            className="absolute inset-5 sm:inset-[22px] md:inset-[26px]"
            style={{
              borderRadius: '40% / 36%',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: 'inset 0 0 20px rgba(255,255,255,0.03)',
              pointerEvents: 'none',
            }}
          />
        </>
      )}

      {/* Meters — top left; extra phone inset so chrome isn’t eclipse-tight */}
      <div className="absolute left-[max(1.25rem,env(safe-area-inset-left)+0.75rem)] top-[max(2.25rem,env(safe-area-inset-top)+1.25rem)] flex flex-col gap-2 sm:left-11 sm:top-10 sm:gap-2.5">
        <MeterBar
          icon={<LeafIcon />}
          value={carbon}
          colorClass="bg-emerald-400/85"
          trackClass="bg-emerald-950/40"
        />
        <MeterBar
          icon={<CircuitIcon />}
          value={silicon}
          colorClass="bg-sky-400/85"
          trackClass="bg-sky-950/40"
        />
      </div>

      {/* Monument title — top center */}
      {title ? (
        <div className="absolute inset-x-0 top-[max(2.1rem,env(safe-area-inset-top)+1.1rem)] flex justify-center px-20 sm:top-9 sm:px-32">
          <h2 className="truncate text-center text-xs font-medium tracking-wide text-white/88 sm:text-base md:text-lg">
            {title}
          </h2>
        </div>
      ) : null}

      {/* Coins — top right */}
      <div className="absolute right-[max(1.25rem,env(safe-area-inset-right)+0.75rem)] top-[max(2.25rem,env(safe-area-inset-top)+1.25rem)] flex items-center gap-1.5 text-zinc-200 sm:right-11 sm:top-10">
        <CoinIcon />
        <span className="font-mono text-sm tracking-wider sm:text-lg">
          {coins.toLocaleString()}
        </span>
      </div>

      {/* Profile generator — bottom left */}
      {onOpenProfile ? (
        <div className="absolute bottom-[calc(max(2.25rem,env(safe-area-inset-bottom)+0.75rem)+5.5rem)] left-[max(1.25rem,env(safe-area-inset-left)+0.75rem)] sm:bottom-10 sm:left-11">
          <button
            type="button"
            data-no-advance
            onClick={onOpenProfile}
            className={`pointer-events-auto flex items-center gap-2 rounded-md border border-white/12 bg-black/40 px-3 py-2 backdrop-blur-[2px] transition-all hover:border-emerald-400/35 hover:bg-black/55 ${
              profilePulse ? 'animate-pulse ring-1 ring-emerald-400/40' : ''
            }`}
            aria-label={hasProfile ? 'View profile' : 'Create profile and earn coins'}
          >
            <ProfileGlyph />
            <span className="text-left text-[0.65rem] leading-tight text-white/85 sm:text-xs">
              {hasProfile ? (
                'View profile'
              ) : (
                <>
                  Create profile
                  {profileRewardAvailable ? (
                    <span className="mt-0.5 block font-mono text-emerald-300/90">earn {PROFILE_REWARD_COINS.toLocaleString()}</span>
                  ) : null}
                </>
              )}
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export { CoinIcon };
