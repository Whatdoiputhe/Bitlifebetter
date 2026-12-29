import type { Sex } from '../../state/model';
import type { DeathCause, RatePoint } from '../types';

/**
 * US deaths per 100,000 people by sex and age group, 1980 and 1990 (NCHS vital statistics).
 * tests/mortality.test.ts checks them against published 1980 life expectancy.
 */
const AGES = [3, 10, 20, 30, 40, 50, 60, 70, 80, 90];
const RATES: Record<Sex, { infant: [number, number]; 1980: number[]; 1990: number[] }> = {
  male: {
    infant: [1428.5, 1082.8],
    1980: [72.6, 36.7, 172.3, 196.1, 299.2, 767.3, 1815.1, 4105.2, 8816.7, 18801.1],
    1990: [52.4, 28.5, 147.4, 204.3, 310.4, 610.3, 1553.4, 3491.5, 7888.6, 18056.6],
  },
  female: {
    infant: [1141.7, 855.7],
    1980: [54.7, 24.2, 57.5, 75.9, 159.3, 412.9, 934.3, 2144.7, 5440.1, 14746.9],
    1990: [41.0, 19.3, 49.0, 74.2, 137.9, 342.7, 878.8, 1991.2, 4883.1, 14274.3],
  },
};

/** 0 in 1980 and before, 0.9 from 1989 on: life after the decade keeps late-1980s conditions. */
function progress(year: number): number {
  return (Math.min(1989, Math.max(1980, year)) - 1980) / 10;
}

const mix = (a: number, b: number, t: number) => (a + (b - a) * t) / 100_000;

export function infantDeathRate(sex: Sex, year: number): number {
  const [a, b] = RATES[sex].infant;
  return mix(a, b, progress(year));
}

export function deathRates(sex: Sex, year: number): RatePoint[] {
  const table = RATES[sex];
  const t = progress(year);
  const points = AGES.map((age, i) => ({ age, rate: mix(table[1980][i]!, table[1990][i]!, t) }));
  // Past 90, risk keeps climbing at the pace of the previous decade.
  const [a, b] = points.slice(-2) as [RatePoint, RatePoint];
  return [...points, { age: 110, rate: b.rate * (b.rate / a.rate) ** 2 }];
}

export const deathCauses: DeathCause[] = [
  { id: 'birth-defect', label: 'a birth defect', ages: [0, 1], weight: 21 },
  { id: 'sids', label: 'sudden infant death syndrome', ages: [0, 1], weight: 12 },
  { id: 'breathing-newborn', label: 'breathing problems after birth', ages: [0, 1], weight: 11 },
  { id: 'premature', label: 'being born too early', ages: [0, 1], weight: 8 },
  { id: 'infection-infant', label: 'an infection', ages: [0, 1], weight: 6 },

  { id: 'car', label: 'injuries from a car crash', ages: [1, 15], weight: 26 },
  { id: 'drowning', label: 'drowning', ages: [1, 15], weight: 9 },
  { id: 'fire', label: 'a house fire', ages: [1, 15], weight: 8 },
  { id: 'cancer-child', label: 'leukemia', ages: [1, 15], weight: 12 },
  { id: 'heart-defect', label: 'a heart defect', ages: [1, 15], weight: 9 },
  { id: 'infection-child', label: 'pneumonia', ages: [1, 15], weight: 4 },

  { id: 'car-young', label: 'injuries from a car crash', ages: [15, 25], weight: 60 },
  { id: 'accident-young', label: 'injuries from an accident', ages: [15, 25], weight: 20 },
  { id: 'cancer-young', label: 'cancer', ages: [15, 25], weight: 10 },
  { id: 'heart-young', label: 'an undiagnosed heart condition', ages: [15, 25], weight: 6 },

  { id: 'car-adult', label: 'injuries from a car crash', ages: [25, 45], weight: 26 },
  { id: 'accident-adult', label: 'injuries from an accident', ages: [25, 45], weight: 18 },
  { id: 'cancer-adult', label: 'cancer', ages: [25, 45], weight: 24 },
  { id: 'heart-adult', label: 'a heart attack', ages: [25, 45], weight: 20 },
  { id: 'liver-adult', label: 'liver disease', ages: [25, 45], weight: 7 },
  { id: 'stroke-adult', label: 'a stroke', ages: [25, 45], weight: 5 },

  { id: 'heart-mid', label: 'a heart attack', ages: [45, 65], weight: 36 },
  { id: 'lung-mid', label: 'lung cancer', ages: [45, 65], weight: 12 },
  { id: 'breast-mid', label: 'breast cancer', ages: [45, 65], sex: 'female', weight: 9 },
  { id: 'cancer-mid', label: 'cancer', ages: [45, 65], weight: 18 },
  { id: 'stroke-mid', label: 'a stroke', ages: [45, 65], weight: 6 },
  { id: 'liver-mid', label: 'liver disease', ages: [45, 65], weight: 5 },
  { id: 'accident-mid', label: 'injuries from an accident', ages: [45, 65], weight: 5 },
  { id: 'lungs-mid', label: 'chronic lung disease', ages: [45, 65], weight: 4 },
  { id: 'diabetes-mid', label: 'complications of diabetes', ages: [45, 65], weight: 3 },

  { id: 'heart-old', label: 'heart disease', ages: [65, 85], weight: 44 },
  { id: 'cancer-old', label: 'cancer', ages: [65, 85], weight: 22 },
  { id: 'stroke-old', label: 'a stroke', ages: [65, 85], weight: 10 },
  { id: 'lungs-old', label: 'chronic lung disease', ages: [65, 85], weight: 5 },
  { id: 'pneumonia-old', label: 'pneumonia', ages: [65, 85], weight: 3 },
  { id: 'diabetes-old', label: 'complications of diabetes', ages: [65, 85], weight: 2 },
  { id: 'fall-old', label: 'complications after a fall', ages: [65, 85], weight: 2 },

  { id: 'heart-late', label: 'heart failure', ages: [85, 200], weight: 48 },
  { id: 'stroke-late', label: 'a stroke', ages: [85, 200], weight: 13 },
  { id: 'cancer-late', label: 'cancer', ages: [85, 200], weight: 11 },
  { id: 'pneumonia-late', label: 'pneumonia', ages: [85, 200], weight: 8 },
  { id: 'fall-late', label: 'complications after a fall', ages: [85, 200], weight: 3 },
];
