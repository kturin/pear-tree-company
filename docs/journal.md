# Design journal

How the game came to be what it is, and why. This is the public version. It has summaries and no conversations.

- **The author** is the person whose game this is. The author decides what the game is.
- **Claude**, **Codex** and **Hermes** are AI assistants. What they decided alone is marked, and can be changed at any time.
- Entries are in the order in which things happened. Points that belong together stand in one place.
- Current rules: [game.hlpc](game.hlpc). Current ideas: [concept.md](concept.md). Open questions: [plan.md](plan.md).

**What belongs in here:** what was discussed, what was decided, who decided it, why, and what was learned. **What does not:** quotes from conversations, names or
contact details of real people, times of day, accounts, file paths, installed software or anything else about somebody's computer.

## 1. From a brief to a concept

**Discussed.** A turn-based tactics game on a square grid, seen from above at an angle. A small team, several factions that may also fight each other, a fictional world like Europe around 1500, and
people with a rare talent for moving things without touching them. How little technology it needs, and how to write the rules down before writing any code.

| Decided | By | Why |
|---|---|---|
| Kinetics obey the conservation of energy and have the power of an athlete | Author | A believable pseudo-science is more interesting than magic. It makes them weak at brute force and excellent at setting things off |
| Actions send out hits, pushes, heat and noise, and things react | Claude, accepted | Complexity should come from reactions and not from long lists of special cases |
| The look of sprite games from around the year 2000 | Author | Taste, and it suits flat pictures |
| Minimal open technology, no large engine | Author | An experiment should stay small |
| TypeScript and Canvas in the browser | Claude, accepted | No dependencies at run time, and quick to try |
| Rules in HLPC, ideas in plain text | Author | Intent should be precise where it matters and open where it does not |

**Learned.** The first draft only looked like HLPC. It was rewritten against the specification.

## 2. The first rules

**Discussed.** How much chance the game can bear, whether death is final, how classes work, and what kinetics must never be able to do.

| Decided | By | Why |
|---|---|---|
| Chance changes how much happens, never what happens, and never turns an action against whoever does it | Author | Some mess is fun. Punishment by dice is not |
| Death is permanent for now | Author | The final answer depends on the story |
| Three pure and three combined classes. Simple skills are open to everybody | Author | Variety without long lists |
| Real time only for walking and talking | Author | Fights and riddles need turns |
| Every push has a push back, and big movements need something to hold on to | Claude, accepted by the author | It makes the surroundings matter |
| Reaching inside a living body is possible in the story, but no skill | Author | An outright ban was proposed. A rare and harmful exception leaves room for a story |

## 3. Changing sides, and a catalogue of surroundings

**Discussed.** Fights with three sides, betrayal in the middle of a fight, and which parts of the surroundings are worth having: cover, water, dust, oil, powder, stones, height, flour, bells,
flywheels, animals and gliders.

| Decided | By | Why |
|---|---|---|
| Factions and single people can change sides, between actions and driven by the mission | Author | It gives the story something to work with, and results stay predictable |
| The surroundings are a catalogue. A map uses only what suits it | Author | Not every idea belongs on every map |
| Taking hold of a thing needs an allied pair of eyes. Sending it somewhere does not | Author | Spotters, smoke and betrayal become important |
| Very fine work, such as a spark, needs the kinetic's own clear view | Claude, approved by the author | Reaching powder out of sight becomes a small puzzle |
| Machines in the spirit of Leonardo exist, made possible by kinetics | Author | Flavour, and new ways to move |

**Learned.** Following one imagined trick through the rules, a candle thrown over a wall, found three gaps that reading had not.

## 4. Fights on paper, and three bars

**Discussed.** Several fights were played on paper by Claude, who moved all sides. Afterwards the author and Claude went through what had felt wrong.

| Decided | By | Why |
|---|---|---|
| Health, stamina and concentration replace action points. Unused points carry over | Author | Reactions need something to be paid with |
| Whoever lacks stamina for a kinetic action pays with health | Author | A desperate choice, never a surprise |
| Every bar starts at 100. A turn is two shots, or one shot and a short walk | Author | Easy to read, and a clear feeling to tune towards |
| Moving costs ten times more stamina than concentration | Author | Legs work, the mind hardly does |
| Fuses burn for two rounds, and throwing a grenade back costs concentration | Author and Claude | Otherwise nobody could respond to one |
| Powder kegs stay as strong as they are, and rare | Author | The explosion was the best moment of the fight |
| Height affects sight and physics, never harm. Cover shortens sight and weakens hits | Author | Consistent, and close to what people expect |
| Attackers and surprised people start without savings | Claude, after a simulation | A full bar decided fights before the other side could act. A harsher penalty made even fights hopeless |
| Fun beats realism, up to the limit of the believable | Author | A rule for every later argument |

## 5. Four scenarios and a world

**Discussed.** Four paper scenarios, one of them a riddle without enemies. A story primer, written by Codex after a brief by the author: a loose empire, a war over unpaid wages, and five people who
want to run a winter ferry.

| Decided | By | Why |
|---|---|---|
| People who change sides late still get their turn in the same round | Claude, approved by the author | The betrayal had come too late to matter |
| Reading a structure gives one fact at a time, at a rising cost | Claude, approved by the author | One lucky look had solved the riddle |
| Names, places and motives of the primer are used | Author | A shared ground for maps and texts |

**Kept out of here on purpose.** The solutions of the riddle, so that people can still try it.

## 6. Three separate drafts

**Discussed.** How three assistants could each build a playable draft without copying each other.

| Decided | By | Why |
|---|---|---|
| Separate folders, one shared brief, no looking at each other's code | Author | Three independent answers are worth more than one |
| Concept, rules, story and setting change only with the author's consent. Numbers may be tuned freely, and large ideas are proposals | Author | The author decides what the game is, and work can still go on without waiting |
| Rules for all assistants are kept in one file | Claude | Nobody has to repeat them |

**Learned.** Reading the brief like a newcomer found a contradiction before anybody started.
