import { ageAt, toDate } from '../engine/clock';
import { getEra, hasEra } from '../eras';
import { freezeLedger } from '../ledger/ledger';
import { STAT_NAMES, type GameState } from './model';

export const SAVE_FORMAT = 'life-on-record';
export const SAVE_VERSION = 1;

export interface SaveFile {
  format: typeof SAVE_FORMAT;
  version: number;
  id: string;
  /** Goes up by one with every write. */
  revision: number;
  /** Real-world time of the last write, in ms. */
  savedAt: number;
  state: GameState;
}

export interface SaveInfo {
  id: string;
  name: string;
  age: number;
  year: number;
  over: boolean;
  savedAt: number;
}

export class SaveError extends Error {}

type Raw = Record<string, unknown>;

/** `MIGRATIONS[n]` turns a version n save into version n + 1. */
const MIGRATIONS: Record<number, (save: Raw) => Raw> = {};

const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function checkState(state: unknown): asserts state is GameState {
  const need = (ok: boolean, what: string) => {
    if (!ok) throw new SaveError(`This save is damaged (${what}).`);
  };
  need(isObject(state), 'no life in it');
  const s = state as Raw;
  need(isObject(s.setup) && typeof s.setup.era === 'string' && typeof s.setup.seed === 'string', 'setup');
  const setup = s.setup as Raw;
  if (!hasEra(setup.era as string)) throw new SaveError('This save needs a newer version of the game.');
  const era = getEra(setup.era as string);
  need(era.birthplaces.some((p) => p.id === setup.birthplace), 'birthplace');
  need(isNumber(s.now) && isNumber(s.startedAt) && isNumber(s.nextScheduleId), 'clock');
  need(s.target === null || isNumber(s.target), 'clock');
  need(isObject(s.people) && typeof s.player === 'string' && isObject(s.people[s.player]), 'people');
  for (const person of Object.values(s.people as Raw)) {
    need(isObject(person) && isNumber(person.bornAt) && typeof person.first === 'string' && typeof person.last === 'string', 'people');
    const { stats, baseline } = person as Raw;
    need(isObject(stats) && isObject(baseline), 'stats');
    need(STAT_NAMES.every((n) => isNumber((stats as Raw)[n]) && isNumber((baseline as Raw)[n])), 'stats');
  }
  const facts = s.facts;
  need(Array.isArray(facts) && facts.length > 0, 'ledger');
  need((facts as unknown[]).every((f, i) => isObject(f) && f.id === i + 1 && isNumber(f.at) && isObject(f.data) && Array.isArray(f.perceived) && Array.isArray(f.causes)), 'ledger');
  need(Array.isArray(s.feed) && s.feed.every((c) => isObject(c) && typeof c.title === 'string' && typeof c.body === 'string' && isObject(c.changes)), 'feed');
  need(Array.isArray(s.schedule) && s.schedule.every((i) => isObject(i) && isNumber(i.at)), 'schedule');
  need(Array.isArray(s.actions) && isObject(s.yearStart), 'history');
  const known = (id: unknown) => era.events.some((e) => e.id === id);
  need(s.pending === null || (isObject(s.pending) && known(s.pending.event)), 'waiting choice');
  need((s.schedule as Raw[]).every((i) => i.kind !== 'lifeEvent' || known(i.event)), 'schedule');
  need(s.ended === null || (isNumber(s.ended) && s.ended >= 1 && s.ended <= (facts as unknown[]).length), 'ending');
}

/** Brings any save up to the current version and checks it. Throws SaveError with a message fit to show. */
export function readSave(raw: unknown): SaveFile {
  if (!isObject(raw) || raw.format !== SAVE_FORMAT) throw new SaveError('This is not a save from this game.');
  if (!Number.isInteger(raw.version) || (raw.version as number) < 1) throw new SaveError('This save is damaged (version).');
  if ((raw.version as number) > SAVE_VERSION) throw new SaveError('This save was made by a newer version of the game. Update the game, then try again.');
  let save: Raw = raw;
  while ((save.version as number) < SAVE_VERSION) {
    const version = save.version as number;
    save = { ...MIGRATIONS[version]!(save), version: version + 1 };
  }
  if (typeof save.id !== 'string' || !isNumber(save.revision) || !isNumber(save.savedAt)) throw new SaveError('This save is damaged (header).');
  checkState(save.state);
  freezeLedger(save.state.facts);
  return save as unknown as SaveFile;
}

export function parseSave(text: string): SaveFile {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SaveError('This file could not be read as a save.');
  }
  return readSave(raw);
}

export function saveInfo(save: SaveFile): SaveInfo {
  const { state } = save;
  const me = state.people[state.player]!;
  return {
    id: save.id,
    name: `${me.first} ${me.last}`,
    age: ageAt(me.bornAt, state.now),
    year: toDate(state.now).year,
    over: state.ended !== null,
    savedAt: save.savedAt,
  };
}

export function exportName(save: SaveFile): string {
  const info = saveInfo(save);
  const slug = info.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'life';
  return `${slug}-age-${info.age}.json`;
}
