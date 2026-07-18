import type { ProfileFormData } from './types';
import {
  ApparelStep,
  LifeStep,
  LineageStep,
  ReviewStep,
  StoryStep,
  TraitsStep,
} from './ProfileWizardSteps';

const STEPS = [
  { id: 'story', title: 'Story', subtitle: 'Who are you?' },
  { id: 'lineage', title: 'Lineage', subtitle: 'Where you come from' },
  { id: 'life', title: 'Life', subtitle: 'Your path so far' },
  { id: 'traits', title: 'Traits', subtitle: 'Character qualities' },
  { id: 'apparel', title: 'Apparel', subtitle: 'Look and palette' },
  { id: 'review', title: 'Review', subtitle: 'Confirm and forge' },
] as const;

type ProfileWizardProps = {
  form: ProfileFormData;
  step: number;
  onStepChange: (step: number) => void;
  onChange: (patch: Partial<ProfileFormData>) => void;
  onGenerate: () => void;
  onRandomize?: () => void;
  onRandomizeAndForge?: () => void;
  isGenerating: boolean;
};

function canAdvanceStep(form: ProfileFormData, step: number): boolean {
  switch (step) {
    case 0:
      return form.story.trim().length >= 20;
    case 1:
      return Boolean(form.lineageRace && form.lineageOrigin);
    case 2:
      return Boolean(form.lifeEra && form.lifeOccupation.trim());
    case 3:
      return form.traits.length > 0 || form.customTrait.trim().length > 0;
    case 4:
      return Boolean(form.apparelStyle && form.colorMood);
    default:
      return true;
  }
}

export default function ProfileWizard({
  form,
  step,
  onStepChange,
  onChange,
  onGenerate,
  onRandomize,
  onRandomizeAndForge,
  isGenerating,
}: ProfileWizardProps) {
  const current = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;
  const canNext = canAdvanceStep(form, step);
  const isReview = step === STEPS.length - 1;

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.14em] text-emerald-300/70">
              Step {step + 1} of {STEPS.length}
            </p>
            <h3 className="text-lg text-white/95">{current.title}</h3>
            <p className="text-xs text-white/50">{current.subtitle}</p>
          </div>
          {!isReview && onRandomize ? (
            <button
              type="button"
              onClick={onRandomize}
              className="shrink-0 text-xs text-emerald-300/80 underline-offset-2 hover:text-emerald-200 hover:underline"
            >
              Fill randomly
            </button>
          ) : null}
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-400/70 transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className={`min-h-0 flex-1 pr-1 ${isReview ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        {step === 0 && <StoryStep form={form} onChange={onChange} />}
        {step === 1 && <LineageStep form={form} onChange={onChange} />}
        {step === 2 && <LifeStep form={form} onChange={onChange} />}
        {step === 3 && <TraitsStep form={form} onChange={onChange} />}
        {step === 4 && <ApparelStep form={form} onChange={onChange} />}
        {step === 5 && <ReviewStep form={form} />}
      </div>

      <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
        <button
          type="button"
          disabled={step === 0 || isGenerating}
          onClick={() => onStepChange(step - 1)}
          className="rounded-md px-4 py-2 text-sm text-white/70 transition-colors hover:text-white disabled:opacity-30"
        >
          Back
        </button>
        <div className="flex-1" />
        {isReview ? (
          <div className="flex gap-2">
            {onRandomizeAndForge ? (
              <button
                type="button"
                disabled={isGenerating}
                onClick={onRandomizeAndForge}
                className="rounded-md px-4 py-2 text-sm text-emerald-200/90 ring-1 ring-emerald-400/25 transition-colors hover:bg-emerald-500/15 disabled:opacity-50"
              >
                Randomize &amp; forge
              </button>
            ) : null}
            <button
              type="button"
              disabled={isGenerating}
              onClick={onGenerate}
              className="rounded-md bg-emerald-500/20 px-5 py-2 text-sm text-emerald-200 ring-1 ring-emerald-400/35 transition-colors hover:bg-emerald-500/30 disabled:opacity-50"
            >
              {isGenerating ? 'Forging…' : 'Generate character'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!canNext || isGenerating}
            onClick={() => onStepChange(step + 1)}
            className="rounded-md bg-white/10 px-5 py-2 text-sm text-white/90 transition-colors hover:bg-white/15 disabled:opacity-40"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}

export { STEPS };
