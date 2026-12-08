export const SIGNUP_REWARD = 1000;

export const KEYS = {
  coins: 'jivone_world_coins',
  signedUp: 'jivone_world_signed_up',
  unlocked: 'jivone_world_unlocked',
} as const;

/** Returns undefined when nothing is stored, it is unreadable, or storage is blocked. */
function load(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked (e.g. private mode): progress lasts for this visit only.
  }
}

export function loadCoins(): number {
  const value = load(KEYS.coins);
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}

export const loadFlag = (key: string): boolean => load(key) === true;

export function loadUnlocked(): string[] {
  const value = load(KEYS.unlocked);
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
}
