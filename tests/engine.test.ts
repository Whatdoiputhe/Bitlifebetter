import { describe, expect, it } from 'vitest';
import { addTime, ageAt, birthdayAt, formatDate, nextMonthStart, toDate, toInstant } from '../src/engine/clock';
import { act, createGame, replay } from '../src/engine/game';
import { roll, rollInt, rollNormal, rollWeighted } from '../src/engine/rng';
import { longLife, playWhole, setup, step } from './helpers';

describe('clock', () => {
  it('converts both ways', () => {
    expect(toInstant(1900, 1, 1)).toBe(0);
    const at = toInstant(1984, 2, 29, 17);
    expect(toDate(at)).toEqual({ year: 1984, month: 2, day: 29, hour: 17 });
    expect(formatDate(at)).toBe('29 February 1984');
  });
  it('handles leap day birthdays', () => {
    const born = toInstant(1980, 2, 29, 5);
    expect(toDate(birthdayAt(born, 1))).toMatchObject({ month: 2, day: 28 });
    expect(toDate(birthdayAt(born, 4))).toMatchObject({ month: 2, day: 29 });
    expect(ageAt(born, birthdayAt(born, 4) - 1)).toBe(3);
    expect(ageAt(born, birthdayAt(born, 4))).toBe(4);
  });
  it('steps by month, day and hour', () => {
    expect(toDate(addTime(toInstant(1981, 1, 31), 'month', 1))).toMatchObject({ month: 2, day: 28 });
    expect(toDate(addTime(toInstant(1980, 12, 31), 'day', 1))).toMatchObject({ year: 1981, month: 1, day: 1 });
    expect(nextMonthStart(toInstant(1980, 12, 1))).toBe(toInstant(1981, 1, 1));
  });
});

describe('rng', () => {
  it('depends only on seed and key', () => {
    expect(roll('a', 'x', 1)).toBe(roll('a', 'x', 1));
    expect(roll('a', 'x', 1)).not.toBe(roll('a', 'x', 2));
    expect(roll('a', 'x', 1)).not.toBe(roll('b', 'x', 1));
  });
  it('is even and independent across neighboring keys', () => {
    const n = 20_000;
    const rolls = Array.from({ length: n }, (_, i) => roll('seed', 'k', i));
    const buckets = Array<number>(10).fill(0);
    rolls.forEach((r) => buckets[Math.floor(r * 10)]!++);
    buckets.forEach((b) => expect(Math.abs(b - n / 10)).toBeLessThan(200));
    const corr = rolls.slice(1).reduce((s, r, i) => s + (r - 0.5) * (rolls[i]! - 0.5), 0) / n / (1 / 12);
    expect(Math.abs(corr)).toBeLessThan(0.03);
  });
  it('gives the asked ranges, spread and weights', () => {
    const n = 10_000;
    const ints = new Set(Array.from({ length: 500 }, (_, i) => rollInt('s', 2, 5, i)));
    expect([...ints].sort()).toEqual([2, 3, 4, 5]);
    const normals = Array.from({ length: n }, (_, i) => rollNormal('s', 50, 10, i));
    const mean = normals.reduce((a, b) => a + b) / n;
    const sd = Math.sqrt(normals.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
    expect(mean).toBeCloseTo(50, 0);
    expect(sd).toBeCloseTo(10, 0);
    const heavy = Array.from({ length: n }, (_, i) => rollWeighted('s', [1, 3], (w) => w, i)).filter((w) => w === 3).length;
    expect(heavy / n).toBeCloseTo(0.75, 1);
  });
});

describe('playing', () => {
  it('replays a whole life exactly', () => {
    const life = longLife(60);
    expect(replay(life.setup, life.actions)).toEqual(life);
  });

  it('gives the same life in months as in years', () => {
    for (let s = 0; s < 12; s++) {
      let years = createGame(setup(`grain-${s}`));
      let months = years;
      while (years.ended === null && ageAt(years.people.self!.bornAt, years.now) < 30) years = step(years);
      while (months.ended === null && months.now < years.now) {
        // Answer exactly as the yearly life did.
        const answer = years.actions.filter((a) => a.type === 'choose')[months.actions.filter((a) => a.type === 'choose').length];
        if (months.pending) months = act(months, answer!);
        else {
          const unit = addTime(months.now, 'month', 1) <= years.now ? 'month' : addTime(months.now, 'day', 1) <= years.now ? 'day' : 'hour';
          months = act(months, { type: 'advance', unit, count: 1 });
        }
      }
      expect(months.now).toBe(years.now);
      expect(months.facts).toEqual(years.facts);
      expect(months.people).toEqual(years.people);
      expect(months.feed).toEqual(years.feed);
    }
  });

  it('never changes the state it was given', () => {
    let state = createGame(setup('pure'));
    for (let i = 0; i < 40 && state.ended === null; i++) {
      const copy = structuredClone(state);
      const next = step(state);
      expect(state).toEqual(copy);
      state = next;
    }
  });

  it('advances a year to the next birthday, and carries on there after a choice', () => {
    let state = createGame(setup('birthdays'));
    const { bornAt } = state.people.self!;
    for (let age = 1; age <= 30 && state.ended === null; age++) {
      state = step(state);
      while (state.pending) state = step(state);
      if (state.ended === null) expect(state.now).toBe(birthdayAt(bornAt, age));
    }
  });

  it('refuses moves that make no sense', () => {
    let state = createGame(setup('refuse'));
    expect(() => act(state, { type: 'choose', event: 'stray-dog', choice: 'keep' })).toThrow();
    expect(() => act(state, { type: 'advance', unit: 'day', count: 0 })).toThrow();
    while (!state.pending) state = step(state);
    expect(() => act(state, { type: 'advance', unit: 'year', count: 1 })).toThrow();
    expect(() => act(state, { type: 'choose', event: state.pending!.event, choice: 'nope' })).toThrow();
    expect(() => step(playWhole(setup('refuse')))).toThrow('over');
  });

  it('starts an 18-year-old in 1980 with a lived past', () => {
    for (let s = 0; s < 40; s++) {
      const state = createGame(setup(`adult-${s}`, { startAge: 18 }));
      const me = state.people.self!;
      expect(toDate(state.now).year).toBe(1980);
      expect(ageAt(me.bornAt, state.now)).toBe(18);
      expect(state.ended).toBeNull();
      expect(state.pending).toBeNull();
      expect(state.actions).toEqual([]);
      expect(state.facts.filter((f) => f.kind === 'life.event').length).toBeGreaterThan(9);
      expect(state.feed.at(-1)!.title).toBe('You turn 18');
    }
  });

  it('starts a newborn in 1980', () => {
    const state = createGame(setup('baby'));
    expect(toDate(state.now).year).toBe(1980);
    expect(state.feed).toHaveLength(1);
  });
});
