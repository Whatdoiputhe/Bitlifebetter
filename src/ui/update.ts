type Listener = (apply: () => void) => void;

let ready: (() => void) | null = null;
const listeners = new Set<Listener>();

/** Tells the screen when a newer version of the game has downloaded. */
export const updateReady = {
  announce(apply: () => void): void {
    ready = apply;
    listeners.forEach((l) => l(apply));
  },
  listen(listener: Listener): () => void {
    listeners.add(listener);
    if (ready) listener(ready);
    return () => listeners.delete(listener);
  },
};
