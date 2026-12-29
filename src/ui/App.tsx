import { useEffect, useState } from 'preact/hooks';
import { CreateScreen } from './CreateScreen';
import { HomeScreen } from './HomeScreen';
import { LifeScreen } from './LifeScreen';
import { useRoute } from './router';
import { updateReady } from './update';

export function App() {
  const route = useRoute();
  const [update, setUpdate] = useState<{ apply: () => void } | null>(null);
  useEffect(() => updateReady.listen((apply) => setUpdate({ apply })), []);
  return (
    <>
      {update && route.screen !== 'new' && (
        <div class="banner" role="status">
          <span>A new version is ready.</span>
          <button class="btn small" onClick={update.apply}>
            Update
          </button>
        </div>
      )}
      {route.screen === 'home' && <HomeScreen />}
      {route.screen === 'new' && <CreateScreen />}
      {route.screen === 'life' && <LifeScreen key={route.id} id={route.id} tab={route.tab} />}
    </>
  );
}
