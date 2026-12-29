import type { EraPack } from './types';
import { usa1980s } from './usa1980s';

const PACKS: Record<string, EraPack> = { [usa1980s.id]: usa1980s };

export const DEFAULT_ERA = usa1980s.id;

export function hasEra(id: string): boolean {
  return Object.hasOwn(PACKS, id);
}

export function getEra(id: string): EraPack {
  if (!hasEra(id)) throw new Error(`Unknown era: ${id}`);
  return PACKS[id]!;
}
