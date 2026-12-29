import { useState } from 'preact/hooks';
import { Options } from './Options';
import { applyTheme, savedTheme, type Theme } from './theme';

const THEMES: { id: Theme; label: string }[] = [
  { id: 'auto', label: 'Same as phone' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export function ThemePicker() {
  const [theme, setTheme] = useState(savedTheme);
  return (
    <Options
      legend="Colors"
      name="theme"
      columns={3}
      value={theme}
      options={THEMES}
      onPick={(id) => {
        setTheme(id);
        applyTheme(id);
      }}
    />
  );
}
