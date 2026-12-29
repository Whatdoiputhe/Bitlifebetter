export type Theme = 'auto' | 'light' | 'dark';
const KEY = 'theme';

export function savedTheme(): Theme {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : 'auto';
  } catch {
    return 'auto';
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f1613' : '#e9f1ea');
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Private browsing: the theme lasts until the page closes.
  }
}
