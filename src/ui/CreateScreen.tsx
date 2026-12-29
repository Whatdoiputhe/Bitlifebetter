import { useState } from 'preact/hooks';
import { createGame } from '../engine/game';
import { rollPick } from '../engine/rng';
import { DEFAULT_ERA, getEra } from '../eras';
import { cleanName, NAME_MAX, randomFirstName, randomLastName } from '../people/creation';
import type { Setup, Sex } from '../state/model';
import { SAVE_FORMAT, SAVE_VERSION } from '../state/save';
import { putLife } from '../state/storage';
import { Options } from './Options';
import { go, href } from './router';
import { HOUSEHOLD, MONEY } from './words';

const PLACE_GROUPS = [
  { kind: 'city', label: 'Big cities' },
  { kind: 'town', label: 'Towns and suburbs' },
  { kind: 'rural', label: 'Small towns and country' },
] as const;

function freshSetup(): Setup {
  const seed = crypto.randomUUID();
  const sex = rollPick<Sex>(seed, ['female', 'male'], 'suggestSex');
  return {
    seed,
    era: DEFAULT_ERA,
    sex,
    first: randomFirstName({ era: DEFAULT_ERA, sex }, seed),
    last: randomLastName(DEFAULT_ERA, seed),
    birthplace: rollPick(seed, getEra(DEFAULT_ERA).birthplaces, 'suggestPlace').id,
    money: 'working',
    household: 'both',
    startAge: 0,
  };
}

export function CreateScreen() {
  const [setup, setSetup] = useState(freshSetup);
  const [ownFirst, setOwnFirst] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const change = (part: Partial<Setup>) => setSetup((s) => ({ ...s, ...part }));
  const era = getEra(setup.era);
  const named = cleanName(setup.first) !== '' && cleanName(setup.last) !== '';

  const suggest = () => {
    const pick = crypto.randomUUID();
    setOwnFirst(false);
    change({ first: randomFirstName(setup, pick), last: randomLastName(setup.era, pick) });
  };

  const begin = async () => {
    if (!named || busy) return;
    setBusy(true);
    setError(null);
    try {
      const id = crypto.randomUUID();
      const state = createGame(setup);
      await putLife({ format: SAVE_FORMAT, version: SAVE_VERSION, id, revision: 1, savedAt: Date.now(), state }, 0);
      // Asks the phone not to clear saves when it runs low on space.
      void navigator.storage?.persist?.().catch(() => false);
      go(href.life(id), true);
    } catch {
      setBusy(false);
      setError('The new life could not be saved. Check that your phone has free space and private browsing is off.');
    }
  };

  return (
    <form
      class="screen"
      onSubmit={(e) => {
        e.preventDefault();
        void begin();
      }}
    >
      <main class="scroll page">
        <a class="back" href={href.home}>Back</a>
        <h1>A new life</h1>
        <Options
          legend="Where to begin"
          name="start"
          columns={2}
          value={setup.startAge === 0 ? 'birth' : 'adult'}
          options={[
            { id: 'birth', label: 'Birth', note: 'Born in 1980.' },
            { id: 'adult', label: 'Age 18', note: '18 in 1980, with a past.' },
          ]}
          onPick={(id) => change({ startAge: id === 'birth' ? 0 : 18 })}
        />
        <Options
          legend="Sex"
          name="sex"
          columns={2}
          value={setup.sex}
          options={[{ id: 'female', label: 'Female' }, { id: 'male', label: 'Male' }]}
          onPick={(sex) => change({ sex, ...(ownFirst ? {} : { first: randomFirstName({ era: setup.era, sex }, setup.seed) }) })}
        />
        <div class="names">
          <label>
            First name
            <input
              value={setup.first}
              maxLength={NAME_MAX}
              autocomplete="off"
              autocapitalize="words"
              enterkeyhint="done"
              onInput={(e) => {
                setOwnFirst(true);
                change({ first: e.currentTarget.value });
              }}
            />
          </label>
          <label>
            Last name
            <input value={setup.last} maxLength={NAME_MAX} autocomplete="off" autocapitalize="words" enterkeyhint="done" onInput={(e) => change({ last: e.currentTarget.value })} />
          </label>
        </div>
        <button type="button" class="btn quiet wide" onClick={suggest}>
          Suggest another name
        </button>
        <label class="field">
          Birthplace
          <select value={setup.birthplace} onChange={(e) => change({ birthplace: e.currentTarget.value })}>
            {PLACE_GROUPS.map((g) => (
              <optgroup key={g.kind} label={g.label}>
                {era.birthplaces.filter((p) => p.kind === g.kind).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}, {p.state}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <Options legend="Family money" name="money" columns={2} value={setup.money} options={MONEY} onPick={(money) => change({ money })} />
        <Options legend="Raised by" name="household" columns={3} value={setup.household} options={HOUSEHOLD} onPick={(household) => change({ household })} />
      </main>
      <div class="dock">
        {error && <p class="alert" role="alert">{error}</p>}
        {!named && <p class="hint">Enter a first and last name to begin.</p>}
        <button type="submit" class="btn main" disabled={!named || busy}>
          Begin this life
        </button>
      </div>
    </form>
  );
}
