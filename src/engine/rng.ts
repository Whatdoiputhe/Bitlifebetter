/**
 * Keyed randomness: a roll depends only on the seed and its key, never on what was rolled before.
 * New systems can add rolls without changing the outcome of old ones.
 */
export type RollKey = string | number;

/** Even roll in [0, 1). */
export function roll(seed: string, ...key: RollKey[]): number {
  const text = [seed, ...key].join('\u0000');
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)) / 9007199254740992;
}

/** Whole number from min to max, both included. */
export function rollInt(seed: string, min: number, max: number, ...key: RollKey[]): number {
  return min + Math.floor(roll(seed, ...key) * (max - min + 1));
}

export function rollNormal(seed: string, mean: number, sd: number, ...key: RollKey[]): number {
  const u = 1 - roll(seed, ...key, 'n1');
  const v = roll(seed, ...key, 'n2');
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function rollPick<T>(seed: string, items: readonly T[], ...key: RollKey[]): T {
  if (items.length === 0) throw new Error('rollPick: nothing to pick from');
  return items[Math.floor(roll(seed, ...key) * items.length)]!;
}

export function rollWeighted<T>(seed: string, items: readonly T[], weight: (item: T) => number, ...key: RollKey[]): T {
  const total = items.reduce((sum, item) => sum + weight(item), 0);
  if (!(total > 0)) throw new Error('rollWeighted: no positive weights');
  let left = roll(seed, ...key) * total;
  for (const item of items) {
    left -= weight(item);
    if (left < 0) return item;
  }
  return items[items.length - 1]!;
}
