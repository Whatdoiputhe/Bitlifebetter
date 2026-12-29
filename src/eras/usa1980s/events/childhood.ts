import type { LifeEventDef } from '../../types';

export const childhood: LifeEventDef[] = [
  // Ages 0-3: things happen to you.
  {
    id: 'ear-infection', ages: [0, 3], title: 'Ear infection',
    text: 'You scream for two nights and pull at your ear. The doctor gives your family a bottle of pink medicine.',
    outcomes: [{ text: 'It clears up in a week.', because: 'Ear infections are among the most common illnesses in small children.', now: { health: -5, mood: -4 } }],
  },
  {
    id: 'first-word', ages: [0, 1], weight: 1.5, title: 'First word', text: 'Someone is holding you when you say it.',
    outcomes: [
      { when: { smarts: { min: 60 } }, text: 'It comes early, and it is clearly "light." You point at the lamp.', now: { mood: 3 } },
      { text: 'It might be "ball." Everyone agrees that it is "ball."', now: { mood: 3 } },
    ],
  },
  {
    id: 'chicken-pox', ages: [2, 3], title: 'Chicken pox', text: 'Red spots, then more red spots. You wear socks on your hands so you cannot scratch.',
    outcomes: [{ text: 'Two weeks later you are fine, with one small scar by your eyebrow.', because: 'There is no vaccine for it yet. Nearly every child catches it.', now: { health: -7, mood: -5 } }],
  },
  {
    id: 'read-to', ages: [1, 3], weight: 1.5, needs: 'parent', title: 'The same book again',
    text: 'Every night {parent} reads you the same book. You turn the pages before the words are finished.',
    outcomes: [{ text: 'You know it by heart before you can read a word of it.', because: 'Being read to early builds words and attention.', now: { mood: 4 }, lasting: { smarts: 2 } }],
  },
  {
    id: 'stairs', ages: [1, 2], title: 'The stairs', text: 'You find the stairs before anyone finds you.',
    outcomes: [{ text: 'You tumble down four of them. There is a bruise, a lot of noise, and a gate across the top by evening.', now: { health: -4, mood: -4 } }],
  },

  // Ages 4-12
  {
    id: 'dark-hallway', ages: [4, 6], needs: 'parent', title: 'The dark hallway',
    text: 'You wake up in the night, sure there is something in the hallway.',
    choices: [
      { id: 'call', label: 'Call for {parent}', outcomes: [{ text: '{Parent} turns on every light and checks the closet with you. You fall asleep with the lamp on.', because: 'Someone came when you called.', now: { mood: 4 }, lasting: { mood: 1 } }] },
      { id: 'look', label: 'Go and look', outcomes: [
        { when: { mood: { min: 60 } }, text: 'It is a coat on a hook. You feel ten feet tall.', because: 'You were steady enough to walk toward it.', now: { mood: 7 } },
        { text: 'You get as far as the door, then run back and lie awake until it gets light.', because: 'You were already on edge.', now: { mood: -5, health: -1 } },
      ] },
      { id: 'hide', label: 'Hide under the covers', outcomes: [{ text: 'Morning takes a very long time. You do not tell anyone.', now: { mood: -3 } }] },
    ],
  },
  {
    id: 'broken-lamp', ages: [5, 9], needs: 'parent', importance: 4, title: 'The broken lamp',
    text: 'You were told not to throw the ball inside. Now the lamp is in three pieces and {parent} is coming up the walk.',
    choices: [
      { id: 'confess', label: 'Tell the truth', outcomes: [{ text: 'You lose the ball for a week. {Parent} is angry for an hour, and then tells you it was right to say so.', because: 'You owned up before you were asked.', now: { mood: -2 }, lasting: { mood: 1 } }] },
      { id: 'lie', label: 'Say you found it like that', outcomes: [
        { when: { smarts: { min: 58 } }, text: 'You put the window open and say it was the wind. {Parent} looks at the window for a long time and says nothing.', because: 'Your story fit what was in the room.', now: { mood: -1 } },
        { text: 'The ball is still rolling. {Parent} takes it, and then takes the television away too, for lying.', because: 'The ball was in plain sight.', now: { mood: -7 } },
      ] },
      { id: 'hide-it', label: 'Hide the pieces', outcomes: [{ text: 'They turn up behind the couch in the spring. By then it has become a funny story, mostly.', now: { mood: -3 } }] },
    ],
  },
  {
    id: 'library-card', ages: [6, 10], title: 'A library card',
    text: 'The librarian slides a form across the desk. The card is free. You can take six books at a time.',
    choices: [
      { id: 'read', label: 'Take six books', outcomes: [{ text: 'You finish them in nine days and go back. The librarian starts setting some aside for you.', because: 'You kept going back.', now: { mood: 4 }, lasting: { smarts: 3 } }] },
      { id: 'one', label: 'Take one about animals', outcomes: [{ text: 'You keep it three weeks too long, and can still list every kind of bear.', now: { mood: 2 }, lasting: { smarts: 1 } }] },
      { id: 'no', label: 'Go back outside', outcomes: [{ text: 'It is a good afternoon to be outside.', now: { mood: 4, health: 1 } }] },
    ],
  },
  {
    id: 'bike-hill', ages: [7, 12], title: 'The big hill',
    text: 'The older kids ride their bikes down the big hill without braking. Nobody wears a helmet. They are looking at you.',
    choices: [
      { id: 'ride', label: 'Ride it without braking', outcomes: [
        { when: { health: { min: 78 } }, text: 'The handlebars shake all the way down, but you hold on. For a week everyone knows your name.', because: 'You were strong and quick enough to keep the bike straight.', now: { mood: 9 } },
        { text: 'You lose it near the bottom. A broken wrist, six weeks in plaster, and signatures all over it.', because: 'You could not hold the bike at that speed.', now: { health: -14, mood: -4 } },
      ] },
      { id: 'brake', label: 'Ride it with the brakes on', outcomes: [{ text: 'Someone makes a chicken noise. You get home with all your skin.', now: { mood: -2 } }] },
      { id: 'home', label: 'Say you have to go home', outcomes: [{ text: 'They shrug and go. You watch from the corner.', now: { mood: -4 } }] },
    ],
  },
  {
    id: 'arguing', ages: [6, 14], needs: 'bothParents', title: 'Voices through the wall',
    text: 'Your parents are arguing in the kitchen again. It is about money, or it started that way.',
    choices: [
      { id: 'listen', label: 'Listen at the door', outcomes: [{ text: 'You hear your own name, and then you wish you had not listened.', because: 'You heard what was not meant for you.', now: { mood: -8 } }] },
      { id: 'radio', label: 'Turn up the radio', outcomes: [{ text: 'You learn all the words to a song you do not even like.', now: { mood: -3 } }] },
      { id: 'walk-in', label: 'Walk in and ask for water', outcomes: [{ text: 'They stop. Someone gets you a glass. The house is very quiet afterwards.', now: { mood: -4 }, lasting: { mood: 1 } }] },
    ],
  },
  {
    id: 'home-video-game', ages: [7, 13], years: [1980], title: 'A video game console',
    text: 'The kid down the street has a video game console. You are invited over every day after school.',
    choices: [
      { id: 'every-day', label: 'Go every day', outcomes: [{ text: 'Your thumbs get very good. You see the sun mostly through the blinds.', because: 'You spent the year indoors.', now: { mood: 7, health: -3 } }] },
      { id: 'sometimes', label: 'Go once a week', outcomes: [{ text: 'It stays special. You never do beat the high score.', now: { mood: 5 } }] },
      { id: 'skip', label: 'Say no thanks', outcomes: [{ text: 'You have other things to do. After a while they stop asking.', now: { mood: -2, health: 2 } }] },
    ],
  },
  {
    id: 'summer-swim', ages: [6, 12], title: 'The deep end',
    text: 'It is ninety-five degrees. The town pool is open, and you cannot swim yet.',
    choices: [
      { id: 'lessons', label: 'Sign up for lessons', outcomes: [{ text: 'You hate the first week. By August you can swim four lengths.', because: 'You stuck with the lessons.', now: { mood: 5, health: 3 }, lasting: { health: 2 } }] },
      { id: 'shallow', label: 'Stay in the shallow end', outcomes: [{ text: 'You are the tallest one there. It is still cool water.', now: { mood: 2 } }] },
      { id: 'jump', label: 'Jump in the deep end', outcomes: [{ text: 'A lifeguard pulls you out coughing. You are not allowed back for a month.', because: 'You could not swim.', now: { mood: -8, health: -4 } }] },
    ],
  },
  {
    id: 'left-out', ages: [8, 13], title: 'The invitation',
    text: 'Everyone at your table got an envelope for the birthday party. You did not.',
    choices: [
      { id: 'ask', label: 'Ask why', outcomes: [{ text: 'They go red and say there was a limit. The next day there is an envelope on your desk. You are not sure you want it now.', now: { mood: -3 } }] },
      { id: 'pretend', label: 'Pretend not to notice', outcomes: [{ text: 'You are good at pretending. You think about it for weeks.', now: { mood: -7 } }] },
      { id: 'own-plan', label: 'Make your own plans', outcomes: [{ text: 'You spend the day with the other kid who was not asked. You laugh until your stomach hurts.', because: 'You looked for who else was left out.', now: { mood: 6 }, lasting: { mood: 1 } }] },
    ],
  },
  {
    id: 'found-wallet', ages: [8, 15], importance: 4, title: 'A wallet on the sidewalk',
    text: 'There is a brown wallet by the bus stop. Forty-three dollars, a driver\'s license, and a photo of a baby.',
    choices: [
      { id: 'return', label: 'Take it to the address', outcomes: [{ text: 'A man in work boots opens the door. He counts it, looks at you, and gives you five dollars. His hands are shaking.', because: 'The license had his address on it.', now: { mood: 7 }, lasting: { mood: 1 } }] },
      { id: 'keep-cash', label: 'Keep the cash, drop the wallet', outcomes: [{ text: 'You buy a lot of candy and a record. The baby in the photo stays with you longer than either.', now: { mood: 1 } }] },
      { id: 'leave', label: 'Leave it there', outcomes: [{ text: 'When you come back past, it is gone.', now: { mood: -1 } }] },
    ],
  },
  {
    id: 'wallet-man', ages: [12, 22], after: { event: 'found-wallet', choice: 'return', gap: [2, 8] }, title: 'The man with the wallet',
    text: 'A man in work boots stops you outside the store.',
    outcomes: [{ text: '"You\'re the kid who brought my wallet back. That was the rent." He shakes your hand like you are an adult.', because: 'He remembered what you did.', now: { mood: 9 } }],
  },
  {
    id: 'stray-dog', ages: [8, 45], importance: 5, title: 'A stray dog',
    text: 'A thin brown dog has been sleeping under the front steps for three days. It lifts its head when you come out.',
    choices: [
      { id: 'keep', label: 'Take it in', outcomes: [{ text: 'It sleeps for two days straight. After that, it is wherever you are.', because: 'You gave it a home.', now: { mood: 12 }, lasting: { mood: 2, health: 1 } }] },
      { id: 'shelter', label: 'Call the shelter', outcomes: [{ text: 'A woman with a slip leash comes and is kind to it. You think about it that night.', now: { mood: -3 } }] },
      { id: 'feed', label: 'Leave out food', outcomes: [{ text: 'The bowl is empty every morning, until one morning it is not.', now: { mood: -2 } }] },
    ],
  },
  {
    id: 'dog-dies', ages: [16, 70], weight: 4, importance: 5, after: { event: 'stray-dog', choice: 'keep', gap: [8, 14] }, title: 'The old dog',
    text: 'The dog you took in cannot manage the front steps anymore. The vet says it is in pain, and that there is nothing to fix.',
    choices: [
      { id: 'stay', label: 'Stay with it at the vet', outcomes: [{ text: 'You keep your hand on its side the whole time. You do not regret being there.', because: 'You had shared all those years.', now: { mood: -14 } }] },
      { id: 'wait', label: 'Take it home a while longer', outcomes: [{ text: 'You get two more weeks. The last three days are hard on both of you.', because: 'You were not ready.', now: { mood: -19 } }] },
    ],
  },

  // Ages 13-17
  {
    id: 'first-cigarette', ages: [13, 18], importance: 5, title: 'Behind the gas station',
    text: 'Someone you want to like you holds out a pack of cigarettes and shakes one loose.',
    choices: [
      { id: 'smoke', label: 'Take one', outcomes: [{ text: 'You cough until your eyes run, and they laugh, but not in a bad way. By spring you are buying your own.', because: 'You started smoking young, when it takes hold fastest.', now: { mood: 4, health: -3 }, lasting: { health: -9 } }] },
      { id: 'refuse', label: 'Say no', outcomes: [{ text: '"Suit yourself." The conversation moves on faster than you expected.', now: { mood: -1 } }] },
      { id: 'fake', label: 'Hold it and let it burn', outcomes: [{ text: 'Nobody notices, or nobody says so.', now: { mood: 1 } }] },
    ],
  },
  {
    id: 'mirror', ages: [13, 17], title: 'The bathroom mirror',
    text: 'You have been looking at your own face for twenty minutes. Nothing on it is where you want it.',
    choices: [
      { id: 'routine', label: 'Take better care of yourself', outcomes: [{ text: 'You wash your face, cut your nails and stand up straighter. It helps more than you thought.', because: 'You kept at small habits.', now: { looks: 5, mood: 2 }, lasting: { looks: 2 } }] },
      { id: 'hair', label: 'Cut your own hair', outcomes: [{ text: 'It is a serious mistake, and it is six weeks before it stops being one.', now: { looks: -9, mood: -5 } }] },
      { id: 'leave', label: 'Turn off the light', outcomes: [{ text: 'Everyone else is too busy with their own mirrors to look at you.', now: { mood: 1 } }] },
    ],
  },
  {
    id: 'party-ride', ages: [15, 20], importance: 5, title: 'The ride home',
    text: 'It is one in the morning. The person who drove you to the party has been drinking, and is spinning the keys on one finger.',
    choices: [
      { id: 'ride', label: 'Get in the car', outcomes: [
        { when: { mood: { max: 55 } }, text: 'A curve, then gravel, then a ditch. You break your collarbone. The driver cannot stop apologizing.', because: 'The driver was drunk, and you were too low to argue about it.', now: { health: -24, mood: -12 }, lasting: { health: -2 } },
        { text: 'You talk the whole way so the driver stays awake. When you get out, your knees are weak. You know how close that was.', because: 'You kept the driver alert.', now: { mood: -6 } },
      ] },
      { id: 'call', label: 'Call home', outcomes: [{ text: 'It is a silent ride home and a long talk the next day. Nobody says you were wrong to call.', because: 'You asked for help when it was embarrassing.', now: { mood: -3 }, lasting: { mood: 1 } }] },
      { id: 'walk', label: 'Walk four miles', outcomes: [{ text: 'You get in at three with blisters. The street was empty and full of stars.', now: { mood: 1, health: -1 } }] },
    ],
  },
  {
    id: 'garage-band', ages: [14, 19], title: 'A borrowed guitar',
    text: 'A friend is starting a band in a garage. They have a drummer, a name, and a guitar no one can play.',
    choices: [
      { id: 'join', label: 'Learn the guitar', outcomes: [{ text: 'Your fingers bleed and then harden. You play four songs at a block party, and three of them are recognizable.', because: 'You practiced every night.', now: { mood: 9 }, lasting: { smarts: 1, mood: 1 } }] },
      { id: 'roadie', label: 'Carry the amps', outcomes: [{ text: 'You are at every practice. You are the one who knows how everything plugs in.', now: { mood: 5 } }] },
      { id: 'pass', label: 'Not for you', outcomes: [{ text: 'They break up in six weeks over the name.', now: {} }] },
    ],
  },
  {
    id: 'friend-in-trouble', ages: [14, 18], importance: 5, title: 'A promise not to tell',
    text: 'A friend tells you they have stopped eating most days, and that you must not tell anyone.',
    choices: [
      { id: 'tell', label: 'Tell an adult', outcomes: [{ text: 'They do not speak to you for four months. Then one afternoon they sit down next to you and say thank you.', because: 'You broke the promise to get them help.', now: { mood: -4 }, lasting: { mood: 2 } }] },
      { id: 'secret', label: 'Keep the secret', outcomes: [{ text: 'They end up in the hospital by winter. They recover. You carry the promise around for a long time.', because: 'You knew, and kept your word.', now: { mood: -12 }, lasting: { mood: -1 } }] },
      { id: 'lunch', label: 'Eat lunch with them every day', outcomes: [{ text: 'You do not talk about it. You just bring two sandwiches. Slowly, one of them starts to disappear.', because: 'You showed up every day.', now: { mood: 3 }, lasting: { mood: 1 } }] },
    ],
  },
  {
    id: 'running', ages: [14, 24], title: 'Up before everyone',
    text: 'You woke up early by accident and went for a run. It felt terrible, and then it felt good.',
    choices: [
      { id: 'keep', label: 'Do it again tomorrow', outcomes: [{ text: 'By the end of the year you can go six miles without stopping. People ask if you have grown.', because: 'You made running a habit.', now: { health: 5, mood: 5 }, lasting: { health: 4, looks: 1 } }] },
      { id: 'weekends', label: 'Only on weekends', outcomes: [{ text: 'Some weekends, anyway.', now: { health: 2, mood: 2 }, lasting: { health: 1 } }] },
      { id: 'sleep', label: 'Go back to sleeping in', outcomes: [{ text: 'It is warm in bed.', now: { mood: 2 } }] },
    ],
  },
  {
    id: 'job-of-parent', ages: [10, 17], needs: 'parent', money: ['struggling', 'working'], title: 'The coffee can',
    text: 'There is a coffee can of cash on top of the refrigerator. {Parent} counts it at the table and then counts it again.',
    choices: [
      { id: 'help', label: 'Ask what you can do', outcomes: [{ text: 'You start doing the shopping with a list and a pencil. You learn what everything costs.', because: 'You asked instead of looking away.', now: { mood: -2 }, lasting: { smarts: 2 } }] },
      { id: 'quiet', label: 'Say nothing', outcomes: [{ text: 'You stop asking for things. Nobody mentions it.', now: { mood: -6 } }] },
    ],
  },
  {
    id: 'summer-away', ages: [10, 16], money: ['middle', 'wealthy'], title: 'Eight weeks at the lake',
    text: 'Your family has signed you up for summer camp. There will be cabins, canoes and forty strangers.',
    choices: [
      { id: 'throw-in', label: 'Join in with everything', outcomes: [{ text: 'You come back brown, scratched and with a stack of addresses.', now: { mood: 9, health: 4 }, lasting: { health: 1 } }] },
      { id: 'letters', label: 'Write home asking to leave', outcomes: [{ text: 'The answer takes nine days to arrive and says no. By then you have made one good friend.', now: { mood: -2 } }] },
      { id: 'read-bunk', label: 'Read in your bunk', outcomes: [{ text: 'You read eleven paperbacks that were left behind by other people.', now: { mood: 2 }, lasting: { smarts: 1 } }] },
    ],
  },
  {
    id: 'grown-advice', ages: [15, 17], needs: 'parent', title: 'On the porch',
    text: '{Parent} sits down beside you and asks, out of nowhere, if you are happy.',
    choices: [
      { id: 'honest', label: 'Answer honestly', outcomes: [{ text: 'You talk until the streetlights come on. It turns out {parent} was not sure at your age either.', because: 'You both told the truth.', now: { mood: 8 }, lasting: { mood: 1 } }] },
      { id: 'fine', label: 'Say you\'re fine', outcomes: [{ text: '"Good," says {parent}, and stays a minute longer than needed.', now: { mood: -1 } }] },
    ],
  },
];
