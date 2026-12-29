import type { EraPack } from '../eras/types';
import { appendFact, type Fact, type NewFact } from '../ledger/ledger';
import type { Card, GameState, Person, Scheduled } from '../state/model';
import { Bus } from './bus';
import { ageAt, type Instant } from './clock';

export interface SimEvents {
  /** A calendar month has begun, or a life began partway through one. `until` is where it ends. */
  month: { until: Instant; partial: boolean };
  /** A scheduled item has come due. */
  due: Scheduled;
  fact: Fact;
  died: { person: Person; fact: Fact };
}

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never;

/** What every system gets: the state being worked on, the era's data, and the bus. */
export class Sim {
  readonly bus = new Bus<SimEvents>();

  constructor(
    readonly state: GameState,
    readonly era: EraPack,
  ) {}

  get seed(): string {
    return this.state.setup.seed;
  }

  get player(): Person {
    return this.state.people[this.state.player]!;
  }

  get playerAge(): number {
    return ageAt(this.player.bornAt, this.state.now);
  }

  /** True while an 18-year-old's past is being lived out before play begins. */
  get inBackstory(): boolean {
    return this.state.now < this.state.startedAt;
  }

  record(fact: NewFact): Fact {
    const stored = appendFact(this.state.facts, fact);
    this.bus.emit('fact', stored);
    return stored;
  }

  schedule(item: WithoutId<Scheduled>): void {
    if (item.at < this.state.now) throw new Error('Cannot schedule something in the past');
    this.state.schedule.push({ ...item, id: this.state.nextScheduleId++ } as Scheduled);
    this.state.schedule.sort((a, b) => a.at - b.at || a.id - b.id);
  }

  card(card: Omit<Card, 'id' | 'at' | 'age'>): void {
    this.state.feed.push({ ...card, id: this.state.feed.length + 1, at: this.state.now, age: this.playerAge });
  }
}
