import type { LifeEventDef } from '../../types';

export const adulthood: LifeEventDef[] = [
  {
    id: 'seat-belt', ages: [18, 40], title: 'The seat belt',
    text: 'You are a passenger in a friend\'s car. The seat belt is pushed down behind the seat, and nobody else is wearing one.',
    choices: [
      { id: 'wear', label: 'Dig it out and wear it', outcomes: [{ text: 'They tease you. In March someone runs a red light. You walk away with a bruise across your chest in the shape of a belt.', because: 'You were belted in.', now: { health: -5, mood: 1 } }] },
      { id: 'skip', label: 'Leave it', outcomes: [{ text: 'In March someone runs a red light. The windshield breaks your nose and three ribs.', because: 'You were not wearing a seat belt.', now: { health: -26, mood: -10, looks: -5 }, lasting: { health: -2, looks: -2 } }] },
    ],
  },
  {
    id: 'aerobics', ages: [18, 50], years: [1982], title: 'An exercise tape',
    text: 'Someone lends you an exercise tape. The people on it are wearing headbands and seem extremely pleased.',
    choices: [
      { id: 'do-it', label: 'Do it three times a week', outcomes: [{ text: 'You wear out the tape. You can take the stairs two at a time.', because: 'You kept exercising.', now: { health: 5, mood: 4 }, lasting: { health: 3 } }] },
      { id: 'once', label: 'Try it once', outcomes: [{ text: 'You cannot lift your arms the next day. The tape goes back.', now: { health: -1, mood: 1 } }] },
      { id: 'watch', label: 'Watch it from the couch', outcomes: [{ text: 'It is quite relaxing.', now: { mood: 2 } }] },
    ],
  },
  {
    id: 'still-smoking', ages: [22, 60], weight: 2, importance: 5, after: { event: 'first-cigarette', choice: 'smoke', gap: [6, 45] }, repeat: 9, title: 'A pack a day',
    text: 'You are out of breath at the top of one flight of stairs. There is a pack in your coat.',
    choices: [
      { id: 'quit', label: 'Quit', outcomes: [
        { when: { mood: { min: 58 } }, text: 'It takes three tries and one terrible February. Food has a taste again.', because: 'You were in a good enough place to stick with it.', now: { mood: -6, health: 4 }, lasting: { health: 6 } },
        { text: 'You last eleven days. You buy a pack on a bad afternoon and smoke it in the car.', because: 'You were low, and it was the thing that helped.', now: { mood: -7 } },
      ] },
      { id: 'cut-down', label: 'Cut down', outcomes: [{ text: 'You count them out each morning. Most days you keep to it.', because: 'You smoked less, but still smoked.', now: { mood: -3 }, lasting: { health: 1 } }] },
      { id: 'carry-on', label: 'Light one', outcomes: [{ text: 'You tell yourself it is the stairs.', because: 'You kept smoking.', now: { mood: 2 }, lasting: { health: -4 } }] },
    ],
  },
  {
    id: 'checkup', ages: [30, 75], weight: 1.5, repeat: 8, title: 'A letter from the doctor',
    text: 'You are due for a checkup. It is easy to put off.',
    choices: [
      { id: 'go', label: 'Go to the appointment', outcomes: [
        { when: { health: { max: 62 } }, text: 'The doctor frowns at the numbers and catches something early. You leave with a prescription and a list.', because: 'You went while it could still be treated.', now: { mood: -4 }, lasting: { health: 5 } },
        { text: 'Everything looks fine. You feel lighter walking out than walking in.', now: { mood: 4 }, lasting: { health: 1 } },
      ] },
      { id: 'skip', label: 'Put it off', outcomes: [
        { when: { health: { max: 62 } }, text: 'You mean to call back. You keep being tired, and you keep meaning to.', because: 'Something was wrong, and nobody was looking for it.', lasting: { health: -4 } },
        { text: 'The letter goes in the drawer with the others.', now: {} },
      ] },
    ],
  },
  {
    id: 'night-neighbor', ages: [20, 60], title: 'Through the ceiling',
    text: 'The person upstairs plays the same record at two in the morning, every night, for a week.',
    choices: [
      { id: 'knock', label: 'Knock on the door', outcomes: [{ text: 'It is an old man whose wife has just died. It was her record. He turns it down. You stay for coffee.', because: 'You went and asked.', now: { mood: 4 }, lasting: { mood: 1 } }] },
      { id: 'broom', label: 'Bang on the ceiling', outcomes: [{ text: 'The music stops. It does not feel like winning.', now: { mood: -2 } }] },
      { id: 'endure', label: 'Put a pillow over your head', outcomes: [{ text: 'You get through the days on coffee. After two weeks it stops by itself.', now: { mood: -5, health: -2 } }] },
    ],
  },
  {
    id: 'old-friend', ages: [24, 80], repeat: 18, title: 'A name you have not heard in years',
    text: 'You run into someone you grew up with. You were close once. Neither of you remembers why it stopped.',
    choices: [
      { id: 'coffee', label: 'Ask if they have time now', outcomes: [{ text: 'You talk until the place closes. You write each other\'s numbers down, and you both call.', because: 'You made the time that day.', now: { mood: 9 }, lasting: { mood: 1 } }] },
      { id: 'polite', label: 'Say you should catch up sometime', outcomes: [{ text: 'You both say "definitely." You both know.', now: { mood: -2 } }] },
      { id: 'avoid', label: 'Pretend not to see them', outcomes: [{ text: 'They saw you too. You can tell by how carefully they look at the magazines.', now: { mood: -5 } }] },
    ],
  },
  {
    id: 'night-reading', ages: [20, 70], repeat: 15, title: 'A free evening',
    text: 'A community center near you runs free evening classes. The list is taped to the door.',
    choices: [
      { id: 'language', label: 'Learn a language', outcomes: [
        { when: { smarts: { min: 45 } }, text: 'By spring you can order dinner, argue about the weather and understand half of a song.', because: 'You did the work, and you had a head for it.', now: { mood: 5 }, lasting: { smarts: 3 } },
        { text: 'The verbs defeat you, but you like the people, and you keep going anyway.', because: 'It came slowly to you.', now: { mood: 3 }, lasting: { smarts: 1 } },
      ] },
      { id: 'woodwork', label: 'Learn woodworking', outcomes: [{ text: 'You make a chair. It holds you. You are ridiculously proud of it.', now: { mood: 8 }, lasting: { mood: 1 } }] },
      { id: 'none', label: 'Go home', outcomes: [{ text: 'There is a decent movie on.', now: { mood: 1 } }] },
    ],
  },
  {
    id: 'low-winter', ages: [19, 75], stats: { mood: { max: 52 } }, weight: 4, repeat: 5, importance: 5, title: 'A long gray stretch',
    text: 'You have been waking at four in the morning and lying there. Things you used to like feel like chores.',
    choices: [
      { id: 'talk', label: 'Talk to a professional', outcomes: [{ text: 'It is awkward for three weeks and then it is useful. You learn to see it coming.', because: 'You asked for help.', now: { mood: 12 }, lasting: { mood: 4 } }] },
      { id: 'friend', label: 'Tell someone you trust', outcomes: [{ text: 'They do not fix it. They do start calling on Sundays.', because: 'You let someone know.', now: { mood: 9 }, lasting: { mood: 2 } }] },
      { id: 'alone', label: 'Wait for it to pass', outcomes: [{ text: 'It does pass, mostly. It takes until summer.', because: 'You carried it alone.', now: { mood: -5, health: -3 }, lasting: { mood: -1 } }] },
    ],
  },
  {
    id: 'river-swim', ages: [18, 45], title: 'The quarry',
    text: 'It is the hottest night of the year. People are jumping off the ledge into the old quarry in the dark.',
    choices: [
      { id: 'jump', label: 'Jump', outcomes: [
        { when: { health: { min: 74 } }, text: 'You fall for much longer than you expected, and come up yelling. You will talk about it for years.', because: 'You were fit enough to hit the water well and swim clear.', now: { mood: 11 } },
        { text: 'You hit the water badly and tear something in your back. It is never quite right again.', because: 'You were not in shape for a fall like that.', now: { health: -14, mood: -6 }, lasting: { health: -3 } },
      ] },
      { id: 'climb', label: 'Climb down and swim', outcomes: [{ text: 'The water is black and perfectly still. You float on your back.', now: { mood: 7 } }] },
      { id: 'towels', label: 'Hold the towels', outcomes: [{ text: 'Someone has to. You count heads as they come up.', now: { mood: 1 } }] },
    ],
  },
  {
    id: 'parent-call', ages: [20, 65], needs: 'parent', repeat: 7, weight: 1.6, title: 'The phone rings on Sunday',
    text: 'It is {parent}, calling about nothing in particular. You were on your way out.',
    choices: [
      { id: 'stay', label: 'Sit down and talk', outcomes: [{ text: 'You hear about the neighbors, the roof, and a story from before you were born that no one had told you.', because: 'You stayed on the line.', now: { mood: 6 } }] },
      { id: 'short', label: 'Keep it short', outcomes: [{ text: '"No, you go, it wasn\'t important." You think about that sentence in the car.', now: { mood: -3 } }] },
      { id: 'visit', label: 'Say you\'ll come over', outcomes: [{ text: 'There is far too much food. You are sent home with most of it.', now: { mood: 8 } }] },
    ],
  },
  {
    id: 'parent-house', ages: [35, 65], needs: 'noParents', importance: 6, title: 'The last boxes',
    text: 'There is no one left at the house you grew up in. You have one weekend to sort what is there.',
    choices: [
      { id: 'photos', label: 'Keep the photographs', outcomes: [{ text: 'On the back of one, in handwriting you know, is your name and "first day home."', because: 'You looked through them one at a time.', now: { mood: -4 }, lasting: { mood: 2 } }] },
      { id: 'all', label: 'Keep everything', outcomes: [{ text: 'The boxes follow you for years. Every so often you open one and close it again.', now: { mood: -7 } }] },
      { id: 'nothing', label: 'Let it all go', outcomes: [{ text: 'It is done by Saturday night. In the empty kitchen, your footsteps sound wrong.', now: { mood: -10 } }] },
    ],
  },
  {
    id: 'sunburn', ages: [18, 50], title: 'A day at the shore',
    text: 'You have the whole day, a towel and no shade. Everyone wants a tan this year.',
    choices: [
      { id: 'bake', label: 'Lie in the sun all day', outcomes: [{ text: 'You peel for a week, and do it again the next month, and the summer after that.', because: 'Years of burned skin add up.', now: { looks: 3, mood: 5, health: -2 }, lasting: { health: -2, looks: -2 } }] },
      { id: 'cover', label: 'Wear a hat and a shirt', outcomes: [{ text: 'You look ridiculous in the photos. You feel fine the next day.', now: { mood: 4 } }] },
      { id: 'swim', label: 'Spend it in the water', outcomes: [{ text: 'You swim out past the buoys and back. You sleep like a stone.', now: { mood: 6, health: 2 } }] },
    ],
  },
  {
    id: 'stranger-breakdown', ages: [20, 65], importance: 4, title: 'Hazard lights',
    text: 'It is raining hard. A car is stopped on the shoulder with its lights blinking, and someone is standing beside it.',
    choices: [
      { id: 'stop', label: 'Pull over and help', outcomes: [{ text: 'A young couple, a flat tire, and no jack. You are soaked. They keep thanking you until it is embarrassing.', because: 'You were the one who stopped.', now: { mood: 6, health: -2 } }] },
      { id: 'phone', label: 'Call from the next pay phone', outcomes: [{ text: 'The dispatcher says someone else already called. You feel better for having done it.', now: { mood: 2 } }] },
      { id: 'drive', label: 'Keep driving', outcomes: [{ text: 'You watch the lights get small in the mirror.', now: { mood: -4 } }] },
    ],
  },
  {
    id: 'breakdown-return', ages: [23, 80], after: { event: 'stranger-breakdown', choice: 'stop', gap: [2, 12] }, title: 'The couple from the rain',
    text: 'A woman with a small child by the hand stops in front of you at the grocery store.',
    outcomes: [{ text: '"You changed our tire. In the rain." She was in labor that night. The child is staring at your shoes.', because: 'She remembered your face.', now: { mood: 12 }, lasting: { mood: 1 } }],
  },
  {
    id: 'fried-food', ages: [30, 60], repeat: 14, title: 'What you eat',
    text: 'Your belt is on its last hole. Dinner has been coming in a paper bag most nights.',
    choices: [
      { id: 'cook', label: 'Start cooking', outcomes: [{ text: 'You burn a lot of onions. In a few months your clothes fit and you have four dishes you are known for.', because: 'You changed how you ate.', now: { mood: 3, health: 3 }, lasting: { health: 3, looks: 1 } }] },
      { id: 'diet', label: 'Try a grapefruit diet', outcomes: [{ text: 'You lose nine pounds and your temper. By June you have gained eleven back.', now: { mood: -5, looks: 2 } }] },
      { id: 'belt', label: 'Buy a longer belt', outcomes: [{ text: 'It is a nice belt.', because: 'The weight stayed on.', now: { mood: 2 }, lasting: { health: -3, looks: -2 } }] },
    ],
  },
  {
    id: 'garden', ages: [28, 80], title: 'A patch of dirt',
    text: 'There is a strip of bare ground nobody is using. A neighbor offers you some tomato plants.',
    choices: [
      { id: 'plant', label: 'Plant them', outcomes: [{ text: 'You get more tomatoes than anyone could eat. You leave bags of them on doorsteps up and down the street.', because: 'You were outside every evening.', now: { mood: 7, health: 2 }, lasting: { mood: 1, health: 1 } }] },
      { id: 'decline', label: 'Say you have no time', outcomes: [{ text: 'The weeds have plenty of time.', now: { mood: -1 } }] },
    ],
  },
  {
    id: 'apology', ages: [25, 80], importance: 5, title: 'Something you said',
    text: 'Years ago you said something cruel to a friend, and you were right that it would hurt. You found their address this week.',
    choices: [
      { id: 'write', label: 'Write to them', outcomes: [{ text: 'Three weeks later there is a short letter back. "I thought about it for a long time. Then I didn\'t. Thank you anyway."', because: 'You put it in writing and mailed it.', now: { mood: 5 }, lasting: { mood: 2 } }] },
      { id: 'draft', label: 'Write it and not send it', outcomes: [{ text: 'It is a good letter. It is in the drawer.', now: { mood: -2 } }] },
      { id: 'forget', label: 'Leave it alone', outcomes: [{ text: 'You throw the address away, and find that you have memorized it.', now: { mood: -4 } }] },
    ],
  },
  {
    id: 'bar-fight', ages: [21, 40], title: 'Last call',
    text: 'A man at the bar has decided that you were looking at him. He has two friends. You have a coat in your hand.',
    choices: [
      { id: 'leave', label: 'Walk out', outcomes: [{ text: 'He shouts something after you. The cold air is wonderful.', now: { mood: -1 } }] },
      { id: 'joke', label: 'Try to make him laugh', outcomes: [
        { when: { smarts: { min: 55 } }, text: 'It takes a second to land. Then one of the friends snorts, and it is over. He buys you a drink.', because: 'You were quick enough to give him a way out.', now: { mood: 7 } },
        { text: 'He does not think it is funny. You leave with a split lip.', because: 'The joke made it worse.', now: { health: -7, mood: -6 } },
      ] },
      { id: 'stand', label: 'Stand your ground', outcomes: [{ text: 'There are three of them. You remember the first part. A stranger gets you to the emergency room.', because: 'You were outnumbered.', now: { health: -20, mood: -10, looks: -4 }, lasting: { health: -1 } }] },
    ],
  },
  {
    id: 'bad-back', ages: [32, 62], title: 'Your back goes out',
    text: 'You bent down for a sock, and now you are on the floor looking at the underside of the table.',
    choices: [
      { id: 'exercises', label: 'Do the boring exercises', outcomes: [{ text: 'Ten minutes every morning, for months. One day you notice you forgot to be careful.', because: 'You did the exercises every day.', now: { health: -4, mood: -3 }, lasting: { health: 1 } }] },
      { id: 'rest', label: 'Stay in bed for two weeks', outcomes: [{ text: 'It is what the doctor recommends. You get up weaker than you lay down.', because: 'Bed rest was common advice, and it often made things worse.', now: { health: -8, mood: -6 }, lasting: { health: -1 } }] },
      { id: 'push', label: 'Push through it', outcomes: [{ text: 'You carry a couch up two flights to prove a point. It proves a different one.', because: 'You loaded an injured back.', now: { health: -12, mood: -5 }, lasting: { health: -3 } }] },
    ],
  },
  {
    id: 'long-drive', ages: [19, 60], title: 'A free week',
    text: 'You have a week, a borrowed car and a paper map.',
    choices: [
      { id: 'mountains', label: 'Drive to the mountains', outcomes: [{ text: 'You sleep in the back seat at nine thousand feet. You had forgotten how many stars there are.', now: { mood: 10 } }] },
      { id: 'relatives', label: 'Visit relatives you barely know', outcomes: [{ text: 'They have your chin. An old aunt tells you which family stories are lies.', now: { mood: 7 }, lasting: { mood: 1 } }] },
      { id: 'home', label: 'Stay home and sleep', outcomes: [{ text: 'You needed it more than you knew.', now: { health: 4, mood: 4 } }] },
    ],
  },
  {
    id: 'blood-drive', ages: [18, 65], repeat: 12, stats: { health: { min: 60 } }, title: 'Blood drive',
    text: 'There is a bus parked outside with a red cross on it, and a woman holding a clipboard and a plate of cookies.',
    choices: [
      { id: 'give', label: 'Give blood', outcomes: [{ text: 'You feel dizzy, then useful. You eat four cookies.', now: { mood: 5, health: -1 } }] },
      { id: 'pass', label: 'Not today', outcomes: [{ text: '"Next time," she says, and means it.', now: {} }] },
    ],
  },
  {
    id: 'phone-late', ages: [28, 70], importance: 5, title: 'A call at three in the morning',
    text: 'A friend is calling from a pay phone. They are crying and will not say where they are.',
    choices: [
      { id: 'keep-talking', label: 'Keep them talking', outcomes: [{ text: 'After an hour they tell you the street. You drive there in your slippers. They are all right. It was close.', because: 'You did not hang up.', now: { mood: -3 }, lasting: { mood: 2 } }] },
      { id: 'police', label: 'Call for help on another line', outcomes: [{ text: 'You run next door to use the phone. An officer finds them by the bridge and sits with them until you get there.', because: 'You got help to them quickly.', now: { mood: -4 }, lasting: { mood: 1 } }] },
      { id: 'morning', label: 'Tell them to call in the morning', outcomes: [{ text: 'They do not call in the morning. It is a month before you hear that they are safe, and in another city, and not speaking to you.', because: 'They asked, and you were tired.', now: { mood: -13 }, lasting: { mood: -1 } }] },
    ],
  },
  {
    id: 'quiet-good', ages: [25, 85], stats: { mood: { min: 66 } }, repeat: 10, title: 'An ordinary Tuesday',
    text: 'The window is open and something good is on the stove.',
    outcomes: [{ text: 'It occurs to you that this is it, this is the thing people mean, and then the pot boils over.', because: 'Nothing was wrong, and you noticed.', now: { mood: 5 } }],
  },
  {
    id: 'flu', ages: [18, 90], repeat: 9, title: 'The flu', text: 'It starts with your knees aching. By evening you are shaking under three blankets.',
    outcomes: [
      { when: { health: { max: 45 } }, text: 'It goes to your lungs. You spend nine days in the hospital, and months getting your strength back.', because: 'You were already in poor health when you caught it.', now: { health: -14, mood: -8 }, lasting: { health: -2 } },
      { text: 'You lose a week you do not remember well.', because: 'It was going around.', now: { health: -7, mood: -4 } },
    ],
  },
];
