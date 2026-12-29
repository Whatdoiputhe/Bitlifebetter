import { ageAt, formatDate } from '../engine/clock';
import { getEra } from '../eras';
import { placeName } from '../people/creation';
import { STAT_NAMES, type GameState } from '../state/model';
import { HOUSEHOLD, levelWord, MONEY, STAT_LABEL } from './words';

export function StatsPanel({ state }: { state: GameState }) {
  const me = state.people[state.player]!;
  const family = Object.values(state.people).filter((p) => p.id !== me.id);
  return (
    <div class="page">
      <section>
        <h2>You</h2>
        {STAT_NAMES.map((stat) => (
          <div key={stat} class="stat">
            <p>
              <strong>{STAT_LABEL[stat]}</strong>
              <span>{levelWord(stat, me.stats[stat])}</span>
              <b>{Math.round(me.stats[stat])}</b>
            </p>
            <span class="bar" aria-hidden="true">
              <span class={me.stats[stat] < 30 ? 'low' : ''} style={{ width: `${me.stats[stat]}%` }} />
            </span>
          </div>
        ))}
        <p class="hint">Each runs from 1 to 100. Smarts and looks compare you with other people your age. Hard times and good ones fade; some choices do not.</p>
      </section>
      <section>
        <h2>Family</h2>
        <ul class="facts">
          {family.map((p) => (
            <li key={p.id}>
              <span>{p.role === 'mother' ? 'Mother' : 'Father'}</span>
              {p.first} {p.last}, {p.diedAt === null ? `age ${ageAt(p.bornAt, state.now)}` : `died in ${formatDate(p.diedAt).slice(-4)} at ${ageAt(p.bornAt, p.diedAt)}`}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>On paper</h2>
        <ul class="facts">
          <li><span>Born</span>{formatDate(me.bornAt)}</li>
          <li><span>Birthplace</span>{placeName(getEra(state.setup.era), state.setup.birthplace)}</li>
          <li><span>Family money</span>{MONEY.find((m) => m.id === state.setup.money)!.label}</li>
          <li><span>Raised by</span>{HOUSEHOLD.find((h) => h.id === state.setup.household)!.label}</li>
        </ul>
      </section>
    </div>
  );
}
