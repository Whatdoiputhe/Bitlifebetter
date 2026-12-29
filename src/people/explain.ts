import { ageAt, formatMonth, HOURS_PER_YEAR, toDate } from '../engine/clock';
import { getEra } from '../eras';
import { getFact, knowledgeOf, type Fact } from '../ledger/ledger';
import type { Card, GameState } from '../state/model';
import { populationHazard } from './mortality';
import { typicalHealth } from './stats';

export interface Reason {
  text: string;
  /** Where or when the character learned it. */
  source: string;
}

export function oneIn(chance: number): string {
  return `about 1 in ${Math.max(1, Math.round(1 / chance)).toLocaleString('en-US')}`;
}

function deathReasons(state: GameState, fact: Extract<Fact, { kind: 'person.died' }>): Reason[] {
  const person = state.people[fact.subjects[0]!]!;
  const era = getEra(state.setup.era);
  const exactAge = (fact.at - person.bornAt) / HOURS_PER_YEAR;
  const { year } = toDate(fact.at);
  const chance = 1 - Math.exp(-populationHazard(era, person.sex, exactAge, year));
  const group = person.sex === 'male' ? 'men' : 'women';
  const who = fact.data.age < 18 ? 'children' : group;
  const reasons: Reason[] = [
    { text: `In these years, ${oneIn(chance)} ${who} aged ${fact.data.age} die within a year.`, source: 'Common knowledge' },
  ];
  if (person.id !== state.player) return reasons;
  const gap = person.stats.health - typicalHealth(exactAge);
  const compared =
    gap < -6 ? 'Your health was worse than most people your age, which raised the risk.'
    : gap > 6 ? 'Your health was better than most people your age. It lowered the risk, but never to nothing.'
    : 'Your health was about normal for your age.';
  return [{ text: compared, source: 'You felt it' }, ...reasons];
}

/** What led to a card, as far as the player's character could know at this point in their life. */
export function explain(state: GameState, card: Card): Reason[] {
  if (card.fact === null) return [];
  const fact = getFact(state.facts, card.fact);
  const known = knowledgeOf(state.facts, state.player);
  const mine = known.get(fact.id);
  if (!mine) {
    const canLearn = fact.kind === 'person.born';
    return [{ text: `You were too young to remember this.${canLearn ? ' No one has told you the story yet.' : ''}`, source: 'Before your memories start' }];
  }

  const { bornAt } = state.people[state.player]!;
  const reasons: Reason[] = [];
  if (fact.kind === 'person.born') {
    const teller = mine.via === null ? null : state.people[getFact(state.facts, mine.via).actors[0]!];
    reasons.push({ text: fact.data.summary, source: teller ? `Your ${teller.role} told you, ${formatMonth(mine.since)}` : 'You know this' });
  }
  if (fact.kind === 'life.event') {
    if (card.chose) reasons.push({ text: `You chose: ${card.chose}.`, source: formatMonth(fact.at) });
    if (fact.data.because) reasons.push({ text: fact.data.because, source: 'As you see it' });
  }
  if (fact.kind === 'person.died') reasons.push(...deathReasons(state, fact));
  for (const id of fact.causes) {
    if (!known.has(id)) continue;
    const cause = getFact(state.facts, id);
    if (cause.kind === 'person.born') continue;
    const mark = fact.kind === 'person.died' ? '. It left a mark on your health.' : '';
    reasons.push({ text: cause.data.summary, source: `Age ${ageAt(bornAt, cause.at)}, ${formatMonth(cause.at)}${mark}` });
  }
  return reasons;
}
