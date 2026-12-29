# Working on this game

**At the start of every session, read `docs/SPEC.md` and `docs/PROGRESS.md` before doing anything else.**
Then read `docs/DECISIONS.md` and the files in `docs/systems/` that touch your work.
`docs/SPEC.md` is the owner's own brief. Never edit it.

The owner plays on a phone and does not code. Do all design, code, testing and setup.
Explain anything they must tap in plain words.

## Commands from the owner
- "now step N": read the docs, check earlier steps still work, build step N only.
- "continue": finish the current step.
- "fix: ...": reproduce the bug, add a test, fix it.
- Never start the next step on your own.

## Working rules
- No stubs, TODOs or fake buttons. If a feature isn't built yet, don't show it.
- Decide minor details yourself and record them in `docs/DECISIONS.md`. Ask only about choices that are costly to reverse.
- Before building a step, write its data models and formulas in `docs/systems/`.
- Every step ends with: all tests passing, type check and build clean, old saves still loading, the game
  deployed to GitHub Pages, `docs/PROGRESS.md` updated, and a pull request. Tell the owner exactly how to
  merge it, the link to play, what's new, what to test, and any known problems.
- Never say something works unless you ran it.

## Core principles
- The ledger is the source of truth: append-only facts. Never edit or delete one.
- Characters know only what they perceived, were told or found.
- No roll ever decides "you got caught". Outcomes follow from facts, people and evidence.
- All randomness goes through `src/engine/rng.ts`. Never use `Math.random` or the real date in the simulation.
- Show causes, limited to what the character could know.
- The simulation runs without the UI. Systems talk through events and typed interfaces. Content lives in data files.
- No sexual content involving anyone under 18; children are never targets of violence. Crime is game-level
  choices, never real-world instructions.

## Commands to run
- `npm run check`: type check, tests and build. Must pass before every commit.
- `npm run e2e`: plays the built game in a phone-sized Chromium. Run `npm run build` first. It uses the
  Playwright already installed in the cloud container, so it isn't in `package.json`.
- `npm run dev`: local server.

## Saves
Changing the shape of `GameState` means: raise `SAVE_VERSION`, add a migration in `src/state/save.ts`, and add
a save made by the new version to `tests/fixtures/saves/`. Never change or remove an old fixture.
Never remove or rename a life event, choice, cause of death, birthplace or era id: saves refer to them.
