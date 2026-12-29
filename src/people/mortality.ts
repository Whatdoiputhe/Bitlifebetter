import type { Sim } from '../engine/sim';
import { ageAt, HOURS_PER_DAY, HOURS_PER_YEAR, toDate, type Instant } from '../engine/clock';
import { roll, rollWeighted } from '../engine/rng';
import type { EraPack } from '../eras/types';
import type { Person, Sex } from '../state/model';
import { typicalHealth } from './stats';

const NEWBORN_DAYS = 28;
const NEWBORN_SHARE = 0.65;
const MAX_HAZARD = 0.7;

/** Yearly chance-rate of dying at an exact age, for the population as a whole. */
export function populationHazard(era: EraPack, sex: Sex, age: number, year: number): number {
  const infant = era.infantDeathRate(sex, year);
  const days = age * 365.25;
  if (days < NEWBORN_DAYS) return (infant * NEWBORN_SHARE * 365.25) / NEWBORN_DAYS;
  if (age < 1) return (infant * (1 - NEWBORN_SHARE) * 365.25) / (365.25 - NEWBORN_DAYS);
  const points = era.deathRates(sex, year);
  const first = points[0]!;
  if (age <= first.age) return first.rate;
  let i = 1;
  while (i < points.length - 1 && points[i]!.age < age) i++;
  const lo = points[i - 1]!;
  const hi = points[i]!;
  const t = (age - lo.age) / (hi.age - lo.age);
  return Math.min(MAX_HAZARD, Math.exp(Math.log(lo.rate) + t * (Math.log(hi.rate) - Math.log(lo.rate))));
}

export function healthMultiplier(health: number, age: number): number {
  return Math.min(4, Math.max(0.4, Math.exp(0.03 * (typicalHealth(age) - health))));
}

/** Chance this person dies between two instants. */
export function deathChance(era: EraPack, person: Person, from: Instant, to: Instant): number {
  let total = 0;
  // Day by day in the first year, when risk changes fastest; otherwise the middle of the span will do.
  const infant = from - person.bornAt < HOURS_PER_YEAR;
  const step = infant ? HOURS_PER_DAY : to - from;
  for (let at = from; at < to; at += step) {
    const span = Math.min(step, to - at);
    const mid = at + span / 2;
    const age = (mid - person.bornAt) / HOURS_PER_YEAR;
    const hazard = populationHazard(era, person.sex, age, toDate(Math.floor(mid)).year);
    total += hazard * healthMultiplier(person.stats.health, age) * (span / HOURS_PER_YEAR);
  }
  return 1 - Math.exp(-total);
}

/** Share of people born in `year` still alive at `age`. */
export function survivalTo(era: EraPack, sex: Sex, bornYear: number, age: number, frozenYear?: number): number {
  let total = 0;
  const step = 1 / 52;
  for (let a = 0; a < age; a += step) {
    const span = Math.min(step, age - a);
    total += populationHazard(era, sex, a + span / 2, frozenYear ?? Math.floor(bornYear + a)) * span;
  }
  return Math.exp(-total);
}

export function installMortality(sim: Sim): void {
  sim.bus.on('month', ({ until }) => {
    const { state, era, seed } = sim;
    for (const person of Object.values(state.people)) {
      if (person.diedAt !== null) continue;
      // The player is known to have lived until play begins.
      const from = person.id === state.player ? Math.max(state.now, state.startedAt) : state.now;
      if (from >= until) continue;
      const chance = deathChance(era, person, from, until);
      const u = roll(seed, 'mortality', person.id, from);
      if (u >= chance) continue;
      const at = from + Math.floor((u / chance) * (until - from));
      const age = (at - person.bornAt) / HOURS_PER_YEAR;
      const causes = era.deathCauses.filter((c) => age >= c.ages[0] && age < c.ages[1] && (c.sex ?? person.sex) === person.sex);
      const cause = rollWeighted(seed, causes, (c) => c.weight, 'cause', person.id, from);
      sim.schedule({ kind: 'death', at, person: person.id, cause: cause.id });
    }
  });

  sim.bus.on('due', (item) => {
    if (item.kind !== 'death') return;
    const { state, era } = sim;
    const person = state.people[item.person]!;
    if (person.diedAt !== null) return;
    person.diedAt = state.now;
    const cause = era.deathCauses.find((c) => c.id === item.cause)!;
    const isPlayer = person.id === state.player;
    const age = ageAt(person.bornAt, state.now);
    const who = isPlayer ? 'You' : `Your ${person.role}, ${person.first},`;
    const fact = sim.record({
      at: state.now,
      kind: 'person.died',
      actors: [],
      subjects: [person.id],
      place: state.setup.birthplace,
      data: { cause: cause.id, age, summary: `${who} died of ${cause.label}.` },
      importance: 10,
      perceived: Object.values(state.people)
        .filter((p) => p.diedAt === null || p.id === person.id)
        .filter((p) => p.id !== state.player || sim.playerAge >= 4)
        .map((p) => ({ who: p.id, how: p.id === person.id ? ('lived' as const) : ('told' as const), accuracy: 1 })),
      traces: [],
      records: [{ kind: 'Death certificate', holder: 'County records office' }],
      causes: isPlayer
        ? state.facts.filter((f) => f.kind === 'life.event' && f.data.lastingHealth < 0).map((f) => f.id)
        : [],
    });
    if (isPlayer) {
      state.ended = fact.id;
      sim.card({ kind: 'milestone', title: 'You die', body: `You are ${age}. It is ${cause.label}.`, chose: null, tone: 'grave', changes: {}, fact: fact.id });
    }
    sim.bus.emit('died', { person, fact });
  });
}
