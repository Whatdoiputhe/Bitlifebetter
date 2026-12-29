import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-sans-condensed/latin-600.css';
import './styles.css';
import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { applyTheme, savedTheme } from './theme';
import { updateReady } from './update';

applyTheme(savedTheme());
const update = registerSW({ onNeedRefresh: () => updateReady.announce(() => void update(true)) });
render(<App />, document.getElementById('app')!);
