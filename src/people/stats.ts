import type { Sim } from '../engine/sim';
import { HOURS_PER_YEAR } from '../engine/clock';
import { rollNormal } from '../engine/rng';
import { STAT_NAMES, type Money, type Person, type StatName, type Stats } from '../state/model';

const MEAN: Stats = { health: 80, mood: 64, smarts: 50, looks: 50 };
const SPREAD: Stats = { health: 8, mood: 8, smarts: 14, looks: 14 };
const MONEY_SHIFT: Record<Money, Stats> = {
  struggling: { health: -5, mood: -3, smarts: -4, looks: 0 },
  working: { health: -2, mood: 0, smarts: -1, looks: 0 },
  middle: { health: 0, mood: 0, smarts: 1, looks: 0 },
  wealthy: { health: 3, mood: 1, smarts: 4, looks: 0 },
};
/** Share of the gap to its target each stat closes per month. */
const RATE: Stats = { health: 0.06, mood: 0.15, smarts: 0.1, looks: 0.1 };

const over = (age: number, from: number) => Math.max(0, age - from);

/** How far age has pulled a stat below its baseline. */
export function ageLoss(stat: StatName, age: number): number {
  switch (stat) {
    case 'health':
      return 0.3 * over(age, 30) + 0.4 * over(age, 60) + 0.4 * over(age, 80);
    case 'smarts':
      return 0.3 * over(age, 70);
    case 'looks':
      return 0.35 * over(age, 35);
    case 'mood':
      return 0;
  }
}

export function clampStat(value: number): number {
  return Math.min(100, Math.max(1, value));
}

export function typicalHealth(age: number): number {
  return clampStat(MEAN.health - ageLoss('health', age));
}

export function rollBaseline(seed: string, personId: string, money: Money): Stats {
  const baseline = {} as Stats;
  for (const stat of STAT_NAMES) {
    baseline[stat] = clampStat(rollNormal(seed, MEAN[stat], SPREAD[stat], 'baseline', personId, stat) + MONEY_SHIFT[money][stat]);
  }
  return baseline;
}

export function target(person: Person, stat: StatName, age: number): number {
  return clampStat(person.baseline[stat] - ageLoss(stat, age));
}

export function statsAtAge(person: Pick<Person, 'baseline'>, age: number): Stats {
  const stats = {} as Stats;
  for (const stat of STAT_NAMES) stats[stat] = clampStat(person.baseline[stat] - ageLoss(stat, age));
  return stats;
}

export function applyEffects(person: Person, now: Partial<Stats> = {}, lasting: Partial<Stats> = {}): void {
  for (const stat of STAT_NAMES) {
    person.stats[stat] = clampStat(person.stats[stat] + (now[stat] ?? 0));
    person.baseline[stat] = clampStat(person.baseline[stat] + (lasting[stat] ?? 0));
  }
}

export function installAging(sim: Sim): void {
  sim.bus.on('month', ({ partial }) => {
    if (partial) return;
    for (const person of Object.values(sim.state.people)) {
      if (person.diedAt !== null) continue;
      const age = (sim.state.now - person.bornAt) / HOURS_PER_YEAR;
      for (const stat of STAT_NAMES) {
        person.stats[stat] = clampStat(person.stats[stat] + RATE[stat] * (target(person, stat, age) - person.stats[stat]));
      }
    }
  });
}
