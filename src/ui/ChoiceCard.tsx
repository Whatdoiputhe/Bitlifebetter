import { formatMonth } from '../engine/clock';
import { fillText, findEvent } from '../people/lifeEvents';
import type { GameState } from '../state/model';

export function ChoiceCard({ state, event: id, onChoose }: { state: GameState; event: string; onChoose: (choice: string) => void }) {
  const event = findEvent(state, id);
  return (
    <article class="card choice" data-card={state.feed.length + 1}>
      <span class="when">{formatMonth(state.now)}</span>
      <h3>{event.title}</h3>
      <p>{fillText(state, event.text)}</p>
      <div class="choices">
        {event.choices!.map((c) => (
          <button key={c.id} class="btn pick" onClick={() => onChoose(c.id)}>
            {fillText(state, c.label)}
          </button>
        ))}
      </div>
    </article>
  );
}
