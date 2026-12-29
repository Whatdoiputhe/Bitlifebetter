import type { Sim } from '../engine/sim';
import { ageAt, birthdayAt, HOURS_PER_DAY, HOURS_PER_YEAR, toDate } from '../engine/clock';
import { roll, rollInt, rollPick, rollWeighted } from '../engine/rng';
import type { LifeEventDef, Outcome, StatRule } from '../eras/types';
import type { Fact } from '../ledger/ledger';
import { STAT_NAMES, type GameState, type Stats, type Tone } from '../state/model';
import { livingParents } from './family';
import { applyEffects } from './stats';
import { getEra } from '../eras';

type LifeEventFact = Extract<Fact, { kind: 'life.event' }>;

const MEMORY_STARTS = 4;
const ADULT_EVENT_CHANCE = 0.85;
const FOLLOW_UP_WEIGHT = 6;

export function findEvent(state: GameState, id: string): LifeEventDef {
  const event = getEra(state.setup.era).events.find((e) => e.id === id);
  if (!event) throw new Error(`Unknown life event: ${id}`);
  return event;
}

/** Puts names into {parent}, {mother}, {father} and {place}. */
export function fillText(state: GameState, text: string): string {
  const parents = livingParents(state.people);
  const parent = parents.length ? `your ${parents[0]!.role}` : 'your family';
  const place = getEra(state.setup.era).birthplaces.find((p) => p.id === state.setup.birthplace)!;
  const words: Record<string, string> = {
    parent,
    Parent: parent[0]!.toUpperCase() + parent.slice(1),
    parents: parents.length === 2 ? 'your parents' : parent,
    place: place.name,
    first: state.setup.first,
  };
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => words[key] ?? whole);
}

function matches(stats: Stats, rule: StatRule | undefined): boolean {
  if (!rule) return true;
  return STAT_NAMES.every((stat) => {
    const range = rule[stat];
    return !range || (stats[stat] >= (range.min ?? 0) && stats[stat] <= (range.max ?? 100));
  });
}

function pastEvents(state: GameState): LifeEventFact[] {
  return state.facts.filter((f): f is LifeEventFact => f.kind === 'life.event');
}

/** The earlier choice a follow-up comes from. */
function causeOf(past: LifeEventFact[], event: LifeEventDef): LifeEventFact | undefined {
  const { after } = event;
  return after && past.findLast((f) => f.data.event === after.event && (!after.choice || f.data.choice === after.choice));
}

/** Whether an event suits this life at a given moment. Needs that can change are checked again when it comes due. */
function fits(sim: Sim, event: LifeEventDef, at: number, past: LifeEventFact[]): boolean {
  const { state } = sim;
  const age = ageAt(sim.player.bornAt, at);
  if (age < event.ages[0] || age > event.ages[1]) return false;
  const { year } = toDate(at);
  if (event.years && (year < event.years[0] || year > (event.years[1] ?? Infinity))) return false;
  if (event.money && !event.money.includes(state.setup.money)) return false;
  if (event.places) {
    const home = sim.era.birthplaces.find((p) => p.id === state.setup.birthplace)!;
    if (!event.places.includes(home.kind)) return false;
  }
  if (!matches(sim.player.stats, event.stats)) return false;

  const parents = livingParents(state.people);
  const has = (role: string) => parents.some((p) => p.role === role);
  if (event.needs === 'parent' && parents.length === 0) return false;
  if (event.needs === 'bothParents' && parents.length < 2) return false;
  if (event.needs === 'noParents' && parents.length > 0) return false;
  if ((event.needs === 'mother' || event.needs === 'father') && !has(event.needs)) return false;

  const last = past.findLast((f) => f.data.event === event.id);
  if (last && (event.repeat === undefined || at - last.at < event.repeat * HOURS_PER_YEAR)) return false;
  if (event.after) {
    const cause = causeOf(past, event);
    if (!cause) return false;
    // A repeating follow-up answers each earlier choice once.
    if (last && last.causes.includes(cause.id)) return false;
    const gap = (at - cause.at) / HOURS_PER_YEAR;
    if (gap < event.after.gap[0] || gap > event.after.gap[1]) return false;
  }
  return true;
}

/** Places at most one event in the year ahead. */
export function planYear(sim: Sim): void {
  const { state, seed } = sim;
  const age = sim.playerAge;
  if (age >= 18 && roll(seed, 'eventThisYear', age) >= ADULT_EVENT_CHANCE) return;
  const at = Math.min(
    state.now + HOURS_PER_DAY * rollInt(seed, 20, 340, 'eventDay', age) + rollInt(seed, 8, 20, 'eventHour', age),
    birthdayAt(sim.player.bornAt, age + 1) - 1,
  );
  const past = pastEvents(state);
  const options = sim.era.events.filter((e) => fits(sim, e, at, past));
  if (options.length === 0) return;
  const event = rollWeighted(seed, options, (e) => (e.weight ?? 1) * (e.after ? FOLLOW_UP_WEIGHT : 1), 'event', age);
  sim.schedule({ kind: 'lifeEvent', at, event: event.id });
}

function toneOf(changes: Partial<Stats>): Tone {
  const total = STAT_NAMES.reduce((sum, stat) => sum + (changes[stat] ?? 0), 0);
  return total >= 3 ? 'good' : total <= -3 ? 'bad' : 'plain';
}

function settle(sim: Sim, event: LifeEventDef, outcomes: Outcome[], choice: { id: string; label: string } | null): void {
  const { state, player } = sim;
  const outcome = outcomes.find((o) => matches(player.stats, o.when))!;
  const cause = causeOf(pastEvents(state), event);
  const before = { ...player.stats };
  applyEffects(player, outcome.now, outcome.lasting);
  const changes: Partial<Stats> = {};
  for (const stat of STAT_NAMES) if (player.stats[stat] !== before[stat]) changes[stat] = player.stats[stat] - before[stat];

  const remembers = sim.playerAge >= MEMORY_STARTS;
  const witnesses = sim.playerAge < 18 ? livingParents(state.people) : [];
  const text = fillText(state, outcome.text);
  const label = choice && fillText(state, choice.label);
  const fact = sim.record({
    at: state.now,
    kind: 'life.event',
    actors: choice ? [player.id] : [],
    subjects: [player.id],
    place: state.setup.birthplace,
    data: {
      event: event.id,
      choice: choice?.id ?? null,
      because: outcome.because ? fillText(state, outcome.because) : null,
      lastingHealth: outcome.lasting?.health ?? 0,
      summary: label ? `${event.title}: ${label}.` : `${event.title}.`,
    },
    importance: event.importance ?? 3,
    perceived: [
      ...(remembers ? [{ who: player.id, how: 'lived' as const, accuracy: 1 }] : []),
      // A parent knows the outline of a child's day, not all of it.
      ...witnesses.map((p) => ({ who: p.id, how: remembers ? ('heard' as const) : ('saw' as const), accuracy: remembers ? 0.6 : 1 })),
    ],
    traces: [],
    records: [],
    causes: cause ? [cause.id] : [],
  });
  sim.card({
    kind: 'event',
    title: event.title,
    body: choice ? text : `${fillText(state, event.text)} ${text}`.trim(),
    chose: label,
    tone: toneOf(changes),
    changes,
    fact: fact.id,
  });
}

export function choose(sim: Sim, eventId: string, choiceId: string): void {
  const { state } = sim;
  if (state.pending?.event !== eventId) throw new Error('That choice is not waiting');
  const event = findEvent(state, eventId);
  const choice = event.choices?.find((c) => c.id === choiceId);
  if (!choice) throw new Error(`Unknown choice: ${choiceId}`);
  state.pending = null;
  settle(sim, event, choice.outcomes, choice);
}

function birthday(sim: Sim): void {
  const { state, player } = sim;
  const age = sim.playerAge;
  const changes: Partial<Stats> = {};
  for (const stat of STAT_NAMES) changes[stat] = player.stats[stat] - state.yearStart[stat];
  state.yearStart = { ...player.stats };
  sim.card({
    kind: 'birthday',
    title: `You turn ${age}`,
    body: sim.era.birthdayLines[age] ?? '',
    chose: null,
    tone: 'plain',
    changes,
    fact: null,
  });
  sim.schedule({ kind: 'birthday', at: birthdayAt(player.bornAt, age + 1) });
  planYear(sim);
}

function birthStory(sim: Sim): void {
  const { state, player } = sim;
  const teller = livingParents(state.people)[0];
  if (!teller) return;
  const birth = state.facts.find((f) => f.kind === 'person.born' && f.subjects.includes(player.id))!;
  const fact = sim.record({
    at: state.now,
    kind: 'person.told',
    actors: [teller.id],
    subjects: [player.id],
    place: state.setup.birthplace,
    data: { about: birth.id, summary: `Your ${teller.role} told you about the day you were born.` },
    importance: 3,
    perceived: [teller.id, player.id].map((who) => ({ who, how: 'lived' as const, accuracy: 1 })),
    traces: [],
    records: [],
    causes: [birth.id],
  });
  sim.card({
    kind: 'milestone',
    title: 'The day you were born',
    body: `Your ${teller.role} tells you the story for the first time. ${birth.data.summary}`,
    chose: null,
    tone: 'plain',
    changes: {},
    fact: fact.id,
  });
}

export function installLifeEvents(sim: Sim): void {
  sim.bus.on('due', (item) => {
    if (item.kind === 'birthday') return birthday(sim);
    if (item.kind === 'birthStory') return birthStory(sim);
    if (item.kind !== 'lifeEvent') return;
    const { state } = sim;
    const event = findEvent(state, item.event);
    // A parent may have died, or health changed, since this was planned.
    if (!fits(sim, event, state.now, pastEvents(state))) return;
    if (event.outcomes) return settle(sim, event, event.outcomes, null);
    const choices = event.choices!;
    if (sim.inBackstory) {
      const choice = rollPick(sim.seed, choices, 'pastChoice', event.id, state.now);
      return settle(sim, event, choice.outcomes, choice);
    }
    state.pending = { event: event.id, at: state.now };
  });
}
