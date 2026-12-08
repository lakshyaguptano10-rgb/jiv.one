import { useState, type FormEvent } from 'react';
import { CoinIcon } from './astronaut-hud';
import { SIGNUP_REWARD } from './player-storage';

type PlayerPanelProps = {
  signedUp: boolean;
  onSignedUp: () => void;
};

const SIGNUP_ERROR = "That didn't go through. Email contact@jiv.one";
const PRIMARY_BUTTON =
  'min-h-11 w-full cursor-pointer rounded-lg bg-emerald-400 px-3 text-sm font-medium text-black disabled:cursor-default disabled:opacity-60';

function SignupForm({ onSignedUp }: { onSignedUp: () => void }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    if (data.get('botcheck')) return; // honeypot: people never see this field
    const email = String(data.get('email') ?? '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setSending(true);
    setError(null);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: '7c7b0062-bd8f-4ac9-b4b3-85a1fc53121a', // public form key, safe in the browser
          subject: 'New jiv.one waitlist sign-up (world)',
          from_name: 'jiv.one world',
          email,
          replyto: email,
          source: 'world.jiv.one',
        }),
      });
      const result = await response.json();
      if (!result.success) throw new Error('rejected');
      onSignedUp();
    } catch {
      setError(SIGNUP_ERROR);
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-sm">
        Email
        {/* 16px text stops iOS zooming in on focus */}
        <input
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          className="min-h-11 rounded-lg border border-white/25 bg-white/10 px-3 text-base text-white"
        />
      </label>
      <input name="botcheck" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button type="submit" disabled={sending} className={PRIMARY_BUTTON}>
        {sending ? 'Joining…' : `Join the waitlist · +${SIGNUP_REWARD.toLocaleString()}`}
      </button>
      {error ? <p role="alert" className="text-xs text-rose-300">{error}</p> : null}
    </form>
  );
}

export default function PlayerPanel({ signedUp, onSignedUp }: PlayerPanelProps) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const pill =
    'pointer-events-auto flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-black/60 px-3.5 text-xs text-white transition-colors hover:bg-white/15';

  return (
    <div
      data-no-advance
      // Phones: the pill sits low, clear of the site card; the open form sits high, clear of the keyboard.
      className={`pointer-events-none fixed right-[max(1rem,env(safe-area-inset-right))] z-[45] flex flex-col items-end gap-2 sm:bottom-auto sm:right-10 sm:top-20 ${
        open
          ? 'top-[max(5rem,env(safe-area-inset-top)+4rem)]'
          : 'bottom-[calc(max(2.25rem,env(safe-area-inset-bottom)+0.75rem)+5.5rem)]'
      }`}
    >
      {open ? (
        <div
          data-panel
          className="pointer-events-auto max-h-[calc(100svh-6rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-white/20 bg-zinc-950/95 p-4 text-white"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
        >
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-medium">Join the waitlist</h3>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="-mr-2 h-11 w-11 cursor-pointer text-lg text-white/70"
            >
              ×
            </button>
          </div>
          <SignupForm
            onSignedUp={() => {
              setOpen(false);
              setNotice(`You're on the list · +${SIGNUP_REWARD.toLocaleString()}`);
              onSignedUp();
            }}
          />
        </div>
      ) : (
        <>
          {signedUp ? null : (
            <button type="button" className={pill} onClick={() => setOpen(true)}>
              <span>
                Join <span className="hidden sm:inline">the </span>waitlist · +{SIGNUP_REWARD.toLocaleString()}
              </span>
              <CoinIcon />
            </button>
          )}
          <p role="status" className="px-2 text-right text-xs text-emerald-300">
            {notice ?? (signedUp ? 'Joined ✓' : '')}
          </p>
        </>
      )}
    </div>
  );
}
