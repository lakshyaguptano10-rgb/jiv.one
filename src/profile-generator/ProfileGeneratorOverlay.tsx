import { useCallback, useEffect, useState } from 'react';
import { CoinIcon } from '../astronaut-hud';
import CharacterViewer from './CharacterViewer';
import { randomizeForm } from './characterEngine';
import { generateCharacter } from './generateCharacter';
import ProfileWizard from './ProfileWizard';
import {
  EMPTY_PROFILE_FORM,
  PICKER_ANIMATION_STYLES,
  PROFILE_REWARD_COINS,
  type AnimationStyle,
  type ProfileFormData,
  type UserProfile,
  normalizeCharacterSpec,
} from './types';

type OverlayPhase = 'wizard' | 'loading' | 'result';

type ProfileGeneratorOverlayProps = {
  open: boolean;
  userProfile: UserProfile | null;
  onClose: () => void;
  onSaveProfile: (profile: UserProfile) => void;
  onReward: (amount: number) => void;
};

export default function ProfileGeneratorOverlay({
  open,
  userProfile,
  onClose,
  onSaveProfile,
  onReward,
}: ProfileGeneratorOverlayProps) {
  const [phase, setPhase] = useState<OverlayPhase>('wizard');
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ProfileFormData>(EMPTY_PROFILE_FORM);
  const [character, setCharacter] = useState(userProfile?.character ?? null);
  const [error, setError] = useState<string | null>(null);
  const [justEarnedReward, setJustEarnedReward] = useState(false);
  const [activeAnimationStyle, setActiveAnimationStyle] = useState<AnimationStyle>('idle');

  useEffect(() => {
    if (!open) return;
    if (userProfile) {
      setForm(userProfile.formData);
      setCharacter(userProfile.character);
      setActiveAnimationStyle(normalizeCharacterSpec(userProfile.character).animation!.style);
      setPhase('result');
      setJustEarnedReward(false);
    } else {
      setForm(EMPTY_PROFILE_FORM);
      setCharacter(null);
      setPhase('wizard');
      setStep(0);
      setJustEarnedReward(false);
    }
    setError(null);
    // Only on open: saving a profile must not clear the reward message.
  }, [open]);

  const handleChange = useCallback((patch: Partial<ProfileFormData>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleRandomize = useCallback(() => {
    setForm(randomizeForm());
    setStep(0);
    setError(null);
  }, []);

  const finalizeProfile = useCallback(
    (formData: ProfileFormData, spec: Awaited<ReturnType<typeof generateCharacter>>) => {
      const now = new Date().toISOString();
      const isFirstReward = !userProfile?.rewardClaimed;
      const profile: UserProfile = {
        formData,
        character: spec,
        rewardClaimed: userProfile?.rewardClaimed || isFirstReward,
        createdAt: userProfile?.createdAt ?? now,
        updatedAt: now,
      };

      if (isFirstReward) {
        profile.rewardClaimed = true;
        onReward(PROFILE_REWARD_COINS);
        setJustEarnedReward(true);
      }

      setCharacter(spec);
      setActiveAnimationStyle(normalizeCharacterSpec(spec).animation!.style);
      onSaveProfile(profile);
      setPhase('result');
    },
    [onReward, onSaveProfile, userProfile],
  );

  const handleGenerate = useCallback(
    async (formData: ProfileFormData = form) => {
      setPhase('loading');
      setError(null);
      try {
        const spec = await generateCharacter(formData);
        finalizeProfile(formData, spec);
      } catch {
        setError('Could not forge your character. Please try again.');
        setPhase('wizard');
        setStep(5);
      }
    },
    [form, finalizeProfile],
  );

  const handleRandomizeAndForge = useCallback(async () => {
    const randomized = randomizeForm();
    setForm(randomized);
    setStep(5);
    await handleGenerate(randomized);
  }, [handleGenerate]);

  const handleEdit = () => {
    setPhase('wizard');
    setStep(0);
    setError(null);
  };

  if (!open) return null;

  return (
    <div
      data-no-advance
      data-panel
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0a0f18]/95 shadow-2xl"
        style={{ fontFamily: 'Verdana, Geneva, Tahoma, sans-serif' }}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.16em] text-emerald-300/70">Profile Generator</p>
            <h2 className="text-base text-white/95 sm:text-lg">Forge your JIV identity</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRandomize}
              className="rounded-md px-3 py-1.5 text-sm text-emerald-200/90 ring-1 ring-emerald-400/25 transition-colors hover:bg-emerald-500/15"
            >
              Randomize
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close profile generator"
            >
              Close
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {phase === 'loading' && (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-400/30 border-t-emerald-400" />
              <p className="font-mono text-sm tracking-wider text-emerald-200/80">Weaving your JIV form…</p>
              <p className="max-w-xs text-center text-xs text-white/45">
                Shaping traits, lineage, and bearing into a single signal.
              </p>
            </div>
          )}

          {phase === 'wizard' && (
            <div className="flex h-full min-h-[360px] flex-col">
              {error ? <p className="mb-3 text-sm text-red-300/90">{error}</p> : null}
              <ProfileWizard
                form={form}
                step={step}
                onStepChange={setStep}
                onChange={handleChange}
                onGenerate={() => handleGenerate(form)}
                onRandomize={handleRandomize}
                onRandomizeAndForge={handleRandomizeAndForge}
                isGenerating={false}
              />
            </div>
          )}

          {phase === 'result' && character && (
            <div className="grid h-full min-h-[360px] gap-4 sm:grid-cols-2 sm:gap-6">
              <CharacterViewer
                spec={character}
                animationStyle={activeAnimationStyle}
                className="min-h-[280px] sm:min-h-[360px]"
              />
              <div className="flex flex-col gap-3 overflow-y-auto">
                <div>
                  <h3 className="text-xl text-white/95">{character.displayName}</h3>
                  <p className="text-sm text-emerald-300/75">{character.title}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {character.traits.map((trait) => (
                    <span
                      key={trait}
                      className="rounded-full bg-white/8 px-2.5 py-0.5 text-xs capitalize text-white/75"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
                <div>
                  <p className="mb-1.5 text-[0.65rem] uppercase tracking-wider text-white/45">Animation</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PICKER_ANIMATION_STYLES.map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setActiveAnimationStyle(style)}
                        className={`rounded-full px-2.5 py-0.5 text-xs capitalize transition-colors ${
                          activeAnimationStyle === style
                            ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40'
                            : 'bg-white/8 text-white/70 hover:bg-white/12'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-white/75">{character.backstory}</p>
                {justEarnedReward ? (
                  <div className="flex items-center gap-2 rounded-md bg-emerald-500/15 px-3 py-2 ring-1 ring-emerald-400/25">
                    <CoinIcon className="text-emerald-300" />
                    <span className="font-mono text-sm text-emerald-200">+{PROFILE_REWARD_COINS.toLocaleString()} coins earned</span>
                  </div>
                ) : null}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="rounded-md px-4 py-2 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Edit &amp; regenerate
                  </button>
                  <button
                    type="button"
                    onClick={handleRandomizeAndForge}
                    className="rounded-md px-4 py-2 text-sm text-emerald-200/90 ring-1 ring-emerald-400/25 transition-colors hover:bg-emerald-500/15"
                  >
                    Randomize &amp; forge
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md bg-emerald-500/20 px-4 py-2 text-sm text-emerald-200 ring-1 ring-emerald-400/35 hover:bg-emerald-500/30"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
