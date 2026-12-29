export type Handler<T> = (payload: T) => void;

/** Typed messages between systems. Handlers run at once, in the order they subscribed. */
export class Bus<Events extends object> {
  private handlers: { [K in keyof Events]?: Handler<Events[K]>[] } = {};

  on<K extends keyof Events>(type: K, handler: Handler<Events[K]>): void {
    (this.handlers[type] ??= []).push(handler);
  }

  emit<K extends keyof Events>(type: K, payload: Events[K]): void {
    for (const handler of this.handlers[type] ?? []) handler(payload);
  }
}
