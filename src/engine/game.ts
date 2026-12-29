import { getEra } from '../eras';
import type { Action, GameState, Setup } from '../state/model';
import { newLife } from '../people/creation';
import { installAging } from '../people/stats';
import { installMortality } from '../people/mortality';
import { installFamily } from '../people/family';
import { choose, installLifeEvents } from '../people/lifeEvents';
import { addTime, ageAt, birthdayAt, nextMonthStart, type Instant } from './clock';
import { Sim } from './sim';

/** Systems react to the same message in this order. */
function openSim(state: GameState): Sim {
  const sim = new Sim(state, getEra(state.setup.era));
  installAging(sim);
  installMortality(sim);
  installFamily(sim);
  installLifeEvents(sim);
  return sim;
}

/** Moves time toward the target, stopping for choices and death. */
function run(sim: Sim): void {
  const { state } = sim;
  while (state.target !== null && !state.pending && state.ended === null) {
    const month = nextMonthStart(state.now);
    const item = state.schedule[0];
    const next = Math.min(month, item?.at ?? Infinity);
    if (next > state.target) {
      state.now = state.target;
      state.target = null;
      return;
    }
    state.now = Math.max(state.now, next);
    if (month === next) {
      sim.bus.emit('month', { until: nextMonthStart(month), partial: false });
    } else {
      state.schedule.shift();
      sim.bus.emit('due', item!);
    }
  }
  if (state.ended !== null) state.target = null;
}

export function createGame(setup: Setup): GameState {
  const state = newLife(setup);
  const sim = openSim(state);
  sim.bus.emit('month', { until: nextMonthStart(state.now), partial: true });
  if (state.now < state.startedAt) {
    state.target = state.startedAt;
    run(sim);
  }
  return state;
}

function targetOf(state: GameState, action: Extract<Action, { type: 'advance' }>): Instant {
  if (!Number.isInteger(action.count) || action.count < 1) throw new Error('Advance needs a whole number of at least 1');
  if (action.unit !== 'year') return addTime(state.now, action.unit, action.count);
  const { bornAt } = state.people[state.player]!;
  return birthdayAt(bornAt, ageAt(bornAt, state.now) + action.count);
}

/** Applies one action and returns the new state. The state passed in is left alone. */
export function act(before: GameState, action: Action): GameState {
  if (before.ended !== null) throw new Error('This life is over');
  // Facts and cards are never changed once written, so they are shared instead of copied.
  const { facts, feed, ...rest } = before;
  const state: GameState = { ...structuredClone(rest), facts: [...facts], feed: [...feed] };
  const sim = openSim(state);
  if (action.type === 'advance') {
    if (state.pending) throw new Error('A choice is waiting');
    state.target = targetOf(state, action);
  } else {
    choose(sim, action.event, action.choice);
  }
  state.actions.push(action);
  run(sim);
  return state;
}

export function replay(setup: Setup, actions: readonly Action[]): GameState {
  return actions.reduce(act, createGame(setup));
}
