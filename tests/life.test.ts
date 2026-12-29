import { describe, expect, it } from 'vitest';
import { ageAt } from '../src/engine/clock';
import { createGame } from '../src/engine/game';
import { getEra } from '../src/eras';
import type { Outcome } from '../src/eras/types';
import { appendFact, knowledgeOf, type Fact, type NewFact } from '../src/ledger/ledger';
import { explain } from '../src/people/explain';
import { deathChance, healthMultiplier, survivalTo } from '../src/people/mortality';
import { summarize } from '../src/people/summary';
import type { Money } from '../src/state/model';
import { longLife, playWhole, setup, step } from './helpers';

const era = getEra('usa1980s');

describe('ledger', () => {
  const fact: NewFact = {
    at: 5, kind: 'life.event', actors: [], subjects: ['a'], place: 'x',
    data: { event: 'e', choice: null, because: null, lastingHealth: 0, summary: 's' },
    importance: 1, perceived: [{ who: 'a', how: 'saw', accuracy: 1 }], traces: [], records: [], causes: [],
  };
  it('only appends, in order, with real causes, and freezes facts', () => {
    const facts: Fact[] = [];
    const stored = appendFact(facts, fact);
    expect(stored.id).toBe(1);
    expect(() => ((stored.data as { summary: string }).summary = 'changed')).toThrow();
    expect(() => appendFact(facts, { ...fact, at: 4 })).toThrow('before');
    expect(() => appendFact(facts, { ...fact, causes: [2] })).toThrow('cause');
  });
  it('knows only what was perceived or told', () => {
    const facts: Fact[] = [];
    appendFact(facts, fact);
    expect(knowledgeOf(facts, 'b').size).toBe(0);
    appendFact(facts, {
      ...fact, at: 9, kind: 'person.told', actors: ['a'], subjects: ['b'], data: { about: 1, summary: 't' },
      perceived: [{ who: 'a', how: 'lived', accuracy: 1 }, { who: 'b', how: 'lived', accuracy: 1 }],
    });
    expect(knowledgeOf(facts, 'b').get(1)).toMatchObject({ how: 'told', since: 9, via: 2 });
    expect(knowledgeOf(facts, 'a').get(1)).toMatchObject({ how: 'saw', since: 5 });
  });
});

describe('mortality', () => {
  const expectancy = (sex: 'male' | 'female', year: number) => {
    let total = 0;
    for (let age = 0; age < 115; age++) total += survivalTo(era, sex, year, age + 0.5, year);
    return total;
  };
  it('matches published 1980 life expectancy (70.0 men, 77.4 women)', () => {
    expect(Math.abs(expectancy('male', 1980) - 70.0)).toBeLessThan(0.8);
    expect(Math.abs(expectancy('female', 1980) - 77.4)).toBeLessThan(0.8);
  });
  it('improves through the decade and is frozen after 1989', () => {
    expect(expectancy('male', 1989)).toBeGreaterThan(expectancy('male', 1980));
    expect(expectancy('male', 2030)).toBe(expectancy('male', 1989));
  });
  it('rises with poor health, within limits', () => {
    expect(healthMultiplier(40, 40)).toBeGreaterThan(healthMultiplier(80, 40));
    expect(healthMultiplier(1, 20)).toBeLessThanOrEqual(4);
  });
  it('adds up the same over any split of time', () => {
    const me = createGame(setup('split')).people.self!;
    const from = me.bornAt;
    const mid = from + 240;
    const to = from + 720;
    const whole = 1 - deathChance(era, me, from, to);
    const parts = (1 - deathChance(era, me, from, mid)) * (1 - deathChance(era, me, mid, to));
    expect(parts).toBeCloseTo(whole, 10);
  });
});

describe('whole lives', () => {
  const lives = Array.from({ length: 300 }, (_, i) =>
    playWhole(setup(`life-${i}`, {
      sex: i % 2 ? 'male' : 'female',
      startAge: i % 3 ? 0 : 18,
      household: (['both', 'mother', 'father'] as const)[i % 3]!,
      money: (['struggling', 'working', 'middle', 'wealthy'] as Money[])[i % 4]!,
      birthplace: era.birthplaces[i % era.birthplaces.length]!.id,
    })),
  );

  it('end at believable ages', () => {
    const ages = lives.map((s) => (s.people.self!.diedAt! - s.people.self!.bornAt) / 8766);
    const mean = ages.reduce((a, b) => a + b) / ages.length;
    expect(mean).toBeGreaterThan(70);
    expect(mean).toBeLessThan(79);
    expect(Math.max(...ages)).toBeLessThan(115);
  });

  it('stay consistent: ledger order, stats in range, clean text, no moving on after death', () => {
    for (const s of lives) {
      expect(s.pending).toBeNull();
      expect(s.target).toBeNull();
      expect(s.now).toBe(s.people.self!.diedAt);
      for (const p of Object.values(s.people)) {
        for (const v of [...Object.values(p.stats), ...Object.values(p.baseline)]) {
          expect(v).toBeGreaterThanOrEqual(1);
          expect(v).toBeLessThanOrEqual(100);
        }
      }
      for (const c of s.feed) expect(`${c.title}${c.body}${c.chose}`).not.toMatch(/[{}]|undefined|NaN/);
      const own = s.facts.filter((f) => f.kind === 'person.died' && f.subjects[0] !== 'self');
      expect(new Set(own.map((f) => f.subjects[0])).size).toBe(own.length);
    }
  });

  it('can be explained and summed up', () => {
    for (const s of lives) {
      const sum = summarize(s);
      expect(sum.age).toBe(ageAt(s.people.self!.bornAt, s.now));
      expect(sum.outlived).toBeGreaterThanOrEqual(0);
      expect(sum.outlived).toBeLessThanOrEqual(1);
      for (const c of s.feed) {
        const reasons = explain(s, c);
        if (c.title.endsWith('is born') || c.title.endsWith(' dies') || c.title === 'You die') expect(reasons.length).toBeGreaterThan(0);
        for (const r of reasons) expect(r.text + r.source).not.toMatch(/[{}]|undefined|NaN|Infinity/);
      }
    }
  });

  it('reach most of the content', () => {
    const seen = new Set(lives.flatMap((s) => s.facts.flatMap((f) => (f.kind === 'life.event' ? [f.data.event] : []))));
    expect(era.events.filter((e) => !seen.has(e.id)).map((e) => e.id)).toEqual([]);
  });

  it('link follow-ups to the choice that caused them', () => {
    let checked = 0;
    for (const s of lives) {
      for (const f of s.facts) {
        if (f.kind !== 'life.event') continue;
        const def = era.events.find((e) => e.id === f.data.event)!;
        if (!def.after) continue;
        const cause = s.facts[f.causes[0]! - 1]!;
        expect(cause.kind === 'life.event' && cause.data.event).toBe(def.after.event);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(20);
  });
});

describe('what the character can know', () => {
  it('hides the birth until a parent tells the story', () => {
    const s = longLife(20);
    const told = s.facts.find((f) => f.kind === 'person.told')!;
    const before = { ...s, facts: s.facts.filter((f) => f.id < told.id) };
    expect(explain(before, s.feed[0]!)[0]!.text).toContain('too young');
    const after = explain(s, s.feed[0]!)[0]!;
    expect(after.text).toContain('pounds');
    expect(after.source).toMatch(/Your (mother|father) told you/);
  });
  it('shows an earlier choice behind a follow-up', () => {
    for (let i = 0; i < 300; i++) {
      const s = playWhole(setup(`cause-${i}`));
      const card = s.feed.find((c) => c.title === 'The old dog');
      if (!card) continue;
      expect(explain(s, card).some((r) => r.text === 'A stray dog: Take it in.')).toBe(true);
      return;
    }
    throw new Error('No old dog in 300 lives');
  });
});

describe('life event content', () => {
  const allOutcomes = (e: (typeof era.events)[number]): Outcome[][] => (e.choices ? e.choices.map((c) => c.outcomes) : [e.outcomes!]);
  it('is well formed', () => {
    expect(new Set(era.events.map((e) => e.id)).size).toBe(era.events.length);
    for (const e of era.events) {
      expect(!!e.choices !== !!e.outcomes, e.id).toBe(true);
      expect(e.ages[0], e.id).toBeLessThanOrEqual(e.ages[1]);
      if (e.choices) {
        expect(e.ages[0], `${e.id}: toddlers do not decide`).toBeGreaterThanOrEqual(4);
        expect(new Set(e.choices.map((c) => c.id)).size, e.id).toBe(e.choices.length);
      }
      for (const outcomes of allOutcomes(e)) {
        expect(outcomes.at(-1)!.when, `${e.id}: last outcome is the fallback`).toBeUndefined();
        outcomes.slice(0, -1).forEach((o) => expect(o.when, e.id).toBeDefined());
      }
      if (e.after) {
        const source = era.events.find((x) => x.id === e.after!.event);
        expect(source, e.id).toBeDefined();
        if (e.after.choice) expect(source!.choices!.some((c) => c.id === e.after!.choice), e.id).toBe(true);
      }
    }
  });
  it('covers every age from 0 to 100', () => {
    for (let age = 0; age <= 100; age++) expect(era.events.some((e) => age >= e.ages[0] && age <= e.ages[1])).toBe(true);
  });
  it('steps through choices without getting stuck', () => {
    let s = createGame(setup('stuck'));
    for (let i = 0; i < 50 && s.ended === null; i++) s = step(s);
    expect(s.feed.length).toBeGreaterThan(20);
  });
});
