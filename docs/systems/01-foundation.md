# Step 1: foundation and core life

## Time (`src/engine/clock.ts`)
An `Instant` is a whole number of hours since 1 Jan 1900 00:00 (proleptic Gregorian, no time zones).
Time can move to any instant, so year, month, day and hour steps share one path. While moving, the engine
stops in time order at each **month start** and each **scheduled item** (`{id, at, kind, ...}`).
People born on 29 Feb have their birthday on 28 Feb in common years.

## Randomness (`src/engine/rng.ts`)
There is no running generator state. Every roll is a pure function of `(seed, key...)`, for example
`roll(seed, 'mortality', personId, monthIndex)`. A new system therefore never shifts another system's rolls,
and advancing 12 months gives the same life as advancing 1 year.

## Actions (`src/engine/game.ts`)
`createGame(setup)`, then `act(state, action)`. `act` never changes its input. Actions:
`advance {unit, count}` and `choose {event, choice}`. The state stores its setup and every action, so
`replay(setup, actions)` rebuilds the same life (given the same version of the content).
If a choice comes up, time stops. After choosing, time carries on to where it was going.

## Events (`src/engine/bus.ts`)
Typed messages between systems: `month`, `due`, `fact`, `died`. Systems subscribe in a fixed order.

## Ledger (`src/ledger/ledger.ts`)
`Fact {id, at, kind, actors, subjects, place, data, importance, perceived[], traces[], records[], causes[]}`
- `perceived`: `{who, how: lived|saw|heard|told|read, accuracy}`.
- `traces`: `{kind, lastsHours|null, findability 0-1}`. `records`: `{kind, holder}`, e.g. a birth certificate.
- `causes`: ids of earlier facts.
Facts are frozen and only ever appended. If someone is told later, that is a **new** `person.told` fact that points at
the old one. `knowledgeOf(ledger, who)` combines both. Children under 4 perceive nothing lasting; a parent
later tells them about their birth.

## Stats (`src/people/stats.ts`), 0-100
`health` (body), `mood` (shown as Happiness), `smarts` (compared with others the same age), `looks`.
Each has a hidden **baseline** set at birth from a normal distribution:

| stat | mean | sd | family money: struggling / working / middle / wealthy |
|---|---|---|---|
| health | 80 | 8 | -5 / -2 / 0 / +3 |
| mood | 64 | 8 | -3 / 0 / 0 / +1 |
| smarts | 50 | 14 | -4 / -1 / +1 / +4 |
| looks | 50 | 14 | 0 |

Aging lowers the target: health `-0.3/yr` over 30, a further `-0.4/yr` over 60 and `-0.4/yr` over 80. Smarts `-0.3/yr` over 70.
Looks `-0.35/yr` over 35. Each month `value += rate * (target - value)`; rate: health 0.06, mood 0.15, smarts 0.1, looks 0.1.
Effects are `now` (a shock that fades) and `lasting` (moves the baseline).

## Mortality (`src/people/mortality.ts`)
US death rates by sex and age group for 1980 and 1990 (NCHS). Rates are interpolated by year and frozen at 1989.
The hazard is log-linear between age-group midpoints, and extends past 90 at the same slope up to 0.7/yr.
In infancy 65% of the first year's risk falls in the first 28 days.
`personal hazard = population hazard * clamp(exp(0.03 * (typicalHealth(age) - health)), 0.4, 4)`.
Chance of death over a span `= 1 - exp(-integral of hazard)`. It is rolled once per person per month, then given a day and an hour.
Check: the simulated 1980 table must give a life expectancy of 70.0 +/- 0.8 (men) and 77.4 +/- 0.8 (women).
Causes are drawn from period weights by age and sex.

## Family (`src/people/family.ts`)
Parents are `Person` records with the same mortality. The player chooses family money and household
(both parents, mother only, father only). A parent's death is a fact, lowers mood by 25 now and 3 lasting, and health by 3 now.

## Life events (`src/people/lifeEvents.ts`, content in `src/eras/usa1980s/events/`)
Each birthday, up to one event is placed at a seeded date in the coming year, chosen by weight from events
whose age range, years, earlier choices, family and stats fit. Follow-ups to an earlier choice weigh more and point
back to it as a cause. An outcome is picked by the first rule that matches the character's stats, not by a roll.

## Starting at 18
Birth is placed in 1962 and the 18 years are actually simulated, with choices picked by seeded roll. The
player's own mortality is off until the start, because we already know they lived.

## Saves (`src/state/save.ts`, `storage.ts`)
`{format: 'life-on-record', version, id, revision, state}` in IndexedDB, one row per life, written after every action.
Migrations run one version at a time. A write is refused if another tab has saved a newer revision.
Export is the same JSON as a file. Import checks it and always creates a new life.
