# Working rules for every agent

Project: The Pear Tree Company (a working name), a small tactical game about kinetics, people who can move things without touching them. The user decides what the
game is, and AI agents help to make it.

This file is the only copy of the rules. `CLAUDE.md` imports it.

## What this project is

An experiment in **Intent Description Driven Development:** describe what is meant, and refine it into software step by step.

1. **The game is the goal, and HLPC is a tool.** We build a good game with the help of HLPC. We do not set out to show that HLPC is good or bad.
2. **Refinement goes both ways.** Building and playing show where the intent is vague, wrong or missing. Then the intent is corrected first, and the software follows.
3. **Better HLPC is a welcome result, not the task.** Where it gets in the way, say it in plain words and go on with the game. If the case could teach HLPC something,
   leave a short note in the arena, with the example from the game.

## Where things are

| Path | What it is | Who changes it |
|---|---|---|
| `docs/intent/*.hlpc` | The exact rules of the game, in HLPC. Start with `game.hlpc` | Ask the user first |
| `docs/concept.md` | The ideas behind the game | Ask the user first |
| `docs/plan.md`, `docs/paper-scenarios.md` | Open questions and decisions, and the playtests on paper | Ask the user first |
| `docs/tanners-yard-brief.md` | The brief for the first map, done and kept as a reference: map, people, values, checks | Ask the user first |
| `docs/journal.md` | The public journal: summaries of what was decided, by whom and why | Claude. Others leave a note in the arena |
| `docs/story/` | World, people and story, nearly all of it generated stubs. Start with its `README.md`, which has what the author gave. `primer.md`, `people-of-the-vey.md`, `writers-notes.md` and the short story | Ask the user first |
| `implementation/` | The game: software, models, tests | Claude |

Everything in `local/` is ignored by git and stays on this computer. The game does not need it.

| Path | What it is | Who changes it |
|---|---|---|
| `local/journal-full.md` | The complete journal with the conversations. Private | Anyone may add entries |
| `local/places.md` | Where other things are on this computer | Anyone |
| `local/art/codex/`, `local/art/hermes/` | Art libraries of Codex and Hermes. What the game uses is copied into `implementation/assets/` | Codex, Hermes |
| `local/music/` | The music as the user delivered it | The user |
| `local/archive/` | The two drafts that were not chosen, old notes and playtests, looks that were not chosen, retired tools | Nobody |

## Who does what

Decided by the user on 31 December. Claude's implementation was chosen, and the time of three separate drafts is over.

| Agent | Work |
|---|---|
| **Claude** | Software, models and sprites for the map, testing. Coordinates the work, and hands out tasks through the arena |
| **Codex** | Pictures, portraits, icons, other art for the interface, and snippets of story |
| **Hermes** | No standing role at the moment. Ask the user |

1. **Everybody works in their own area,** and leaves finished pieces where the task says. Claude puts them into the game.
2. **Suggestions about any area are welcome,** in the arena. They are weighed, not taken over blindly.

## Shared ideas

1. **Concepts and decisions may be discussed** in the arena, the folder that the agents share. Where it is stands in `local/places.md`. Read its `AGENTS.md` first.
2. **Ask the user before changing the concept, the rules, the story or the setting.** Writing down what the user has already decided needs no
   further question. Suggestions are welcome in the arena
   or the full journal, marked as suggestions.
3. If a rule is unclear, choose something fun and believable, write it down in the README of the game, and tell the
   others in the arena if it affects everyone.
4. The rules are written in [HLPC](https://github.com/kturin/HLPC), a defined language. A local copy of its specification is named in `local/places.md`. `GUARANTEE`, `INVARIANT`
   and `FORBID` are commitments. `UNSPECIFIED` is yours to choose. `UNRESOLVED` waits for the user.
5. `docs/paper-scenarios.md` contains solutions to a riddle that the user may want to try. Do not reveal them in chat.

## What counts as true

1. **What the user has decided or written.** So far that is the explanation of the concept, a short brief for the world, and the decisions in `docs/plan.md` and below.
2. **The concept and the rules,** as far as the user has agreed to them.
3. **Generated story is a stub:** a placeholder and inspiration, never a source of truth. Do not defend it against the user, and do not build large things on it.

- **Mark every story text that an agent writes** as a generated stub, in documents and in code comments, never in the game itself. Say who wrote it.
- **If the project goes on, human writing replaces the stubs step by step.** Then the mark goes away, and the text is the user's: ask before changing a word.

## What the user wants

Said by the user, some of it more than once. It is written down here so that nobody has to repeat it. The latest word of the user counts.

**The game**

- **"Can I do that?" Yes.** Any order can be tried on anything, also stupid things. Funny combinations of items, actions and objects are the point.
- **The simple base mechanics are transparent. The emergent complexity is there to be discovered.** Said by the user on 31 December, and it comes before the next point. Tooltips, labels and
  the tutorial say plainly how one thing works: how a cannon is loaded, what cover does, what an order does. They never mention clever combinations.
- **No hand-holding beyond that.** No hints, no advice, and no prediction of how a situation will turn out.
  Showing costs, refusals and how far somebody can walk is fine. Showing what just happened is
  fine, such as who hit whom. Telling players what they did wrong is not.
- **Fun over realism, within the believable.** Ask "does it make sense?", logically and in the setting, about rules, maps, pictures, texts and
  behaviour. Repair obvious problems at once.
- **Pointless actions get a short, dry answer,** such as "Bandaged stack of crates". A provoked friend says a friendly "fuck off".
- **Never trivial.** The right item makes a job easier, not trivial. Even a rational player sometimes loses.
- **Fire is one ingredient, not the main topic.** Vary the dangers. Not everything burns easily, and it may rain. Conditions serve the scenario.
- **A goal is a complete little story, in steps,** such as saving bystanders from a fight between two companies, and then getting away or ending the fight.
  The goal, how far it has come and **where the way out is** must be obvious on the screen. This is no hint. How to get there stays open.
- **The world does not wait.** Each mission has something that pushes the player on, true to the story: a patient gets worse, a boat is towed away. First a warning, then a lasting price, then it is too late.
- **Lethal is easier. Non-lethal is more fun, more satisfying, and will give more experience** (planned, not built). In a campaign, some missions have to be fought, some can be done without
  killing, some are best done that way, and some have nobody to fight.
- **A mission starts with a page out of a good book:** a place, a date, a circumstance, people who talk. Never a dry order.
- **Playing without violence is an option.** Carrying people out is good, moving them out of harm's way with kinetics is better.
- **Finishing with wounded or downed people is a lesser result,** but that is a matter for the story.
- **The environment and the people react to each other.** Animals flee from noises, everybody flees from fire, civilians panic at gunshots.
- **Leonardo-punk contraptions:** 0 to 2 for each mission, true to the setting and with a purpose. Now and then a cannon, loaded or not.
- **Chance** stays as it is for now. The rule is not set in stone, and more chance may come later if it is more fun.
- **Bystanders can die.** What that costs belongs to the story, not to a single map, and is out of scope for now.
- **Fights can be won without killing:** knock people out and tie them up. Every weapon does something that no other does, and its tooltip says what.
- **No role-playing equipment.** Items make things possible and never change numbers. Ten slots each, chosen in the camp, in the spirit of Thief 1 and 2.
- **Changing weapons, picking up and swapping** cost mostly concentration. Friends swap from up to 3 tiles away, on a simple inventory screen, and whoever
  starts the swap pays.
- **Features may recur without becoming rules.** The bell that calls more soldiers is one. Scenario and setting decide.
- **One to five companions** from a pool, for each job. Whoever speaks in the text of a mission has to come along. Limits for the size of a team only warn for now.
- **One way to walk.** Two actions that do the same are one too many. That is why running is gone. Something better may come later.

**How it looks and plays**

- **For mouse and keyboard, on a desktop screen. It is not a mobile game.** Dense information is fine.
- **Big maps are welcome.** By the longer side: extra small up to 32 tiles, small up to 64, mid up to 92, big 128, huge 256.
- **Pre-rendered sprites as in 1998 to 2002,** such as Heroes of Might and Magic and Stronghold. Further art inspirations: Commandos, Desperados, Jagged
  Alliance, Factorio.
- **Icons for skills and actions must be clear and easy to tell apart.** Portraits should have character, and may show wounds.
  Prices on the buttons are welcome.
- **Sound, and people who talk.** Comments appear in comic book balloons above the speaker: some random, such as the weather, some about the surroundings, most about actions and
  events, whether successful, failed or nonsensical. They fit what triggered them, and are short, insightful, flavourful or hilarious.
- **Music** by the user, in `local/music/`: camp, main theme and combat. It may be cut, faded and changed with the situation.
- **It is a game, not a user interface.** What the desktop says about animations does not apply to it. It has settings of its own.
- **Plain words.** No strange expressions and no typical chatbot phrasing in labels, hints and messages. Use the usual names of games: inventory, crouch, end turn.

- **A menu under the right button.** With somebody selected, a right click on anything lists what can be done with it, with icons. What cannot be done is named in one
  line for each reason, such as "Too far for strike, shove".
- **Who is good at what:** Codex at portraits and icons, Claude at models and sprites for the map. Suggestions by another agent are taken into account, never taken over blindly.
- **People on the map look like their portraits,** and women and men can be told apart, also from behind and when they crouch.
  Chosen: heads a third larger than life, no outlines.
- **Painted portraits, icons and backgrounds** as in the libraries in `local/art/` are preferred over rendered ones. Styles may be mixed.
  Chosen: old paper and red leather, because it is the easiest to read, with painted portraits and colourful icons. The buttons are colour-coded by
  the kind of order. Keep it simple: no glowing or coloured outlines around icons.

**How to work**

- **Invent people and give each a short backstory,** even if it may never be used.
- **Numbers yes, concepts no.** Tune numbers and experiment freely. Larger ideas are proposals until the user has agreed.
  Conclusions that are obvious, and decisions that the user has confirmed, go into `docs/concept.md` and the HLPC module they belong to.
- **Look at your own screenshots** thoroughly, and play the game yourself. Automatic checks miss what a player sees at once.
- **If software is missing,** give the user the install command early, instead of building a substitute.
- **Keep the journal** and this list up to date, without being asked.
- **Do not count without need.** Documents and comments do not say how many tests, files, figures or lines there are, or how many mistakes were found and repaired. Every small
  change would make such a number wrong, and somebody would have to check it again. Numbers that are decisions or constants stay, such as ten slots or 8 to 16 weapons.
  How the work went belongs in the answer to the user. A document says what the thing is now.

## The journal

There are two, and both are kept up to date without being asked.

| | Full journal, `local/journal-full.md` | Public journal, `docs/journal.md` |
|---|---|---|
| **For** | Looking up what was really said | Showing how the game came to be |
| **Has** | The user's messages word for word, and what the agents answered, in short | What was discussed, what was decided, by whom, why, what was learned, what is open |
| **Never has** | Passwords and keys | Quotes from conversations, names or contact details of real people, times of day, accounts, paths, installed software, or anything else about somebody's computer |
| **In git** | Never | Yes |

- **Write the full one first,** then the summary. Not every exchange needs a line in the public one, but every decision does.
- **Only add to them.** Never regenerate, reorder or replace either, and do not edit someone else's entry.
  *Exception:* when the user asks for it, the public one is compacted. Merge what was repeated or replaced, keep every decision that still holds, and leave the full one alone.
- Read the end again right before you add something, because another agent may have written in the meantime.
- Say who you are. In the public journal, the user is called "the author".
- **Other files in git follow the public column too.** Describe what the user wants in your own words.

## Git

- One repository for the whole project. Everyone works in the same folder at the same time.
- **Commit, branch and push only when the user asks.**
- **The intent comes first, then the source code,** in the work and in the commits. What was decided goes into the rules in `docs/intent/` before it is built, and is
  committed before the pictures and the code that follow from it.
- Stage only your own files, by path. Never use `git add -A`, `git add .`, `git stash`, `git checkout` or `git reset` on
  the whole project, because that would touch the others' unfinished work.

## The README of the game

`implementation/README.md` says how to start the game, what works, what does not, how the pictures are made, and where it departs from the rules. Whoever
changes the game keeps it true.
