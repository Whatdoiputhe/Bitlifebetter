import { useMemo } from 'preact/hooks';
import { formatDate } from '../engine/clock';
import { summarize } from '../people/summary';
import type { GameState } from '../state/model';

export function EndCard({ state }: { state: GameState }) {
  const life = useMemo(() => summarize(state), [state]);
  const { sex } = state.people[state.player]!;
  const percent = Math.round(life.outlived * 100);
  return (
    <article class="card end">
      <h2>{life.name}</h2>
      <p class="dates">
        {formatDate(life.bornAt)} to {formatDate(life.diedAt)}
      </p>
      <p>
        Born in {life.place}. Died of {life.cause}, aged {life.age}.
      </p>
      <p>{life.closing}</p>
      {life.moments.length > 0 && (
        <>
          <h3>What stayed with you</h3>
          <ul class="moments">
            {life.moments.map((m, i) => (
              <li key={i}>
                <span>Age {m.age}</span>
                {m.text}
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>For the record</h3>
      <p>
        You outlived {percent < 1 ? 'fewer than 1%' : `${Math.min(99, percent)}%`} of {sex === 'male' ? 'boys' : 'girls'} born the same year
        {life.decisions > 0 && `, and made ${life.decisions} ${life.decisions === 1 ? 'choice' : 'choices'} along the way`}.
        {life.survivedBy.length > 0 && ` You are survived by ${life.survivedBy.join(' and ')}.`}
      </p>
    </article>
  );
}
