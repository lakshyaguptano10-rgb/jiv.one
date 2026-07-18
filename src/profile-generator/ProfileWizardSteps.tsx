import type { ProfileFormData } from './types';
import { APPAREL_STYLES, COLOR_MOODS, LINEAGE_ORIGINS, LINEAGE_RACES, LIFE_ERAS, TRAIT_OPTIONS } from './types';

type StepProps = {
  form: ProfileFormData;
  onChange: (patch: Partial<ProfileFormData>) => void;
};

const inputClass =
  'w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-400/50';
const labelClass = 'mb-1 block text-xs tracking-wide text-white/65';
const selectClass = `${inputClass} cursor-pointer`;

export function StoryStep({ form, onChange }: StepProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className={labelClass}>Your story</label>
      <textarea
        className={`${inputClass} min-h-[140px] resize-y`}
        placeholder="Tell us about yourself — where you've been, what drives you, what you seek in the JIV…"
        value={form.story}
        onChange={(e) => onChange({ story: e.target.value })}
        maxLength={1200}
      />
      <p className="text-right text-[0.65rem] text-white/40">{form.story.length}/1200</p>
    </div>
  );
}

export function LineageStep({ form, onChange }: StepProps) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className={labelClass}>Race / ethnicity</label>
        <select
          className={selectClass}
          value={form.lineageRace}
          onChange={(e) => onChange({ lineageRace: e.target.value })}
        >
          <option value="">Select lineage…</option>
          {LINEAGE_RACES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <p className="mt-1 text-[0.65rem] text-white/40">Shapes skin tone, facial proportions, and hair palette.</p>
      </div>
      <div>
        <label className={labelClass}>Origin / homeland</label>
        <select
          className={selectClass}
          value={form.lineageOrigin}
          onChange={(e) => onChange({ lineageOrigin: e.target.value })}
        >
          <option value="">Select origin…</option>
          {LINEAGE_ORIGINS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Family line</label>
        <input
          className={inputClass}
          placeholder="House, clan, or lineage name"
          value={form.lineageFamily}
          onChange={(e) => onChange({ lineageFamily: e.target.value })}
        />
      </div>
      <div>
        <label className={labelClass}>Cultural roots</label>
        <input
          className={inputClass}
          placeholder="Traditions, heritage, or cultural identity"
          value={form.lineageCulture}
          onChange={(e) => onChange({ lineageCulture: e.target.value })}
        />
      </div>
    </div>
  );
}

export function LifeStep({ form, onChange }: StepProps) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className={labelClass}>Era / setting</label>
        <select className={selectClass} value={form.lifeEra} onChange={(e) => onChange({ lifeEra: e.target.value })}>
          <option value="">Select era…</option>
          {LIFE_ERAS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Occupation / role</label>
        <input
          className={inputClass}
          placeholder="Signal archivist, JIV engineer, caravan guide…"
          value={form.lifeOccupation}
          onChange={(e) => onChange({ lifeOccupation: e.target.value })}
        />
      </div>
      <div>
        <label className={labelClass}>Pivotal life event</label>
        <input
          className={inputClass}
          placeholder="The moment that defined your path"
          value={form.lifeEvent}
          onChange={(e) => onChange({ lifeEvent: e.target.value })}
        />
      </div>
    </div>
  );
}

export function TraitsStep({ form, onChange }: StepProps) {
  const toggleTrait = (trait: string) => {
    const next = form.traits.includes(trait)
      ? form.traits.filter((t) => t !== trait)
      : [...form.traits, trait].slice(0, 5);
    onChange({ traits: next });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-white/55">Select up to 5 traits that define your character.</p>
      <div className="flex flex-wrap gap-2">
        {TRAIT_OPTIONS.map((trait) => {
          const active = form.traits.includes(trait);
          return (
            <button
              key={trait}
              type="button"
              onClick={() => toggleTrait(trait)}
              className={`rounded-full px-3 py-1 text-xs capitalize transition-colors ${
                active
                  ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40'
                  : 'bg-white/8 text-white/70 hover:bg-white/12'
              }`}
            >
              {trait}
            </button>
          );
        })}
      </div>
      <div>
        <label className={labelClass}>Custom trait (optional)</label>
        <input
          className={inputClass}
          placeholder="A unique quality only you possess"
          value={form.customTrait}
          onChange={(e) => onChange({ customTrait: e.target.value })}
        />
      </div>
    </div>
  );
}

export function ApparelStep({ form, onChange }: StepProps) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className={labelClass}>Apparel style</label>
        <select
          className={selectClass}
          value={form.apparelStyle}
          onChange={(e) => onChange({ apparelStyle: e.target.value })}
        >
          <option value="">Select style…</option>
          {APPAREL_STYLES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Color mood</label>
        <select className={selectClass} value={form.colorMood} onChange={(e) => onChange({ colorMood: e.target.value })}>
          <option value="">Select palette…</option>
          {COLOR_MOODS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function truncate(value: string, max = 48) {
  if (value.length <= max) return value;
  return `${value.slice(0, max).trim()}…`;
}

export function ReviewStep({ form }: { form: ProfileFormData }) {
  const traits = [...form.traits, form.customTrait].filter(Boolean).join(', ') || '—';

  const fields: [string, string][] = [
    ['Lineage', form.lineageRace || '—'],
    ['Origin', form.lineageOrigin || '—'],
    ['Family', truncate(form.lineageFamily || '—', 32)],
    ['Culture', truncate(form.lineageCulture || '—', 32)],
    ['Era', form.lifeEra || '—'],
    ['Occupation', truncate(form.lifeOccupation || '—', 32)],
    ['Life event', truncate(form.lifeEvent || '—', 36)],
    ['Traits', truncate(traits, 40)],
    ['Apparel', form.apparelStyle || '—'],
    ['Colors', form.colorMood || '—'],
  ];

  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3 sm:p-4">
      <p className="mb-3 text-xs text-white/55">Review your answers, then generate your JIV avatar.</p>

      <div className="mb-3 border-b border-white/8 pb-3">
        <p className="mb-1 text-[0.65rem] uppercase tracking-wider text-white/45">Story</p>
        <p className="line-clamp-3 text-sm leading-snug text-white/85">{form.story || '—'}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
        {fields.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.6rem] uppercase tracking-wider text-white/40">{label}</dt>
            <dd className="truncate text-xs text-white/85" title={value}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
