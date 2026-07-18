import { buildCharacterFromForm } from './characterEngine';
import type { CharacterSpec, ProfileFormData } from './types';

const FORGE_DELAY_MS = 400;

export function generateCharacter(form: ProfileFormData): Promise<CharacterSpec> {
  const spec = buildCharacterFromForm(form);
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(spec), FORGE_DELAY_MS);
  });
}

export { randomizeForm } from './characterEngine';
