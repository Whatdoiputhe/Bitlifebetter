import type { Sex } from '../../state/model';
import type { Birthplace } from '../types';

export const birthplaces: Birthplace[] = [
  { id: 'new-york', name: 'New York City', state: 'New York', kind: 'city' },
  { id: 'los-angeles', name: 'Los Angeles', state: 'California', kind: 'city' },
  { id: 'chicago', name: 'Chicago', state: 'Illinois', kind: 'city' },
  { id: 'houston', name: 'Houston', state: 'Texas', kind: 'city' },
  { id: 'philadelphia', name: 'Philadelphia', state: 'Pennsylvania', kind: 'city' },
  { id: 'detroit', name: 'Detroit', state: 'Michigan', kind: 'city' },
  { id: 'miami', name: 'Miami', state: 'Florida', kind: 'city' },
  { id: 'atlanta', name: 'Atlanta', state: 'Georgia', kind: 'city' },
  { id: 'boston', name: 'Boston', state: 'Massachusetts', kind: 'city' },
  { id: 'new-orleans', name: 'New Orleans', state: 'Louisiana', kind: 'city' },
  { id: 'seattle', name: 'Seattle', state: 'Washington', kind: 'city' },
  { id: 'denver', name: 'Denver', state: 'Colorado', kind: 'city' },
  { id: 'naperville', name: 'Naperville', state: 'Illinois', kind: 'town' },
  { id: 'youngstown', name: 'Youngstown', state: 'Ohio', kind: 'town' },
  { id: 'dubuque', name: 'Dubuque', state: 'Iowa', kind: 'town' },
  { id: 'bakersfield', name: 'Bakersfield', state: 'California', kind: 'town' },
  { id: 'harlan', name: 'Harlan County', state: 'Kentucky', kind: 'rural' },
  { id: 'greenwood', name: 'Greenwood', state: 'Mississippi', kind: 'rural' },
  { id: 'garden-city', name: 'Garden City', state: 'Kansas', kind: 'rural' },
  { id: 'miles-city', name: 'Miles City', state: 'Montana', kind: 'rural' },
];

export const firstNames: Record<Sex, string[]> = {
  female: ['Jennifer', 'Amanda', 'Jessica', 'Melissa', 'Sarah', 'Heather', 'Nicole', 'Amy', 'Elizabeth', 'Michelle', 'Kimberly', 'Angela', 'Stephanie', 'Tiffany', 'Christina', 'Lisa', 'Rebecca', 'Crystal', 'Kelly', 'Erin', 'Laura', 'Rachel', 'Maria', 'Tamika', 'Monica', 'Denise', 'Yolanda', 'Teresa', 'Dana', 'Grace'],
  male: ['Michael', 'Christopher', 'Jason', 'David', 'James', 'Matthew', 'Joshua', 'John', 'Robert', 'Joseph', 'Daniel', 'Brian', 'Justin', 'Ryan', 'Eric', 'Anthony', 'Kevin', 'Marcus', 'Steven', 'Timothy', 'Carlos', 'Andre', 'Luis', 'Scott', 'Jeffrey', 'Paul', 'Mark', 'Darnell', 'Victor', 'Peter'],
};

export const parentNames: Record<Sex, string[]> = {
  female: ['Mary', 'Linda', 'Barbara', 'Patricia', 'Carol', 'Sandra', 'Nancy', 'Sharon', 'Judith', 'Susan', 'Betty', 'Karen', 'Donna', 'Shirley', 'Diane', 'Gloria', 'Rosa', 'Brenda', 'Janet', 'Joyce'],
  male: ['James', 'Robert', 'John', 'William', 'Richard', 'Charles', 'David', 'Thomas', 'Ronald', 'Gary', 'Larry', 'Donald', 'Kenneth', 'George', 'Frank', 'Raymond', 'Jerry', 'Dennis', 'Jose', 'Walter'],
};

export const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Martin', 'Jackson', 'Thompson', 'White', 'Lopez', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Nguyen', 'Hill', 'Green', 'Adams', 'Baker', 'Rivera', 'Campbell', 'Kowalski', 'Murphy', 'Cohen', 'Russo', 'Schmidt'];

export const birthdayLines: Record<number, string> = {
  1: 'You can stand if you hold on to something. Walking is close.',
  2: 'You have a few dozen words, and "no" is the one you use most.',
  3: 'You run everywhere. You talk in whole sentences to anyone who will listen.',
  4: 'You ask why about everything. From here on, you will remember pieces of your life.',
  5: 'You can write your own name, with one letter backwards.',
  6: 'Your first tooth is loose.',
  7: 'You can read a whole book by yourself.',
  8: 'You can ride a bike without anyone holding the seat.',
  9: 'You have opinions about your own haircut now.',
  10: 'Two digits. You feel older than you did yesterday.',
  11: 'You start noticing what other people your age have, and what you have.',
  12: 'Your sleeves are too short again.',
  13: 'A teenager. Your moods surprise even you.',
  14: 'Your voice, your skin and your shoes all changed this year.',
  15: 'Everyone keeps asking what you want to be.',
  16: 'Old enough to drive, in most states.',
  17: 'People have started talking to you like an adult, some of the time.',
  18: 'You are an adult in the eyes of the law. You can vote and sign your own name to things.',
  21: 'Old enough for everything the law keeps an age on.',
  30: 'Thirty. Your twenties went faster than you were told they would.',
  40: 'Forty. You hold the menu a little farther away than you used to.',
  50: 'Fifty. You know which knee tells you when it will rain.',
  60: 'Sixty. The people you grew up with have gray hair, and so do you.',
  65: 'Sixty-five. You qualify for Medicare.',
  70: 'Seventy. You read the obituaries now, and sometimes know the name.',
  80: 'Eighty. You take the stairs one at a time, with a hand on the rail.',
  90: 'Ninety. Most of the people who knew you young are gone.',
  100: 'One hundred. The local paper sends someone to take your picture.',
};
