import { birthdayAt, formatHour, toDate, toInstant } from '../engine/clock';
import { rollInt, rollNormal, rollPick } from '../engine/rng';
import { Sim } from '../engine/sim';
import { getEra } from '../eras';
import type { EraPack } from '../eras/types';
import type { GameState, Person, Setup } from '../state/model';
import { makeParents } from './family';
import { planYear } from './lifeEvents';
import { rollBaseline } from './stats';

export const NAME_MAX = 30;

export function cleanName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
}

export function placeName(era: EraPack, id: string): string {
  const place = era.birthplaces.find((p) => p.id === id);
  if (!place) throw new Error(`Unknown birthplace: ${id}`);
  return `${place.name}, ${place.state}`;
}

export function randomFirstName(setup: Pick<Setup, 'era' | 'sex'>, seed: string): string {
  return rollPick(seed, getEra(setup.era).firstNames[setup.sex], 'firstName');
}

export function randomLastName(era: string, seed: string): string {
  return rollPick(seed, getEra(era).lastNames, 'lastName');
}

/** Builds a newborn. For an 18-year-old start, the engine then lives out the years before play. */
export function newLife(rawSetup: Setup): GameState {
  const setup: Setup = { ...rawSetup, first: cleanName(rawSetup.first), last: cleanName(rawSetup.last) };
  if (!setup.first || !setup.last) throw new Error('A first and last name are needed');
  const { seed } = setup;
  const era = getEra(setup.era);
  const place = placeName(era, setup.birthplace);

  const startOfYear = toInstant(era.startYear - setup.startAge, 1, 1);
  const bornAt = startOfYear + rollInt(seed, 0, 365 * 24 - 1, 'bornAt');
  const baseline = rollBaseline(seed, 'self', setup.money);
  const self: Person = {
    id: 'self',
    role: 'self',
    first: setup.first,
    last: setup.last,
    sex: setup.sex,
    bornAt,
    diedAt: null,
    baseline,
    stats: { ...baseline },
  };
  const parents = makeParents(setup, era, bornAt);

  const state: GameState = {
    setup,
    now: bornAt,
    target: null,
    startedAt: birthdayAt(bornAt, setup.startAge),
    player: self.id,
    people: Object.fromEntries([self, ...parents].map((p) => [p.id, p])),
    facts: [],
    schedule: [],
    nextScheduleId: 1,
    feed: [],
    pending: null,
    yearStart: { ...baseline },
    actions: [],
    ended: null,
  };

  const sim = new Sim(state, era);
  const weightOz = Math.round(Math.min(176, Math.max(72, rollNormal(seed, setup.sex === 'male' ? 122 : 117, 16, 'birthWeight'))));
  const birth = sim.record({
    at: bornAt,
    kind: 'person.born',
    actors: parents.filter((p) => p.role === 'mother').map((p) => p.id),
    subjects: [self.id],
    place: setup.birthplace,
    data: {
      weightOz,
      summary: `You were born at ${formatHour(bornAt)}, weighing ${Math.floor(weightOz / 16)} pounds ${weightOz % 16} ounces.`,
    },
    importance: 8,
    perceived: parents.map((p) => ({ who: p.id, how: p.role === 'mother' ? ('lived' as const) : ('saw' as const), accuracy: 1 })),
    traces: [],
    records: [{ kind: 'Birth certificate', holder: 'County records office' }],
    causes: [],
  });
  const names = parents.map((p) => p.first).join(' and ');
  const home: Record<Setup['money'], string> = {
    struggling: 'There is not enough money, and there may not be for a while.',
    working: 'Money is tight but it comes in every week.',
    middle: 'The bills get paid and there is a little left over.',
    wealthy: 'Money is not something your family worries about.',
  };
  sim.card({
    kind: 'milestone',
    title: `${setup.first} ${setup.last} is born`,
    body: `${place}, ${toDate(bornAt).year}. You go home with ${names} ${setup.last}. ${home[setup.money]}`,
    chose: null,
    tone: 'plain',
    changes: {},
    fact: birth.id,
  });

  sim.schedule({ kind: 'birthday', at: birthdayAt(bornAt, 1) });
  sim.schedule({ kind: 'birthStory', at: birthdayAt(bornAt, 5) + 24 * rollInt(seed, 20, 340, 'birthStory') });
  planYear(sim);
  return state;
}
