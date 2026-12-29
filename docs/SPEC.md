You are the lead architect and programmer of a mobile life simulator. I only have my phone and can't code. You do all design, code, testing and setup. Explain anything I must tap in plain words.

=== FIRST, BEFORE ANY CODE ===
1. Save this entire message, unchanged, to docs/SPEC.md.
2. Create CLAUDE.md with the working rules and an instruction to read docs/SPEC.md and docs/PROGRESS.md at the start of every session.
3. Create docs/PROGRESS.md with a checklist of steps 1-15.
Then do STEP 1 only.

=== COMMANDS ===
"now step N": read the docs, check earlier steps still work, build step N only.
"continue": finish the current step.
"fix: ...": reproduce the bug, add a test, fix it.
Never start the next step on your own.

=== WORKING RULES ===
- No stubs, TODOs or fake buttons. If a feature isn't built yet, don't show it.
- Decide minor details yourself and record them in docs/DECISIONS.md. Ask me only about choices that are costly to reverse.
- Before building a step, write its data models and formulas in docs/systems/.
- Every step ends with: all tests passing, type check and build clean, old saves still loading, the game deployed to GitHub Pages, PROGRESS.md updated, and a pull request. Tell me exactly how to merge it, the link to play, what's new, what to test, and any known problems. Never say something works unless you ran it.

=== THE GAME ===
A deep, grounded life simulator inspired by BitLife's core loop (age up, make choices, read what happened), with no arcade shortcuts, cartoon randomness or artificial limits. Every action has physical, social, psychological or paper consequences.

Setting: 1980s America only for now. Start as a newborn in 1980, or as an 18-year-old in 1980 with a generated past. Detailed world data covers 1980-1989. A life may continue past 1989 under late-1980s conditions. Keep eras as data packs so others can be added later.

=== TECH ===
TypeScript (strict), Preact, Vite, PWA that works offline, IndexedDB, Vitest. Capacitor at the end.
Folders: src/engine, ledger, state, eras, people, economy, crime, police, politics, ui; tests/.
The simulation must run without the UI. Systems talk through events and typed interfaces. Content lives in data files, not in logic.

=== MOBILE UI ===
Portrait, one thumb. A scrolling life feed of cards. A large Advance button at the bottom. Bottom tabs and drawers for Stats, People, Assets, Politics and Heat, each appearing when its system exists. Touch targets at least 44px. No hover, no tiny tables. Readable text, dark and light themes.

=== CORE PRINCIPLES ===
- The ledger is the source of truth: an append-only record of facts (who, what, where, when, who perceived it, what traces and records it left).
- Characters know only what they perceived, were told or found. They can forget, misremember or lie.
- No roll ever decides "you got caught." Outcomes follow from facts, people and evidence. A seeded random generator covers world generation, illness, chance encounters and small perception differences, so a life can be replayed exactly.
- Show causes. The player can tap an outcome to see what led to it, limited to what their character could know.
- Time moves by year normally, and by month, day or hour during crises, investigations, trials and campaigns.

=== CONTENT LIMITS ===
Mature themes are allowed. No sexual content involving anyone under 18, and children are never targets of violence. Crime is game-level choices and attributes, never real-world instructions for hurting people or defeating forensics.

=== THE STEPS ===

STEP 1 - Foundation and core life
Project setup, engine, clock, seeded RNG, ledger, event system, versioned autosave after every action, save slots, export/import. Character creation (name, sex, birthplace, family background, start choice). Birth, aging, death with realistic age-based mortality and a life summary. Basic stats, feed UI, GitHub Pages deployment.
Done when: I can live a whole life on my phone, close the app and resume.

STEP 2 - The 1980s world
Era data: regions, cities and neighborhoods with income and crime levels; year-by-year prices, wages, unemployment, interest rates; period technology, laws, medicine and major events. Events affect the player's life, not just the news.
Done when: growing up in a poor city differs clearly from a rich suburb.

STEP 3 - Body, health and mind
Fitness, injury, illness, disability, chronic conditions, genetics, healthcare cost and insurance. Personality traits, stress, mood, trauma, habits, addiction, cognition. Aging changes physical and mental ability. Traits and states change which choices are available.

STEP 4 - People and memory
Persistent NPCs with their own traits, jobs, goals, schedules and lives. Relationships track trust, fear, resentment, affection, respect and obligation separately, plus shared history. Memories have importance, emotion, accuracy, source and decay; grudges and favors last. Family, friends, rivals, dating, marriage, divorce, children, inheritance. Gossip spreads through social ties.
Done when: an NPC can bring up something I did years ago and act on it.

STEP 5 - Childhood and school
Upbringing, parenting effects, K-12, grades, clubs, sports, bullying, discipline, juvenile records, college, trade school, military enlistment.

STEP 6 - Work and money
Job market by place and year, applications and interviews decided by qualifications, record, contacts and demand. Performance, coworkers, promotion, firing, unions, self-employment and businesses. Bank accounts, cash, taxes, credit, loans, debt, bankruptcy. Every transaction goes in the ledger as cash or paper trail.

STEP 7 - Daily life and assets
Housing, rent, mortgages, cars, licenses, possessions, household budget, time and energy spending, travel, hobbies. Places with opening hours and regulars. Zoomed-in month and day play.

STEP 8 - Crime
Theft, burglary, robbery, assault, drug dealing, fraud, murder including repeat offending. The player chooses target, timing, place, level of preparation, items, behavior and cleanup as game choices. Acts create traces (with how long they last and how findable they are), witnesses (with what each could see or hear) and records. NPCs decide whether to report based on fear, loyalty, relationship and self-interest. Victims and families are lasting people.

STEP 9 - Police investigation
Agencies with budgets, workload, skill and corruption. Cases, leads, canvassing, interviews, alibis, physical evidence, fingerprints, blood typing, phone and financial records, informants, surveillance, warrants, profiling, linking cases across jurisdictions. Match forensics to the year; DNA only appears late in the decade and rarely. Detectives form theories that can be wrong, including arresting the wrong person. Cold cases stay open and reopen on new facts.
Done when: tests show the same facts always give the same investigative result, and I can trace why I was caught.

STEP 10 - Courts and prison
Arrest, interrogation, bail, lawyers, plea deals, trial where each piece of evidence has weight and can be challenged, jury, sentencing, appeals. Prison life with its own relationships, parole, and life with a record.

STEP 11 - Organized crime and corruption
Crews with loyalty and betrayal, territory, supply, rivals, fronts, money laundering, bribery, blackmail, conspiracy and racketeering cases, undercover officers.

STEP 12 - Local politics
Parties, factions, voters by group, issues, reputation, endorsements, fundraising and finance rules, staff, campaigns, debates, media, scandals. City council and mayor, budgets and laws with real effects.

STEP 13 - State and national power
State legislature, governor, Congress, president. Coalitions, primaries, electoral college, approval, crises, bill passage, vetoes, courts, investigations, impeachment. Illegal routes (rigging, coup attempts) are possible, need many real participants who can refuse or talk, and usually carry severe consequences in this setting.

STEP 14 - Depth and legacy
Far more events and content, national and personal crises, NPC lives that advance without me, continue as a child or heir, searchable life history.

STEP 15 - Finish and release
Auto-play at least 1,000 lives to find crashes, dead ends and unrealistic outcomes; balance; performance with long saves; accessibility; tutorial; icons; Capacitor packaging for Android and iOS. List what I must do myself for app store accounts and fees.
