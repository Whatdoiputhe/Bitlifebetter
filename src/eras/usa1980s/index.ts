import type { EraPack } from '../types';
import { adulthood } from './events/adulthood';
import { childhood } from './events/childhood';
import { laterLife } from './events/laterLife';
import { deathCauses, deathRates, infantDeathRate } from './mortality';
import { birthdayLines, birthplaces, firstNames, lastNames, parentNames } from './world';

export const usa1980s: EraPack = {
  id: 'usa1980s',
  name: '1980s America',
  startYear: 1980,
  birthplaces,
  firstNames,
  parentNames,
  lastNames,
  events: [...childhood, ...adulthood, ...laterLife],
  birthdayLines,
  deathCauses,
  infantDeathRate,
  deathRates,
};
