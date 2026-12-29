import { STAT_NAMES, type Household, type Money, type StatName, type Stats } from '../state/model';

export const STAT_LABEL: Record<StatName, string> = { health: 'Health', mood: 'Happiness', smarts: 'Smarts', looks: 'Looks' };

const LEVELS: Record<StatName, [string, string, string, string, string]> = {
  health: ['Failing', 'Poor', 'Fair', 'Good', 'Excellent'],
  mood: ['Miserable', 'Low', 'Getting by', 'Content', 'Joyful'],
  smarts: ['Struggles to keep up', 'Below average', 'Average', 'Sharp', 'Brilliant'],
  looks: ['Overlooked', 'Plain', 'Average', 'Good-looking', 'Striking'],
};

export function levelWord(stat: StatName, value: number): string {
  return LEVELS[stat][Math.min(4, Math.floor(value / 20))]!;
}

export function changeList(changes: Partial<Stats>): { stat: StatName; label: string; amount: number }[] {
  return STAT_NAMES.map((stat) => ({ stat, label: STAT_LABEL[stat], amount: Math.round(changes[stat] ?? 0) })).filter((c) => c.amount !== 0);
}

export const signed = (n: number) => (n > 0 ? `+${n}` : `\u2212${-n}`);

export const MONEY: { id: Money; label: string; note: string }[] = [
  { id: 'struggling', label: 'Struggling', note: 'Bills go unpaid some months.' },
  { id: 'working', label: 'Working class', note: 'Tight, but steady.' },
  { id: 'middle', label: 'Middle class', note: 'A little left over.' },
  { id: 'wealthy', label: 'Wealthy', note: 'Never a worry.' },
];

export const HOUSEHOLD: { id: Household; label: string }[] = [
  { id: 'both', label: 'Both parents' },
  { id: 'mother', label: 'Mother only' },
  { id: 'father', label: 'Father only' },
];
