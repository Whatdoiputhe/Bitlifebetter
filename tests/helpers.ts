import { act, createGame } from '../src/engine/game';
import { rollPick } from '../src/engine/rng';
import { DEFAULT_ERA } from '../src/eras';
import { findEvent } from '../src/people/lifeEvents';
import type { GameState, Setup } from '../src/state/model';
import type { SaveFile } from '../src/state/save';

export function setup(seed: string, more: Partial<Setup> = {}): Setup {
  return {
    seed, era: DEFAULT_ERA, first: 'Dana', last: 'Reed', sex: 'female', birthplace: 'dubuque',
    money: 'middle', household: 'both', startAge: 0, ...more,
  };
}

/** One sensible tap: answer the waiting choice, or live another year. */
export function step(state: GameState): GameState {
  if (!state.pending) return act(state, { type: 'advance', unit: 'year', count: 1 });
  const { choices } = findEvent(state, state.pending.event);
  const choice = rollPick(state.setup.seed, choices!, 'autoplay', state.actions.length);
  return act(state, { type: 'choose', event: state.pending.event, choice: choice.id });
}

export function playWhole(s: Setup): GameState {
  let state = createGame(s);
  for (let i = 0; state.ended === null; i++) {
    if (i > 1000) throw new Error('This life never ends');
    state = step(state);
  }
  return state;
}

/** A seed whose player lives at least this long. */
export function longLife(minAge: number, more: Partial<Setup> = {}): GameState {
  for (let i = 0; i < 200; i++) {
    const state = playWhole(setup(`long-${i}`, more));
    const me = state.people[state.player]!;
    if ((me.diedAt! - me.bornAt) / 8766 >= minAge) return state;
  }
  throw new Error('No long life found');
}

export function saveOf(state: GameState, revision = 1): SaveFile {
  return { format: 'life-on-record', version: 1, id: 'test-life', revision, savedAt: 1000, state };
}
