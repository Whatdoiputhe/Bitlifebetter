import type { LifeEventDef } from '../../types';

export const laterLife: LifeEventDef[] = [
  {
    id: 'chest-pain', ages: [50, 80], importance: 7, stats: { health: { max: 72 } }, weight: 1.5, title: 'A weight on your chest',
    text: 'You are carrying groceries when it starts: a pressure, as if someone is sitting on you. Your left arm feels strange.',
    choices: [
      { id: 'ambulance', label: 'Call an ambulance', outcomes: [{ text: 'It is a heart attack, a small one. The doctor says that an hour later it would not have been.', because: 'You called right away.', now: { health: -18, mood: -9 }, lasting: { health: -2 } }] },
      { id: 'lie-down', label: 'Lie down until it passes', outcomes: [{ text: 'It passes after a long hour. Weeks later a doctor shows you the scar on the tracing of your heart.', because: 'Part of your heart went without blood while you waited.', now: { health: -24, mood: -8 }, lasting: { health: -9 } }] },
    ],
  },
  {
    id: 'hearing', ages: [58, 85], title: 'What did you say?',
    text: 'You have been nodding at things you did not hear. Someone finally says so.',
    choices: [
      { id: 'aid', label: 'Get a hearing aid', outcomes: [{ text: 'It whistles, and you hate it. Then you hear birds, and have to sit down.', because: 'You could follow conversations again.', now: { mood: 6 }, lasting: { mood: 2 } }] },
      { id: 'deny', label: 'Tell them to stop mumbling', outcomes: [{ text: 'You start staying home from noisy places. Then from most places.', because: 'You lost track of conversations, and then of people.', now: { mood: -5 }, lasting: { mood: -2, smarts: -1 } }] },
    ],
  },
  {
    id: 'cataracts', ages: [65, 88], title: 'Halos around the lights',
    text: 'Headlights have rings around them now, and colors look like old photographs. The doctor can operate.',
    choices: [
      { id: 'operate', label: 'Have the operation', outcomes: [{ text: 'They take off the bandage. You had forgotten that blue was like that.', because: 'The operation worked, as it usually does.', now: { mood: 9, health: -2 }, lasting: { health: 2 } }] },
      { id: 'wait', label: 'Not yet', outcomes: [{ text: 'You stop driving at night, and then in the rain. You miss a step in the dark and bruise your hip.', because: 'You could not see it.', now: { health: -7, mood: -5 }, lasting: { health: -1 } }] },
    ],
  },
  {
    id: 'write-down', ages: [62, 95], importance: 6, title: 'A blank notebook',
    text: 'Someone gives you a notebook. "Write it down," they say. "The whole thing."',
    choices: [
      { id: 'truth', label: 'Write the truth', outcomes: [{ text: 'It takes a year. Some pages you have to get up and walk away from. You feel lighter at the end.', because: 'You looked at all of it.', now: { mood: 5 }, lasting: { mood: 3 } }] },
      { id: 'kind', label: 'Write the kind version', outcomes: [{ text: 'It is a good book, and most of it happened.', now: { mood: 5 } }] },
      { id: 'lists', label: 'Use it for grocery lists', outcomes: [{ text: 'Milk, eggs, bulbs. In its way it is accurate.', now: { mood: 2 } }] },
    ],
  },
  {
    id: 'fall', ages: [70, 95], repeat: 8, weight: 1.4, importance: 5, title: 'A fall in the kitchen',
    text: 'The floor was wet. You are lying on it, and the phone is on the wall.',
    outcomes: [
      { when: { health: { min: 58 } }, text: 'You get up slowly, holding the counter. You are sore for a week and buy a rubber mat.', because: 'You were still strong enough to get up.', now: { health: -6, mood: -4 } },
      { text: 'It is four hours before anyone comes. Your hip is broken. You learn to walk again, with a cane.', because: 'You were frail, and living with a wet floor and a high phone.', now: { health: -20, mood: -12 }, lasting: { health: -5 } },
    ],
  },
  {
    id: 'walk-daily', ages: [58, 88], title: 'Around the block',
    text: 'A neighbor about your age walks every morning at seven. They ask if you want to come.',
    choices: [
      { id: 'yes', label: 'Go every morning', outcomes: [{ text: 'You solve most of the world\'s problems by the second mile. If one of you is late, the other knocks.', because: 'You walked every day, and not alone.', now: { mood: 7, health: 4 }, lasting: { health: 4, mood: 1 } }] },
      { id: 'sometimes', label: 'Go when it is nice out', outcomes: [{ text: 'It is nice out about once a week.', now: { mood: 3 }, lasting: { health: 1 } }] },
      { id: 'no', label: 'Watch from the window', outcomes: [{ text: 'They wave every morning.', now: { mood: -2 } }] },
    ],
  },
  {
    id: 'funerals', ages: [65, 100], repeat: 6, weight: 1.3, title: 'The good suit',
    text: 'Another funeral. You are getting used to which door to use.',
    choices: [
      { id: 'speak', label: 'Say a few words', outcomes: [{ text: 'You tell the story about the boat. People laugh, and then they cry, and then they thank you.', now: { mood: -3 }, lasting: { mood: 1 } }] },
      { id: 'back-row', label: 'Sit in the back', outcomes: [{ text: 'You count the people you still know in the room. You stop counting.', now: { mood: -9 } }] },
      { id: 'miss', label: 'Stay home', outcomes: [{ text: 'You send flowers, and polish shoes you do not need.', now: { mood: -7 } }] },
    ],
  },
  {
    id: 'teach-kid', ages: [60, 90], title: 'The kid next door',
    text: 'A child from next door has a flat bicycle tire and no idea what to do about it.',
    choices: [
      { id: 'teach', label: 'Show them how to fix it', outcomes: [{ text: 'They come back the next day with a different broken thing. Then with a friend.', because: 'You had time, and you gave it.', now: { mood: 9 }, lasting: { mood: 2 } }] },
      { id: 'fix', label: 'Fix it for them', outcomes: [{ text: 'It takes four minutes. They ride off in circles.', now: { mood: 4 } }] },
      { id: 'busy', label: 'Say you are busy', outcomes: [{ text: 'You are not, and they can tell.', now: { mood: -4 } }] },
    ],
  },
  {
    id: 'forgetting', ages: [72, 100], stats: { smarts: { max: 62 } }, title: 'The word for it',
    text: 'You are holding the thing you use to open cans, and you cannot find its name.',
    choices: [
      { id: 'notes', label: 'Start writing notes to yourself', outcomes: [{ text: 'There are cards on the cupboards now. Life goes on, better labeled.', because: 'You worked around it.', now: { mood: -3 } }] },
      { id: 'doctor', label: 'Tell your doctor', outcomes: [{ text: 'Some of it is age. Some of it was a pill you did not need. You stop the pill.', because: 'You said it out loud to someone who could check.', now: { mood: 2, smarts: 3 }, lasting: { health: 1 } }] },
      { id: 'hide', label: 'Hide it', outcomes: [{ text: 'You get very good at saying "that thing, you know." It is tiring.', because: 'You kept it to yourself.', now: { mood: -8 }, lasting: { smarts: -2 } }] },
    ],
  },
  {
    id: 'old-letters', ages: [68, 100], title: 'A shoebox of letters',
    text: 'You find it at the back of the closet, tied with string.',
    outcomes: [{ text: 'You read until the light goes. You were loved by more people than you had been counting.', now: { mood: 8 } }],
  },
  {
    id: 'window-bird', ages: [78, 110], repeat: 5, title: 'The feeder',
    text: 'The same cardinal comes to the window every morning at eight.',
    outcomes: [{ text: 'You have started waiting for it. You suspect that it has started waiting for you.', now: { mood: 5 } }],
  },
  {
    id: 'advice', ages: [75, 105], importance: 6, title: 'Asked for advice',
    text: 'Someone very young asks you what matters. They have a pencil ready.',
    choices: [
      { id: 'people', label: '"Call people back"', outcomes: [{ text: 'They write it down. You think of three people you should call, and call them.', now: { mood: 7 } }] },
      { id: 'body', label: '"Look after your knees"', outcomes: [{ text: 'They laugh. You are completely serious.', now: { mood: 5 } }] },
      { id: 'unknown', label: '"I never found out"', outcomes: [{ text: 'They nod slowly and write that down too. It seems to be a relief to them.', now: { mood: 4 } }] },
    ],
  },
];
