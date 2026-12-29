import type { Instant } from '../engine/clock';

export type FactId = number;
export type PersonId = string;
export type HowKnown = 'lived' | 'saw' | 'heard' | 'told' | 'read';

export interface Perception {
  who: PersonId;
  how: HowKnown;
  /** 0-1: how close their version is to what happened. */
  accuracy: number;
}

export interface Trace {
  kind: string;
  /** null: does not fade. */
  lastsHours: number | null;
  /** 0-1 */
  findability: number;
}

export interface PaperRecord {
  kind: string;
  holder: string;
}

export interface FactBase {
  /** One plain sentence, in the player's voice, for use as a cause or a memory. */
  summary: string;
}

/** What each kind of fact carries. Later systems extend this map. */
export interface FactData {
  'person.born': FactBase & { weightOz: number };
  'person.died': FactBase & { cause: string; age: number };
  'person.told': FactBase & { about: FactId };
  'life.event': FactBase & { event: string; choice: string | null; because: string | null; lastingHealth: number };
}

export type FactKind = keyof FactData;

interface FactOf<K extends FactKind> {
  readonly id: FactId;
  readonly at: Instant;
  readonly kind: K;
  /** Who did it. */
  readonly actors: readonly PersonId[];
  /** Who it happened to or was about. */
  readonly subjects: readonly PersonId[];
  readonly place: string;
  readonly data: Readonly<FactData[K]>;
  /** 0-10 */
  readonly importance: number;
  readonly perceived: readonly Perception[];
  readonly traces: readonly Trace[];
  readonly records: readonly PaperRecord[];
  readonly causes: readonly FactId[];
}

export type Fact = { [K in FactKind]: FactOf<K> }[FactKind];
type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never;
export type NewFact = WithoutId<Fact>;

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/** Adds a fact. There is deliberately no way to change or remove one. */
export function appendFact(facts: Fact[], fact: NewFact): Fact {
  const last = facts[facts.length - 1];
  if (last && fact.at < last.at) throw new Error('Ledger: a fact cannot be recorded before the last one');
  const id = facts.length + 1;
  for (const cause of fact.causes) {
    if (!(cause >= 1 && cause < id)) throw new Error(`Ledger: unknown cause ${cause}`);
  }
  const stored = deepFreeze(structuredClone({ ...fact, id })) as Fact;
  facts.push(stored);
  return stored;
}

export function getFact(facts: readonly Fact[], id: FactId): Fact {
  const fact = facts[id - 1];
  if (!fact) throw new Error(`Ledger: no fact ${id}`);
  return fact;
}

export interface Known {
  how: HowKnown;
  accuracy: number;
  since: Instant;
  /** The telling, if they learned it from someone. */
  via: FactId | null;
}

/** Everything one person knows: what they perceived, plus what they were told about later. */
export function knowledgeOf(facts: readonly Fact[], who: PersonId): Map<FactId, Known> {
  const known = new Map<FactId, Known>();
  for (const fact of facts) {
    const mine = fact.perceived.find((p) => p.who === who);
    if (!mine) continue;
    known.set(fact.id, { how: mine.how, accuracy: mine.accuracy, since: fact.at, via: null });
    if (fact.kind === 'person.told' && fact.subjects.includes(who) && !known.has(fact.data.about)) {
      known.set(fact.data.about, { how: 'told', accuracy: mine.accuracy, since: fact.at, via: fact.id });
    }
  }
  return known;
}

export function freezeLedger(facts: Fact[]): void {
  facts.forEach(deepFreeze);
}
