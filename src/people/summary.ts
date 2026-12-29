import { ageAt, toDate, type Instant } from '../engine/clock';
import { getEra } from '../eras';
import { getFact, knowledgeOf } from '../ledger/ledger';
import type { GameState } from '../state/model';
import { placeName } from './creation';
import { survivalTo } from './mortality';

export interface LifeSummary {
  name: string;
  bornAt: Instant;
  diedAt: Instant;
  age: number;
  place: string;
  cause: string;
  /** Share of people of the same sex and birth year who died younger, 0-1. */
  outlived: number;
  decisions: number;
  survivedBy: string[];
  moments: { age: number; text: string }[];
  closing: string;
}

const MOMENTS = 8;

export function summarize(state: GameState): LifeSummary {
  if (state.ended === null) throw new Error('This life is not over');
  const era = getEra(state.setup.era);
  const me = state.people[state.player]!;
  const death = getFact(state.facts, state.ended);
  if (death.kind !== 'person.died') throw new Error('A life can only end with a death');
  const known = knowledgeOf(state.facts, me.id);
  const cause = era.deathCauses.find((c) => c.id === death.data.cause)!;

  const moments = state.facts
    .filter((f) => known.has(f.id) && f.id !== death.id && f.kind !== 'person.born' && f.kind !== 'person.told')
    .sort((a, b) => b.importance - a.importance || a.id - b.id)
    .slice(0, MOMENTS)
    .sort((a, b) => a.id - b.id)
    .map((f) => ({ age: ageAt(me.bornAt, f.at), text: f.data.summary }));

  const { mood } = me.stats;
  const { age } = death.data;
  const closing =
    age < 4 ? 'It was a very short life. The people who loved you remember all of it.'
    : age < 18 ? 'You did not get to grow up. The people who loved you never stopped counting the birthdays.'
    : mood >= 66 ? 'At the end, you were mostly glad of it.'
    : mood >= 50 ? 'At the end, you had made your peace with most of it.'
    : 'The last stretch was hard, and you carried it as well as anyone could.';

  return {
    name: `${me.first} ${me.last}`,
    bornAt: me.bornAt,
    diedAt: death.at,
    age,
    place: placeName(era, state.setup.birthplace),
    cause: cause.label,
    outlived: 1 - survivalTo(era, me.sex, toDate(me.bornAt).year, (death.at - me.bornAt) / 8766),
    decisions: state.actions.filter((a) => a.type === 'choose').length,
    survivedBy: Object.values(state.people)
      .filter((p) => p.id !== me.id && p.diedAt === null)
      .map((p) => `your ${p.role}, ${p.first}`),
    moments,
    closing,
  };
}
