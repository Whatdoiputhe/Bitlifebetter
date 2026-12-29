import { readSave, saveInfo, type SaveFile, type SaveInfo } from './save';

const DB_NAME = 'life-on-record';
const STORE = 'lives';

export class ConflictError extends Error {
  constructor() {
    super('This life was changed in another tab or window.');
  }
}

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => {
      const db = request.result;
      // Phones may close the database while the app sleeps. Open it again next time.
      db.onclose = () => (opening = null);
      db.onversionchange = () => {
        db.close();
        opening = null;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    opening = null;
    throw error;
  });
  return opening;
}

function read<T>(request: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise((resolve, reject) => {
        const r = request(db.transaction(STORE).objectStore(STORE));
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      }),
  );
}

/** Writes a life. `replaces` is the revision we last stored (0 for a new life); anything else there means another tab moved on. */
export async function putLife(save: SaveFile, replaces: number): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    let conflict = false;
    const current = store.get(save.id) as IDBRequest<SaveFile | undefined>;
    current.onsuccess = () => {
      if ((current.result?.revision ?? 0) !== replaces) {
        conflict = true;
        tx.abort();
      } else {
        store.put(save);
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(conflict ? new ConflictError() : tx.error);
  });
}

export async function getLife(id: string): Promise<SaveFile | null> {
  const raw = await read<unknown>((store) => store.get(id) as IDBRequest<unknown>);
  return raw === undefined ? null : readSave(raw);
}

export interface LifeList {
  lives: SaveInfo[];
  /** Saves that are stored but could not be opened. They are left untouched. */
  unreadable: number;
}

/** Most recently played first. */
export async function listLives(): Promise<LifeList> {
  const all = await read<unknown[]>((store) => store.getAll() as IDBRequest<unknown[]>);
  const list: LifeList = { lives: [], unreadable: 0 };
  for (const raw of all) {
    try {
      list.lives.push(saveInfo(readSave(raw)));
    } catch {
      list.unreadable++;
    }
  }
  list.lives.sort((a, b) => b.savedAt - a.savedAt);
  return list;
}

export async function deleteLife(id: string): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
