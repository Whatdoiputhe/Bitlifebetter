import 'fake-indexeddb/auto';
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/game';
import { explain } from '../src/people/explain';
import { summarize } from '../src/people/summary';
import { exportName, parseSave, readSave, SAVE_VERSION, saveInfo } from '../src/state/save';
import { ConflictError, deleteLife, getLife, listLives, putLife } from '../src/state/storage';
import { playWhole, saveOf, setup, step } from './helpers';

function midLife() {
  let state = createGame(setup('saves'));
  while (!state.pending) state = step(state);
  return state;
}

describe('save files', () => {
  it('come back identical, and play on identically', () => {
    const save = saveOf(midLife());
    const back = parseSave(JSON.stringify(save));
    expect(back).toEqual(save);
    let a = save.state;
    let b = back.state;
    for (let i = 0; i < 30 && a.ended === null; i++) [a, b] = [step(a), step(b)];
    expect(b).toEqual(a);
  });
  it('explain themselves when they cannot be read', () => {
    const save = saveOf(midLife());
    expect(() => parseSave('nonsense')).toThrow('could not be read');
    expect(() => parseSave('{}')).toThrow('not a save');
    expect(() => readSave({ ...save, version: SAVE_VERSION + 1 })).toThrow('newer version');
    expect(() => readSave({ ...save, state: { ...save.state, facts: [] } })).toThrow('damaged');
    expect(() => readSave({ ...save, state: { ...save.state, people: {} } })).toThrow('damaged');
    expect(() => readSave({ ...save, state: { ...save.state, pending: { event: 'gone', at: 0 } } })).toThrow('damaged');
  });
  it('have a tidy file name', () => {
    expect(exportName(saveOf(createGame(setup('n', { first: "D'Arcy  Ann", last: 'O/Neil' }))))).toBe('d-arcy-ann-o-neil-age-0.json');
  });
});

describe('old saves', () => {
  const dir = new URL('./fixtures/saves/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  it('exist for every version so far', () => {
    for (let v = 1; v <= SAVE_VERSION; v++) expect(files.some((f) => f.startsWith(`v${v}-`))).toBe(true);
  });
  it.each(files)('%s loads and can be played to the end', (file) => {
    const save = parseSave(readFileSync(new URL(file, dir), 'utf8'));
    expect(save.version).toBe(SAVE_VERSION);
    let { state } = save;
    for (let i = 0; state.ended === null && i < 1000; i++) state = step(state);
    expect(summarize(state).age).toBeGreaterThanOrEqual(0);
    state.feed.forEach((c) => explain(state, c));
  });
});

describe('storage on the phone', () => {
  beforeEach(async () => {
    for (const life of (await listLives()).lives) await deleteLife(life.id);
  });
  it('keeps separate lives, newest first, and deletes only the one asked for', async () => {
    await putLife({ ...saveOf(midLife()), id: 'a', savedAt: 1 }, 0);
    await putLife({ ...saveOf(playWhole(setup('b'))), id: 'b', savedAt: 2 }, 0);
    const { lives, unreadable } = await listLives();
    expect(lives.map((l) => [l.id, l.over])).toEqual([['b', true], ['a', false]]);
    expect(unreadable).toBe(0);
    await deleteLife('b');
    expect((await listLives()).lives.map((l) => l.id)).toEqual(['a']);
    expect(await getLife('b')).toBeNull();
  });
  it('restores exactly what was saved', async () => {
    const save = saveOf(midLife());
    await putLife(save, 0);
    expect(await getLife(save.id)).toEqual(save);
    expect(saveInfo(save).name).toBe('Dana Reed');
  });
  it('refuses to overwrite newer progress from another tab', async () => {
    const save = saveOf(midLife());
    await putLife(save, 0);
    await putLife({ ...save, revision: 2 }, 1);
    await expect(putLife({ ...save, revision: 2 }, 1)).rejects.toBeInstanceOf(ConflictError);
    expect((await getLife(save.id))!.revision).toBe(2);
  });
});
