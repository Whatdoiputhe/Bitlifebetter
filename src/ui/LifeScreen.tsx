import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ageAt, birthdayAt, formatDate, formatMonth } from '../engine/clock';
import { explain } from '../people/explain';
import { STAT_NAMES, type Card, type GameState } from '../state/model';
import { FeedCard } from './FeedCard';
import { ChoiceCard } from './ChoiceCard';
import { EndCard } from './EndCard';
import { exportLife } from './files';
import { go, href } from './router';
import { Sheet } from './Sheet';
import { StatsPanel } from './StatsPanel';
import { ThemePicker } from './ThemePicker';
import { useLife } from './useLife';
import { STAT_LABEL } from './words';

interface YearGroup {
  age: number;
  cards: Card[];
}

function byAge(cards: Card[]): YearGroup[] {
  const groups: YearGroup[] = [];
  for (const card of cards) {
    const last = groups[groups.length - 1];
    if (last?.age === card.age) last.cards.push(card);
    else groups.push({ age: card.age, cards: [card] });
  }
  return groups;
}

function StatStrip({ state }: { state: GameState }) {
  const { stats } = state.people[state.player]!;
  return (
    <dl class="strip">
      {STAT_NAMES.map((stat) => (
        <div key={stat}>
          <dt>{STAT_LABEL[stat]}</dt>
          <dd>{Math.round(stats[stat])}</dd>
          <span class="bar" aria-hidden="true">
            <span class={stats[stat] < 30 ? 'low' : ''} style={{ width: `${stats[stat]}%` }} />
          </span>
        </div>
      ))}
    </dl>
  );
}

function Feed({ state, onCard }: { state: GameState; onCard: (card: Card) => void }) {
  const hasPast = state.startedAt > state.people[state.player]!.bornAt;
  const [showPast, setShowPast] = useState(false);
  const shown = useMemo(
    () => byAge(hasPast && !showPast ? state.feed.filter((c) => c.at >= state.startedAt) : state.feed),
    [state.feed, state.startedAt, hasPast, showPast],
  );
  const { bornAt } = state.people[state.player]!;
  return (
    <>
      {hasPast && (
        <button class="btn quiet wide past" aria-expanded={showPast} onClick={() => setShowPast(!showPast)}>
          {showPast ? 'Hide your first 18 years' : 'Read your first 18 years'}
        </button>
      )}
      {shown.map((group) => (
        <section key={group.age} class="year">
          <h2>
            Age {group.age}
            <span>{formatMonth(birthdayAt(bornAt, group.age))}</span>
          </h2>
          {group.cards.map((card) => (
            <FeedCard key={card.id} card={card} onOpen={onCard} />
          ))}
        </section>
      ))}
    </>
  );
}

function Reasons({ state, card, onClose }: { state: GameState; card: Card; onClose: () => void }) {
  const reasons = explain(state, card);
  return (
    <Sheet title="What led to this" onClose={onClose}>
      <p class="sheet-about">{card.title}</p>
      {reasons.length === 0 && <p>Nothing you know of. It just happened.</p>}
      <ol class="reasons">
        {reasons.map((r, i) => (
          <li key={i}>
            {r.text}
            <small>{r.source}</small>
          </li>
        ))}
      </ol>
    </Sheet>
  );
}

export function LifeScreen({ id, tab }: { id: string; tab: 'life' | 'stats' }) {
  const { save, error, problem, play, retry } = useLife(id);
  const [open, setOpen] = useState<Card | null>(null);
  const [menu, setMenu] = useState(false);
  const feed = useRef<HTMLElement>(null);
  const seen = useRef<number | null>(null);
  const state = save?.state;
  const lastCard = state?.feed.length ?? 0;
  const pending = state?.pending?.event ?? null;

  // Bring the first new card (or a new choice) to the top, or open an existing life at its end.
  useEffect(() => {
    const box = feed.current;
    if (!box || tab !== 'life' || !state) return;
    const firstNew = seen.current === null ? null : box.querySelector<HTMLElement>(`[data-card="${seen.current + 1}"]`);
    if (firstNew) firstNew.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    else box.scrollTop = box.scrollHeight;
    seen.current = lastCard;
  }, [lastCard, pending, tab, !state]);

  if (error) {
    return (
      <div class="screen">
        <main class="scroll page">
          <h1>This life won't open</h1>
          <p>{error}</p>
        </main>
        <div class="dock">
          <a class="btn main" href={href.home}>Back to all lives</a>
        </div>
      </div>
    );
  }
  if (!save || !state) return <div class="screen" aria-busy="true" />;

  const me = state.people[state.player]!;
  const age = ageAt(me.bornAt, state.now);
  const over = state.ended !== null;
  return (
    <div class="screen">
      <header class="top">
        <div class="who">
          <h1>{me.first} {me.last}</h1>
          <p>{over ? `Died aged ${age}` : `Age ${age}`}, {formatDate(state.now)}</p>
        </div>
        <button class="btn quiet" onClick={() => setMenu(true)}>Menu</button>
      </header>
      {tab === 'life' && <StatStrip state={state} />}
      {problem && (
        <div class="banner bad" role="alert">
          <span>
            {problem === 'conflict'
              ? 'This life was played in another window. Reload to pick up from there.'
              : 'Your last step was not saved. Your phone may be out of space.'}
          </span>
          <button class="btn small" onClick={problem === 'conflict' ? () => location.reload() : retry}>
            {problem === 'conflict' ? 'Reload' : 'Try again'}
          </button>
        </div>
      )}
      <main class="scroll" ref={feed}>
        {tab === 'stats' ? (
          <StatsPanel state={state} />
        ) : (
          <div class="feed">
            <Feed state={state} onCard={setOpen} />
            {state.pending && (
              <ChoiceCard state={state} event={state.pending.event} onChoose={(choice) => play({ type: 'choose', event: state.pending!.event, choice })} />
            )}
            {over && <EndCard state={state} />}
          </div>
        )}
      </main>
      <div class="dock">
        {tab === 'life' && !over && !state.pending && (
          <button class="btn main advance" onClick={() => play({ type: 'advance', unit: 'year', count: 1 })}>
            Live another year
            <small>to age {age + 1}</small>
          </button>
        )}
        {tab === 'life' && over && <a class="btn main" href={href.new}>Start a new life</a>}
        <nav class="tabs" aria-label="Sections">
          <button aria-current={tab === 'life' ? 'page' : undefined} onClick={() => go(href.life(id), true)}>Life</button>
          <button aria-current={tab === 'stats' ? 'page' : undefined} onClick={() => go(href.life(id, 'stats'), true)}>Stats</button>
        </nav>
      </div>
      {open && <Reasons state={state} card={open} onClose={() => setOpen(null)} />}
      {menu && (
        <Sheet title="Menu" onClose={() => setMenu(false)}>
          <button class="btn quiet wide" onClick={() => void exportLife(save)}>Save a copy of this life</button>
          <p class="hint">Makes a file you can keep, or open on another phone with "Open a saved copy".</p>
          <ThemePicker />
          <a class="btn quiet wide" href={href.home}>All lives</a>
        </Sheet>
      )}
    </div>
  );
}
