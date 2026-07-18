import {
  BACKSTORY_TEMPLATES,
  CUSTOM_TRAIT_SUGGESTIONS,
  CULTURAL_ROOTS,
  FAMILY_LINES,
  FIRST_NAMES,
  LAST_NAMES,
  LIFE_EVENTS,
  LIST_APPAREL,
  LIST_ERAS,
  LIST_MOODS,
  LIST_ORIGINS,
  LIST_TRAITS,
  MOOD_COLORS,
  OCCUPATIONS,
  STORY_TEMPLATES,
  TITLE_TEMPLATES,
  fillTemplate,
  hashString,
  pickFrom,
  pickManyUnique,
  seededPickFrom,
} from './characterData';
import { getRaceProfile } from './characterVisuals';
import type { CharacterAnimation, CharacterSpec, ProfileFormData } from './types';
import { BONE_NAMES, DEFAULT_ANIMATION, LINEAGE_RACES } from './types';

function inferBuild(traits: string[]): CharacterSpec['body']['build'] {
  if (traits.includes('bold') || traits.includes('rebellious')) return 'broad';
  if (traits.includes('analytical') || traits.includes('mysterious')) return 'slim';
  return 'average';
}

function inferHairStyle(form: ProfileFormData): string {
  if (form.traits.includes('mysterious')) return 'hooded';
  if (form.traits.includes('charismatic')) return 'flowing';
  if (form.apparelStyle === 'scholar') return 'tied back';
  if (form.apparelStyle === 'street') return 'short cropped';
  return 'medium';
}

function templateVars(form: ProfileFormData, displayName: string): Record<string, string> {
  const primaryTrait = form.traits[0] ?? form.customTrait ?? 'curious';
  return {
    origin: form.lineageOrigin,
    race: form.lineageRace,
    family: form.lineageFamily,
    culture: form.lineageCulture,
    era: form.lifeEra,
    occupation: form.lifeOccupation,
    event: form.lifeEvent,
    trait: primaryTrait,
    apparel: form.apparelStyle,
    colorMood: form.colorMood,
    name: displayName,
  };
}

function deriveName(form: ProfileFormData): string {
  const seed = JSON.stringify(form);
  const first = seededPickFrom(FIRST_NAMES, seed + 'first');
  const last = seededPickFrom(LAST_NAMES, seed + 'last');
  return `${first} ${last}`;
}

function deriveTitle(form: ProfileFormData, displayName: string): string {
  const seed = hashString(JSON.stringify(form) + 'title');
  const template = TITLE_TEMPLATES[seed % TITLE_TEMPLATES.length];
  const title = fillTemplate(template, templateVars(form, displayName));
  return title.length > 0 ? title : 'JIV Wanderer';
}

function deriveBackstory(form: ProfileFormData, displayName: string): string {
  if (form.story.trim()) return form.story.trim().slice(0, 400);

  const seed = hashString(JSON.stringify(form) + 'backstory');
  const template = BACKSTORY_TEMPLATES[seed % BACKSTORY_TEMPLATES.length];
  return fillTemplate(template, templateVars(form, displayName)).slice(0, 400);
}

function inferAnimation(form: ProfileFormData): CharacterAnimation {
  const occupation = form.lifeOccupation.toLowerCase();
  const traits = [...form.traits, form.customTrait].map((t) => t.toLowerCase());
  const apparel = form.apparelStyle.toLowerCase();

  const anim: CharacterAnimation = { ...DEFAULT_ANIMATION };

  if (
    occupation.includes('sentinel') ||
    occupation.includes('defence') ||
    occupation.includes('defense') ||
    apparel === 'formal'
  ) {
    anim.style = 'guard';
    anim.stance = 'wide';
    anim.amplitude = 0.35;
    anim.speed = 0.85;
  } else if (
    occupation.includes('explorer') ||
    occupation.includes('caravan') ||
    occupation.includes('surveyor') ||
    apparel === 'explorer'
  ) {
    anim.style = 'walk';
    anim.amplitude = 0.75;
    anim.speed = 1.2;
    anim.breathAmount = 0.45;
  } else if (occupation.includes('scholar') || traits.includes('analytical') || apparel === 'scholar') {
    anim.style = 'think';
    anim.speed = 0.75;
    anim.amplitude = 0.4;
    anim.headTilt = -0.05;
    anim.breathAmount = 0.5;
  } else if (traits.includes('charismatic') || traits.includes('bold')) {
    anim.style = 'idle';
    anim.emissivePulse = true;
    anim.amplitude = 0.6;
    anim.breathAmount = 0.45;
  } else if (traits.includes('stoic')) {
    anim.style = 'idle';
    anim.amplitude = 0.25;
    anim.breathAmount = 0.2;
    anim.speed = 0.8;
  } else if (traits.includes('mysterious')) {
    anim.style = 'idle';
    anim.stance = 'lean';
    anim.amplitude = 0.35;
    anim.headTilt = 0.04;
  }

  return anim;
}

export function randomizeForm(): ProfileFormData {
  const rng = Math.random;

  const lineageRace = pickFrom([...LINEAGE_RACES], rng);
  const lineageOrigin = pickFrom(LIST_ORIGINS, rng);
  const lineageFamily = pickFrom(FAMILY_LINES, rng);
  const lineageCulture = pickFrom(CULTURAL_ROOTS, rng);
  const lifeEra = pickFrom(LIST_ERAS, rng);
  const lifeOccupation = pickFrom(OCCUPATIONS, rng);
  const lifeEvent = pickFrom(LIFE_EVENTS, rng);
  const apparelStyle = pickFrom(LIST_APPAREL, rng);
  const colorMood = pickFrom(LIST_MOODS, rng);
  const traits = pickManyUnique(LIST_TRAITS, 2 + Math.floor(rng() * 2), rng);
  const customTrait = rng() > 0.65 ? pickFrom(CUSTOM_TRAIT_SUGGESTIONS, rng) : '';

  const draft: ProfileFormData = {
    story: '',
    lineageRace,
    lineageOrigin,
    lineageFamily,
    lineageCulture,
    lifeEra,
    lifeOccupation,
    lifeEvent,
    traits,
    customTrait,
    apparelStyle,
    colorMood,
  };

  const displayName = deriveName(draft);
  const storySeed = pickFrom(STORY_TEMPLATES, rng);
  draft.story = fillTemplate(storySeed, {
    ...templateVars(draft, displayName),
    trait: traits[0] ?? 'curious',
  });

  return draft;
}

export function buildCharacterFromForm(form: ProfileFormData): CharacterSpec {
  const seed = JSON.stringify(form);
  const mood = MOOD_COLORS[form.colorMood] ?? MOOD_COLORS['neutral earth'];
  const allTraits = [...form.traits, ...(form.customTrait.trim() ? [form.customTrait.trim()] : [])];
  const build = inferBuild(allTraits);
  const displayName = deriveName(form);
  const title = deriveTitle(form, displayName);
  const backstory = deriveBackstory(form, displayName);
  const animation = inferAnimation(form);
  const race = form.lineageRace || 'Mixed heritage';
  const raceProfile = getRaceProfile(race);

  return {
    displayName,
    title,
    backstory,
    body: {
      build,
      height: build === 'broad' ? 1.08 : build === 'slim' ? 0.94 : 1,
      skinTone: seededPickFrom(raceProfile.skinTones, seed + 'skin'),
      race,
    },
    face: {
      eyeColor: mood.accent,
      hairStyle: inferHairStyle(form),
      hairColor: seededPickFrom(raceProfile.hairColors, seed + 'hair'),
      facialHair: form.traits.includes('stoic') ? 'short beard' : undefined,
    },
    apparel: {
      style: form.apparelStyle || 'utilitarian',
      primaryColor: mood.primary,
      accentColor: mood.accent,
      headwear: form.apparelStyle === 'ceremonial' ? 'circlet' : form.traits.includes('explorer') ? 'cap' : undefined,
      cape: form.apparelStyle === 'ceremonial',
    },
    traits: allTraits.length > 0 ? allTraits : ['curious'],
    accentEmissive: mood.emissive,
    animation,
    rig: { version: 1, boneNames: [...BONE_NAMES] },
  };
}
