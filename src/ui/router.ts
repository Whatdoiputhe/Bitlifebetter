import { useEffect, useState } from 'preact/hooks';

export type Route = { screen: 'home' } | { screen: 'new' } | { screen: 'life'; id: string; tab: 'life' | 'stats' };

function parse(hash: string): Route {
  const [screen, id, tab] = hash.replace(/^#\/?/, '').split('/');
  if (screen === 'new') return { screen: 'new' };
  if (screen === 'life' && id) return { screen: 'life', id: decodeURIComponent(id), tab: tab === 'stats' ? 'stats' : 'life' };
  return { screen: 'home' };
}

export const href = {
  home: '#/',
  new: '#/new',
  life: (id: string, tab?: 'stats') => `#/life/${encodeURIComponent(id)}${tab ? `/${tab}` : ''}`,
};

/** Moves to a screen. `replace` keeps the phone's back button from returning to this one. */
export function go(to: string, replace = false): void {
  if (replace) {
    history.replaceState(null, '', to);
    dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = to.slice(1);
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const update = () => setRoute(parse(location.hash));
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  return route;
}
