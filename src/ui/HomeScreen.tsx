import { useEffect, useRef, useState } from 'preact/hooks';
import type { SaveInfo } from '../state/save';
import { deleteLife, listLives, type LifeList } from '../state/storage';
import { importLife } from './files';
import { go, href } from './router';
import { Sheet } from './Sheet';
import { ThemePicker } from './ThemePicker';

const describe = (life: SaveInfo) => (life.over ? `Died in ${life.year}, aged ${life.age}` : `Age ${life.age}, ${life.year}`);

function InstallTip() {
  const nav = navigator as Navigator & { standalone?: boolean };
  if (matchMedia('(display-mode: standalone)').matches || nav.standalone) return null;
  const apple = /iPhone|iPad|iPod/.test(nav.userAgent);
  return (
    <section class="note">
      <h2>Put it on your home screen first</h2>
      <p>
        {apple
          ? 'In Safari, tap the Share button (a square with an arrow), then "Add to Home Screen". Play from that icon. Lives you start here in Safari stay in Safari, and iPhones can clear them if you stay away for a week.'
          : 'In Chrome, tap the three dots at the top, then "Add to Home screen" or "Install app". It then opens full screen and works without a connection.'}
      </p>
    </section>
  );
}

export function HomeScreen() {
  const [list, setList] = useState<LifeList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<SaveInfo | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  const load = () => listLives().then(setList, () => setError('This browser is not letting the game store anything. Turn off private browsing and try again.'));
  useEffect(() => void load(), []);

  const bringIn = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setError(null);
    try {
      go(href.life(await importLife(file)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'This file could not be opened.');
    }
  };

  const current = list?.lives.find((l) => !l.over);
  const others = list?.lives.filter((l) => l !== current) ?? [];
  return (
    <div class="screen">
      <main class="scroll page">
        <header class="masthead">
          <h1>Life on Record</h1>
          <p>One whole life, starting in 1980s America.</p>
        </header>
        {error && <p class="alert" role="alert">{error}</p>}
        {list && list.unreadable > 0 && (
          <p class="alert">
            {list.unreadable === 1 ? 'One saved life' : `${list.unreadable} saved lives`} could not be opened by this version. Nothing was deleted.
          </p>
        )}
        {list?.lives.length === 0 && <InstallTip />}
        {others.length > 0 && (
          <section>
            <h2>{current ? 'Other lives' : 'Lives'}</h2>
            <ul class="lives">
              {others.map((life) => (
                <li key={life.id}>
                  <a href={href.life(life.id)}>
                    <strong>{life.name}</strong>
                    <span>{describe(life)}</span>
                  </a>
                  <button class="btn quiet" aria-label={`Delete ${life.name}`} onClick={() => setRemoving(life)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h2>Saved copies</h2>
          <button class="btn quiet wide" onClick={() => picker.current?.click()}>
            Open a saved copy
          </button>
          <input ref={picker} type="file" accept=".json,application/json" hidden onChange={(e) => void bringIn(e.currentTarget)} />
          <p class="hint">Every life is saved on this phone after each tap. To keep a copy somewhere else, open the life and use its menu.</p>
        </section>
        <ThemePicker />
        {list && list.lives.length > 0 && <InstallTip />}
        <p class="hint">Version {__BUILD__}</p>
      </main>
      <nav class="dock" aria-label="Play">
        {current && (
          <div class="continue">
            <a class="btn main" href={href.life(current.id)}>
              Continue as {current.name}
              <small>{describe(current)}</small>
            </a>
            <button class="btn quiet" aria-label={`Delete ${current.name}`} onClick={() => setRemoving(current)}>
              Delete
            </button>
          </div>
        )}
        <a class={current ? 'btn quiet wide' : 'btn main'} href={href.new}>
          Start a new life
        </a>
      </nav>
      {removing && (
        <Sheet title={`Delete ${removing.name}?`} onClose={() => setRemoving(null)}>
          <p>This life will be gone from this phone. It cannot be brought back unless you saved a copy.</p>
          <button
            class="btn danger wide"
            onClick={() =>
              void deleteLife(removing.id).then(
                () => {
                  setRemoving(null);
                  void load();
                },
                () => {
                  setRemoving(null);
                  setError('That life could not be deleted. Try again.');
                },
              )
            }
          >
            Delete this life
          </button>
        </Sheet>
      )}
    </div>
  );
}
