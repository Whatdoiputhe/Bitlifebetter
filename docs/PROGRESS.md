# Progress

- [x] Step 1 - Foundation and core life (built and tested; goes live when its pull request is merged)
- [ ] Step 2 - The 1980s world
- [ ] Step 3 - Body, health and mind
- [ ] Step 4 - People and memory
- [ ] Step 5 - Childhood and school
- [ ] Step 6 - Work and money
- [ ] Step 7 - Daily life and assets
- [ ] Step 8 - Crime
- [ ] Step 9 - Police investigation
- [ ] Step 10 - Courts and prison
- [ ] Step 11 - Organized crime and corruption
- [ ] Step 12 - Local politics
- [ ] Step 13 - State and national power
- [ ] Step 14 - Depth and legacy
- [ ] Step 15 - Finish and release

## Notes for the next session
- Step 1 lives in `src/engine`, `src/ledger`, `src/state`, `src/people`, `src/eras/usa1980s` and `src/ui`. See `docs/systems/01-foundation.md`.
- Publishing: `.github/workflows/game.yml` checks every pull request and publishes `main` to GitHub Pages. The owner has
  to set Settings > Pages > Source to "GitHub Actions" once. The cloud container cannot open github.io, so ask the
  owner to confirm that the live page loads.
- Not tested on a real iPhone or in Safari. The browser test uses Chromium only.
- Birthplace has no effect on play until step 2.
