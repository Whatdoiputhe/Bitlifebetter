import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { act } from '../engine/game';
import type { Action } from '../state/model';
import type { SaveFile } from '../state/save';
import { ConflictError, getLife, putLife } from '../state/storage';

export type SaveProblem = 'conflict' | 'failed' | null;

export interface Life {
  save: SaveFile | null;
  /** Why the life could not be opened. */
  error: string | null;
  problem: SaveProblem;
  play: (action: Action) => void;
  retry: () => void;
}

/** Opens a life and saves it after every action. */
export function useLife(id: string): Life {
  const [save, setSave] = useState<SaveFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [problem, setProblem] = useState<SaveProblem>(null);
  const latest = useRef<SaveFile | null>(null);
  const stored = useRef(0);
  const writing = useRef(false);

  useEffect(() => {
    let gone = false;
    setSave(null);
    setError(null);
    setProblem(null);
    latest.current = null;
    getLife(id).then(
      (found) => {
        if (gone) return;
        if (!found) return setError('This life is not on this phone.');
        latest.current = found;
        stored.current = found.revision;
        setSave(found);
      },
      (e: unknown) => !gone && setError(e instanceof Error ? e.message : 'This life could not be opened.'),
    );
    return () => {
      gone = true;
    };
  }, [id]);

  /** Writes the newest state, and again if it changed while writing. */
  const flush = useCallback(async () => {
    if (writing.current) return;
    writing.current = true;
    try {
      while (latest.current && latest.current.revision > stored.current) {
        const next = latest.current;
        await putLife(next, stored.current);
        stored.current = next.revision;
      }
      setProblem(null);
    } catch (e) {
      setProblem(e instanceof ConflictError ? 'conflict' : 'failed');
    } finally {
      writing.current = false;
    }
  }, []);

  const play = useCallback(
    (action: Action) => {
      const before = latest.current;
      if (!before) return;
      const next = { ...before, revision: before.revision + 1, savedAt: Date.now(), state: act(before.state, action) };
      latest.current = next;
      setSave(next);
      void flush();
    },
    [flush],
  );

  return { save, error, problem, play, retry: () => void flush() };
}
