# Decisions

Minor choices made along the way. Newest step last.

## Step 1
- **Name:** the game is called "Life on Record" for now. It avoids the BitLife trademark and fits the ledger. It is
  easy to change until the app stores in step 15. The storage name `life-on-record` inside saves should stay.
- **Randomness is keyed, not sequential.** Each roll depends on the life's seed plus what the roll is for. Adding a
  system later does not reshuffle the old ones, and months add up to exactly the same life as years.
- **Replay needs the same game version.** New content changes which events can be picked. Saves store results, so
  saved lives never change under the player.
- **Save slots are unlimited.** Each life is its own save.
- **An event id is never removed or renamed** once released, because saves may be waiting on it.
- **Babies can die.** About 1 newborn in 80 did in 1980, and the game keeps that. An 18-year-old start is safe until 18.
- **Two causes of death are left out for now:** suicide, because it would take a decision away from the player, and
  homicide, because a killing needs a killer (step 8). The overall risk at each age still matches the real total.
- **Death rates** come from US vital statistics for 1980 and 1990. The figures were entered from memory, because the
  source tables could not be opened from the build machine. They are checked by a test: they give a 1980 life
  expectancy within 0.8 years of the published 70.0 (men) and 77.4 (women). Cause-of-death shares are approximate.
- **After 1989** the calendar keeps going but death rates stay at their 1989 level.
- **Family money** gives only small shifts to starting stats now. Place has no effect until step 2 supplies the data.
- **Memories start at 4.** Things before that can be read in the feed, but "What led to this?" says the character was
  too young, until a parent tells them the story of their birth.
- **Health shocks fade, lasting damage does not.** Only choices with lasting harm are listed behind a death.
- **At most one life event a year**, so a life takes roughly 100 to 150 taps. Later steps add their own.
- **Only "Live another year" is shown.** The engine also moves by month, day and hour, tested, but no situation needs
  it yet, and the rules say not to show what isn't in use.
- **Tabs:** Life and Stats. People, Assets, Politics and Heat arrive with their systems.
- **Look:** 1980s green-bar computer paper, IBM Plex type, both bundled so the game works offline.
- **Updates ask first.** A bar says a new version is ready, so the game never reloads mid-tap.
- **Build tool warnings:** `npm audit` lists issues in tools used only while building. None are in the game itself.
