import { memo } from 'preact/compat';
import { formatMonth } from '../engine/clock';
import type { Card } from '../state/model';
import { changeList, signed } from './words';

function Changes({ card }: { card: Card }) {
  const list = changeList(card.changes);
  if (list.length === 0) return null;
  return (
    <p class="changes">
      {card.kind === 'birthday' && <span>Past year:</span>}
      {list.map((c) => (
        <span key={c.stat} class={c.amount > 0 ? 'up' : 'down'}>
          {c.label} {signed(c.amount)}
        </span>
      ))}
    </p>
  );
}

export const FeedCard = memo(function FeedCard({ card, onOpen }: { card: Card; onOpen: (card: Card) => void }) {
  const inside = (
    <>
      <span class="when">{formatMonth(card.at)}</span>
      <h3>{card.title}</h3>
      {card.chose && <p class="chose">{card.chose}</p>}
      {card.body && <p>{card.body}</p>}
      <Changes card={card} />
    </>
  );
  if (card.fact === null) {
    // The year's heading already says the age and the date.
    return (
      <article class="card slim" data-card={card.id}>
        {card.body && <p>{card.body}</p>}
        <Changes card={card} />
      </article>
    );
  }
  return (
    <article class={`card ${card.tone}`} data-card={card.id}>
      {inside}
      <button class="why" onClick={() => onOpen(card)} aria-label={`What led to this: ${card.title}`}>
        What led to this?
      </button>
    </article>
  );
});
