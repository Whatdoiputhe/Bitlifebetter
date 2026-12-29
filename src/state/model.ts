import type { Instant, TimeUnit } from '../engine/clock';
import type { Fact, FactId, PersonId } from '../ledger/ledger';

export type Sex = 'female' | 'male';
export type Money = 'struggling' | 'working' | 'middle' | 'wealthy';
export type Household = 'both' | 'mother' | 'father';
export type StartAge = 0 | 18;

export type StatName = 'health' | 'mood' | 'smarts' | 'looks';
export type Stats = Record<StatName, number>;
export const STAT_NAMES: readonly StatName[] = ['health', 'mood', 'smarts', 'looks'];

export interface Setup {
  seed: string;
  era: string;
  first: string;
  last: string;
  sex: Sex;
  birthplace: string;
  money: Money;
  household: Household;
  startAge: StartAge;
}

export interface Person {
  id: PersonId;
  role: 'self' | 'mother' | 'father';
  first: string;
  last: string;
  sex: Sex;
  bornAt: Instant;
  diedAt: Instant | null;
  stats: Stats;
  /** Where each stat settles when nothing is happening, before aging. */
  baseline: Stats;
}

export type Scheduled = { id: number; at: Instant } & (
  | { kind: 'birthday' }
  | { kind: 'lifeEvent'; event: string }
  | { kind: 'death'; person: PersonId; cause: string }
  | { kind: 'birthStory' }
);

export type Tone = 'plain' | 'good' | 'bad' | 'grave';

export interface Card {
  id: number;
  at: Instant;
  age: number;
  kind: 'birthday' | 'event' | 'milestone';
  title: string;
  body: string;
  /** What the player picked, if this came from a choice. */
  chose: string | null;
  tone: Tone;
  changes: Partial<Stats>;
  fact: FactId | null;
}

export type Action =
  | { type: 'advance'; unit: TimeUnit; count: number }
  | { type: 'choose'; event: string; choice: string };

export interface GameState {
  setup: Setup;
  now: Instant;
  /** Where time is heading. Set while a choice interrupts it. */
  target: Instant | null;
  startedAt: Instant;
  player: PersonId;
  people: Record<PersonId, Person>;
  facts: Fact[];
  schedule: Scheduled[];
  nextScheduleId: number;
  feed: Card[];
  /** A choice waiting for the player. Time cannot move until it is made. */
  pending: { event: string; at: Instant } | null;
  /** Stats at the last birthday, to show the year's change. */
  yearStart: Stats;
  actions: Action[];
  /** The fact that ended this life. */
  ended: FactId | null;
}
