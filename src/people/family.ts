import type { Sim } from '../engine/sim';
import { birthdayAt, type Instant } from '../engine/clock';
import { rollInt, rollNormal, rollPick } from '../engine/rng';
import type { EraPack } from '../eras/types';
import type { Person, Setup } from '../state/model';
import { applyEffects, rollBaseline, statsAtAge } from './stats';

const GRIEF_NOW = { mood: -25, health: -3 };
const GRIEF_LASTING = { mood: -3 };

function makeParent(setup: Setup, era: EraPack, role: 'mother' | 'father', childBorn: Instant, age: number): Person {
  const { seed, money } = setup;
  const sex = role === 'mother' ? 'female' : 'male';
  const bornAt = birthdayAt(childBorn, -age) - 24 * rollInt(seed, 0, 364, 'parentBirthday', role);
  const baseline = rollBaseline(seed, role, money);
  return {
    id: role,
    role,
    first: rollPick(seed, era.parentNames[sex], 'parentName', role),
    last: setup.last,
    sex,
    bornAt,
    diedAt: null,
    baseline,
    stats: statsAtAge({ baseline }, age),
  };
}

export function makeParents(setup: Setup, era: EraPack, childBorn: Instant): Person[] {
  const { seed, household } = setup;
  const within = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n)));
  const motherAge = within(rollNormal(seed, 26, 5, 'motherAge'), 18, 43);
  const fatherAge = within(motherAge + rollNormal(seed, 2.5, 3, 'fatherAge'), 18, 60);
  const parents: Person[] = [];
  if (household !== 'father') parents.push(makeParent(setup, era, 'mother', childBorn, motherAge));
  if (household !== 'mother') parents.push(makeParent(setup, era, 'father', childBorn, fatherAge));
  return parents;
}

export function livingParents(people: Record<string, Person>): Person[] {
  return Object.values(people).filter((p) => p.role !== 'self' && p.diedAt === null);
}

export function installFamily(sim: Sim): void {
  sim.bus.on('died', ({ person, fact }) => {
    if (person.role === 'self' || fact.kind !== 'person.died') return;
    const { player, state } = sim;
    const before = { ...player.stats };
    applyEffects(player, GRIEF_NOW, GRIEF_LASTING);
    const cause = sim.era.deathCauses.find((c) => c.id === fact.data.cause)!.label;
    const orphaned = sim.playerAge < 18 && livingParents(state.people).length === 0;
    sim.card({
      kind: 'milestone',
      title: `Your ${person.role} dies`,
      body:
        `${person.first} ${person.last} died of ${cause} at ${fact.data.age}.` +
        (orphaned ? ' Relatives take you in, and you finish growing up under their roof.' : ''),
      chose: null,
      tone: 'grave',
      changes: { mood: player.stats.mood - before.mood, health: player.stats.health - before.health },
      fact: fact.id,
    });
  });
}
