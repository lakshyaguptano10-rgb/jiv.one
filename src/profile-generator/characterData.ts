import {
  APPAREL_STYLES,
  COLOR_MOODS,
  LINEAGE_ORIGINS,
  LIFE_ERAS,
  TRAIT_OPTIONS,
} from './types';

export type WeightedItem<T> = { value: T; weight?: number };

export const FIRST_NAMES = [
  'Asha',
  'Kael',
  'Mira',
  'Sol',
  'Venn',
  'Lyra',
  'Orin',
  'Sable',
  'Tamsin',
  'Rook',
  'Elara',
  'Dax',
  'Niko',
  'Iris',
  'Corin',
  'Zara',
  'Felix',
  'Jun',
  'Priya',
  'Torin',
  'Maeve',
  'Silas',
  'Anya',
  'Cade',
  'Lior',
] as const;

export const LAST_NAMES = [
  'Vantrell',
  'Okonkwo',
  'Serrano',
  'Ashford',
  'Nakamura',
  'Keane',
  'Al-Rashid',
  'Voss',
  'Chen',
  'Marchetti',
  'Singh',
  'Oduya',
  'Petrov',
  'Hale',
  'Ibrahim',
  'Cross',
  'Fontaine',
  'Reyes',
  'Stone',
  'Wu',
  'Bergstrom',
  'Dalton',
  'Mercer',
  'Khan',
  'Locke',
] as const;

export const FAMILY_LINES = [
  'House Meridian',
  'Clan Ironwake',
  'Line of the Quiet Signal',
  'The Ash Thread',
  'House Solstice',
  'Clan Deepcurrent',
  'The JIV-bound',
  'House Veridian',
  'Clan Starfall',
  'The Echo Line',
  'House Carbon Crown',
  'Clan Silicon Veil',
] as const;

export const CULTURAL_ROOTS = [
  'signal-weavers',
  'JIV cartographers',
  'carbon smiths',
  'silicon scribes',
  'canopy keepers',
  'orbital wayfinders',
  'desert signal-callers',
  'harbor negotiators',
  'archive singers',
  'frontier measurers',
] as const;

export const OCCUPATIONS = [
  'signal archivist',
  'JIV engineer',
  'caravan guide',
  'diagnostic medic',
  'flow scheduler',
  'perimeter sentinel',
  'conservatory tender',
  'protocol analyst',
  'exchange broker',
  'field surveyor',
  'tutor-coder',
  'relay operator',
] as const;

export const LIFE_EVENTS = [
  'a JIV blackout that lasted three nights',
  'the collapse of the old exchange route',
  'a chance encounter at the carbon–silicon nexus',
  'surviving a perimeter breach alone',
  'discovering a sealed archive beneath the canopy',
  'losing a mentor to signal drift',
  'charting an unmapped orbital corridor',
  'brokered peace between rival flow houses',
  'witnessing the first silicon bloom',
  'walking out of a failed expedition with nothing but a name',
] as const;

export const CUSTOM_TRAIT_SUGGESTIONS = [
  'restless',
  'methodical',
  'wry',
  'fierce',
  'gentle',
  'unflinching',
  'imaginative',
  'reserved',
] as const;

export const STORY_TEMPLATES = [
  'I was raised in the {origin}, heir to the {family} line. The {culture} taught me to read signals in silence. After {event}, I took up work as a {occupation} during the {era}.',
  'They say the {origin} forges {trait} souls. I left the {family} name behind when {event} changed everything. Now I walk the JIV as a {occupation}.',
  'Born under {era} skies among the {culture}, I learned early that {trait} minds survive the drift. {event} set me on the path of a {occupation}.',
  'The {family} expected obedience. The {origin} offered something stranger — a calling. I became a {occupation} after {event}, and never looked back.',
  'I carry {colorMood} in my memory and {apparel} in my bearing. From the {origin}, through {event}, I found my place as a {occupation} of the {culture}.',
  'Few from the {origin} choose the JIV openly. I did, after {event}. The {family} still whisper my name; I answer as a {occupation} now.',
  'In the {era}, when the {culture} were still mapping the old routes, {event} taught me to be {trait}. I forge ahead as a {occupation}.',
  'My story begins with {event} in the {origin}. The {family} line runs thin, but my work as a {occupation} keeps the signal alive.',
  'I dress in {apparel} tones and move with a {trait} rhythm. The {culture} of my youth shaped me; {event} made me a {occupation}.',
  'Between {origin} and the open JIV, I learned every trade worth knowing. {event} fixed my path: {occupation}, {era}, no retreat.',
  'They call me {trait} — a word from the {culture}. After {event}, the {family} released me to serve as a {occupation}.',
  'I was never meant for quiet halls. The {origin}, the {era}, and {event} pushed me toward the work of a {occupation}.',
] as const;

export const BACKSTORY_TEMPLATES = [
  'Raised among the {culture} of the {origin}, {name} inherited the weight of {family}. {event} set them on the path of a {occupation} in the {era}.',
  '{name} left the {family} line after {event} and found purpose as a {occupation}. The {origin} still echoes in every choice they make.',
  'Known for a {trait} temperament, {name} serves the JIV as a {occupation}. The {culture} traditions of the {origin} guide their hand.',
  'When {event} fractured the old order, {name} chose the {era} over comfort. Now they walk as a {occupation} beneath {colorMood} skies.',
  '{name} wears {apparel} bearing and speaks with the cadence of the {culture}. {event} made them a {occupation} — and the JIV remembers.',
] as const;

export const TITLE_TEMPLATES = [
  '{occupation} of the {culture}',
  'JIV {occupation}',
  '{occupation} · {origin}',
  '{culture} {occupation}',
  '{occupation} of {family}',
  'The {trait} {occupation}',
] as const;

export const MOOD_COLORS: Record<string, { primary: string; accent: string; emissive: string }> = {
  'warm gold': { primary: '#8b6914', accent: '#ffd166', emissive: '#ffb347' },
  'cool silver': { primary: '#5a6270', accent: '#c8d0dc', emissive: '#9eb4d0' },
  'deep emerald': { primary: '#1a4d3a', accent: '#3d9970', emissive: '#2ecc71' },
  'midnight blue': { primary: '#1a2744', accent: '#4a7eb8', emissive: '#5b9fd4' },
  'crimson accent': { primary: '#3d1a1a', accent: '#c96a5a', emissive: '#e85d4c' },
  'neutral earth': { primary: '#4a4035', accent: '#a89070', emissive: '#c4a574' },
};

export const SKIN_TONES = ['#c68642', '#8d5524', '#e0ac69', '#f1c27d', '#6b4423', '#d4a574'];

export const HAIR_COLORS = ['#1a1a1a', '#4a3728', '#8b6914', '#c0c0c0', '#2c1810'];

export const LIST_ORIGINS = [...LINEAGE_ORIGINS];
export const LIST_ERAS = [...LIFE_ERAS];
export const LIST_APPAREL = [...APPAREL_STYLES];
export const LIST_MOODS = [...COLOR_MOODS];
export const LIST_TRAITS = [...TRAIT_OPTIONS];

export function pickWeighted<T>(items: WeightedItem<T>[], rng: () => number): T {
  const total = items.reduce((sum, item) => sum + (item.weight ?? 1), 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight ?? 1;
    if (roll <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

export function pickFrom<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

export function pickManyUnique<T>(items: readonly T[], count: number, rng: () => number): T[] {
  const pool = [...items];
  const picked: T[] = [];
  const limit = Math.min(count, pool.length);
  for (let i = 0; i < limit; i += 1) {
    const idx = Math.floor(rng() * pool.length);
    picked.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return picked;
}

export function fillTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? key);
}

export function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function seededPickFrom<T>(items: readonly T[], seed: string): T {
  return items[hashString(seed) % items.length];
}
