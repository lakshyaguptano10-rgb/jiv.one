export type BodyBuild = 'slim' | 'average' | 'broad';

export type AnimationStyle = 'idle' | 'guard' | 'walk' | 'wave' | 'think';
export type Stance = 'neutral' | 'wide' | 'lean';

export type CharacterAnimation = {
  style: AnimationStyle;
  speed: number;
  amplitude: number;
  breathAmount: number;
  headTilt: number;
  stance: Stance;
  emissivePulse: boolean;
};

export type CharacterRigMeta = {
  version: 1;
  boneNames: string[];
};

export const DEFAULT_ANIMATION: CharacterAnimation = {
  style: 'idle',
  speed: 1,
  amplitude: 0.5,
  breathAmount: 0.35,
  headTilt: 0,
  stance: 'neutral',
  emissivePulse: false,
};

export const BONE_NAMES = ['root', 'hips', 'spine', 'head', 'armL', 'armR', 'legL', 'legR'] as const;

export type CharacterSpec = {
  displayName: string;
  title: string;
  backstory: string;
  body: {
    build: BodyBuild;
    height: number;
    skinTone: string;
    race: string;
  };
  face: {
    eyeColor: string;
    hairStyle: string;
    hairColor: string;
    facialHair?: string;
  };
  apparel: {
    style: string;
    primaryColor: string;
    accentColor: string;
    headwear?: string;
    cape?: boolean;
  };
  traits: string[];
  accentEmissive: string;
  animation?: CharacterAnimation;
  rig?: CharacterRigMeta;
};

export function normalizeCharacterSpec(spec: CharacterSpec): CharacterSpec {
  return {
    ...spec,
    body: {
      ...spec.body,
      race: spec.body.race ?? 'Mixed heritage',
    },
    animation: { ...DEFAULT_ANIMATION, ...spec.animation },
    rig: spec.rig ?? { version: 1, boneNames: [...BONE_NAMES] },
  };
}

export const PICKER_ANIMATION_STYLES: AnimationStyle[] = ['idle', 'guard', 'walk', 'think'];

export type ProfileFormData = {
  story: string;
  lineageRace: string;
  lineageOrigin: string;
  lineageFamily: string;
  lineageCulture: string;
  lifeEra: string;
  lifeOccupation: string;
  lifeEvent: string;
  traits: string[];
  customTrait: string;
  apparelStyle: string;
  colorMood: string;
};

export const EMPTY_PROFILE_FORM: ProfileFormData = {
  story: '',
  lineageRace: '',
  lineageOrigin: '',
  lineageFamily: '',
  lineageCulture: '',
  lifeEra: '',
  lifeOccupation: '',
  lifeEvent: '',
  traits: [],
  customTrait: '',
  apparelStyle: '',
  colorMood: '',
};

export const LINEAGE_RACES = [
  'East Asian',
  'South Asian',
  'African',
  'European',
  'Middle Eastern',
  'Indigenous',
  'Latino',
  'Mixed heritage',
] as const;

export type UserProfile = {
  formData: ProfileFormData;
  character: CharacterSpec;
  rewardClaimed: boolean;
  createdAt: string;
  updatedAt: string;
};

export const PROFILE_REWARD_COINS = 1000;
export const STORAGE_KEY = 'jivone.userProfile';

export const TRAIT_OPTIONS = [
  'bold',
  'curious',
  'stoic',
  'mysterious',
  'charismatic',
  'analytical',
  'empathetic',
  'rebellious',
] as const;

export const APPAREL_STYLES = [
  'formal',
  'utilitarian',
  'ceremonial',
  'street',
  'explorer',
  'scholar',
] as const;

export const COLOR_MOODS = [
  'warm gold',
  'cool silver',
  'deep emerald',
  'midnight blue',
  'crimson accent',
  'neutral earth',
] as const;

export const LINEAGE_ORIGINS = [
  'coastal archipelago',
  'mountain highlands',
  'desert caravan routes',
  'urban megacity',
  'forest enclave',
  'orbital colony',
] as const;

export const LIFE_ERAS = [
  'present day',
  'near future',
  'post-signal era',
  'carbon-silicon convergence',
  'frontier expansion',
] as const;
