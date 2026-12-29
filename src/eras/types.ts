import type { Money, Sex, StatName, Stats } from '../state/model';

export interface Birthplace {
  id: string;
  name: string;
  state: string;
  kind: 'city' | 'town' | 'rural';
}

export interface RatePoint {
  age: number;
  /** Deaths per person per year. */
  rate: number;
}

export interface DeathCause {
  id: string;
  /** Reads after "died of". */
  label: string;
  /** From (included) to (not included). */
  ages: [number, number];
  sex?: Sex;
  weight: number;
}

export type StatRule = Partial<Record<StatName, { min?: number; max?: number }>>;
export type FamilyNeed = 'parent' | 'mother' | 'father' | 'bothParents' | 'noParents';

export interface Outcome {
  /** Used when every rule matches. The last outcome must have none. */
  when?: StatRule;
  text: string;
  /** Shown when the player asks what led to this. */
  because?: string;
  now?: Partial<Stats>;
  lasting?: Partial<Stats>;
}

export interface Choice {
  id: string;
  label: string;
  outcomes: Outcome[];
}

export interface LifeEventDef {
  id: string;
  /** First and last age, both included. */
  ages: [number, number];
  weight?: number;
  /** First and last calendar year, both included. Leave the end out for "and after". */
  years?: [number, number?];
  needs?: FamilyNeed;
  money?: Money[];
  places?: Birthplace['kind'][];
  stats?: StatRule;
  /** Only after an earlier choice, this many years later (least, most). */
  after?: { event: string; choice?: string; gap: [number, number] };
  /** Years before it can happen again. Left out: once in a life. */
  repeat?: number;
  /** 0-10; 5 and up is mentioned in the life summary. */
  importance?: number;
  title: string;
  text: string;
  /** Either something to decide, or something that simply happens. */
  choices?: Choice[];
  outcomes?: Outcome[];
}

export interface EraPack {
  id: string;
  name: string;
  /** Play begins on a date in this year. */
  startYear: number;
  birthplaces: Birthplace[];
  firstNames: Record<Sex, string[]>;
  parentNames: Record<Sex, string[]>;
  lastNames: string[];
  events: LifeEventDef[];
  /** What a birthday card says, by the age reached. */
  birthdayLines: Record<number, string>;
  deathCauses: DeathCause[];
  infantDeathRate(sex: Sex, year: number): number;
  deathRates(sex: Sex, year: number): RatePoint[];
}
