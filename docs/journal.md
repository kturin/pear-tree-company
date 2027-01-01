# Design journal

How the game came to be what it is, and why. This is the public version. It has summaries and no conversations.

- **The author** is the person whose game this is. The author decides what the game is.
- **Claude**, **Codex** and **Hermes** are AI assistants. What they decided alone is marked, and can be changed at any time.
- Entries are in the order in which things happened. Points that belong together stand in one place.
- Current rules: [intent/game.hlpc](intent/game.hlpc) and the modules in [intent/](intent/). Current ideas: [concept.md](concept.md). Open questions: [plan.md](plan.md).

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

## 7. The first playable draft

**Discussed.** The first pictures looked like a board floating in empty space. Later, what the surroundings do to each other without anybody's help.

| Decided | By | Why |
|---|---|---|
| Bigger maps, and a world that goes on beyond the edge | Author | The place should feel real |
| A game for mouse and keyboard on a desktop screen, and nothing like a mobile game | Author | Dense information is welcome |
| Any order can be tried on anything, also stupid things | Author | Discovery is part of the fun. It became a pillar of the concept |
| Fire starts slowly, runs in chains, burns hay and houses, is put out by water, and always ends | Author, details by Claude | Everybody gets a turn to respond, and the place can still ruin itself |
| Fire must not become the main topic. There are other dangers, and weather | Author | Variety |

**Learned.** Running straight for the gate won every simulated fight, so the gate is barred now.

## 8. A market, an inn and a river

**Discussed.** Playing without violence, frightened bystanders, riddles that are deadly, and rescuing people with kinetics.

| Decided | By | Why |
|---|---|---|
| Playing without violence is a real option | Author | A different kind of satisfaction |
| Bystanders can die. What that costs belongs to the story, later | Author | It should matter, but not as a score on one map |
| Moving people out of danger with kinetics is even better than carrying them | Author | It is what this game can do and others cannot |
| Invented people get short backstories | Author | Threads may grow into a story |
| On ice, whoever pushes slides the other way, and only the place where a slide ends has to bear the weight | Claude, on trial | It turns the oldest experiment of the setting into a way to save people |

## 9. The camp, and what people carry

| Decided | By | Why |
|---|---|---|
| One to five companions from a pool for each mission. Limits for the size of a team only warn | Author | Room to experiment |
| Ten places in a bag, filled in the camp. Weapons, bolts and stones count | Author | Three places were tried first and were too few |
| Items make things possible and never change numbers | Author | No role-playing equipment |
| The right item helps, but never makes a job trivial | Author | Even a sensible player should sometimes lose |
| Changing weapons and swapping cost mostly concentration, and whoever starts a swap pays | Author | It is a matter of attention |

**Learned.** A computer player who knows the solution says nothing about difficulty. One who plans ahead with limited knowledge does.

## 10. Does it make sense?

**Discussed.** Pictures and behaviour that made no sense, such as boats tied to nothing and guards who let people run past them. Labels that sounded odd.

| Decided | By | Why |
|---|---|---|
| Everything has to make sense, logically and in the setting. Obvious problems are repaired at once | Author | One wrong detail breaks the belief in all others |
| No leading by the hand. The game shows prices, walking range and what just happened. It does not predict the outcome of an order, and does not tell players what they did wrong | Author | A prediction takes the experiment away, and people learn by themselves. An earlier rule had allowed predictions |
| Plain words, and short dry answers to pointless actions | Author | The humour should be quick |

## 11. Voices, noise, machines and a look

**Discussed.** Comments in balloons, sound, reactions of animals and crowds, a menu under the right button, and which of the art libraries by Codex and Hermes to use.

| Decided | By | Why |
|---|---|---|
| People comment on what happens, in balloons, fitting what triggered it | Author | They should feel like people |
| Animals flee from noise, everybody flees from fire, and unarmed people panic at gunshots | Author | The surroundings and the people react to each other |
| At most two of the machines in the spirit of Leonardo for each mission, and now and then a cannon | Author | Flavour with a purpose |
| A right click lists everything that can be done, and names what cannot be done and why | Author | Freedom has to be easy to reach |
| The look of old paper and red leather, with colourful icons and no coloured outlines | Author, from several variants | It is the easiest to read. Outlines were tried and looked busy |
| Painted portraits and icons by Codex, map figures by Claude | Author | Each does what it is better at. Advice is weighed and not simply followed |
| Figures with large heads | Author, from several variants | People can be told apart |
| Music for camp, travel and fight, changing with what the team perceives | Claude, with music from the author | Music must not give away what nobody has noticed |

## 12. Clear basics, hidden depth

**Discussed.** Games played by hand, by the author and by several AI models. Weaker models were useful testers for clarity, because they stumbled where a newcomer might. The author could not find out how to load a cannon, and could wait on a
river bank for many rounds without any consequence.

| Decided | By | Why |
|---|---|---|
| Simple base mechanics are explained plainly. Combinations are left to be discovered, and never mentioned | Author | Confusion about basics is no puzzle |
| A tutorial that explains by telling and by doing | Author | One thing at a time, and every step can be skipped |
| Every click gets an answer, and prices always stand in the same order | Claude, approved by the author | Silence looks like a fault |
| A goal is a complete little story in steps, and every way out is visible and has a name | Author | It was unclear when a mission was over, and how to leave |
| Mission texts read like a page out of a book, with place, date and circumstance | Author | The old ones were dry and unclear |
| Every mission pushes the player on: a warning, then a lasting price, then it is too late | Author | A world that waits feels dead |
| One mission has to be fought. A campaign mixes four kinds, from necessary violence to none at all | Author | Contrast gives the peaceful ways their value |
| Lethal is easier. Non-lethal is more satisfying and will give more experience | Author | A reason to try the harder way |
| A whistle calls people and scares nobody. Animals and the ferry mind it like a shot | Author | That is what a whistle is for |

**Built from it by Claude.** A tutorial in the yard of a weigh house, a night in a lodging house that has to be defended, a patient who gets worse, and a boat that is towed away.

**Learned from blind test games.** One has to stand beside a thing to use it, and nobody had said so. A long walk let rounds go by in silence. One refusal hid the real limit. All of it is repaired.

## 13. One draft is chosen, and the project is tidied

**Discussed.** Which of the three drafts goes on, who does what from now on, and how to keep a record without publishing private conversations.

| Decided | By | Why |
|---|---|---|
| Claude's implementation is the one that goes on. The other two drafts are no longer tracked | Author | One game needs one code base |
| Claude writes software, makes models, tests and coordinates. Codex makes images and interface art, and writes snippets of story | Author | The strengths shown so far |
| The rules are split into HLPC modules, extended, with nothing removed | Author | One long file had become hard to read |
| Sources, needed assets, and everything else are kept apart. The last group stays out of version control | Author | A copy of the project should contain what it needs, and no more |
| One folder for the game. Documents are sorted into intent, story and the game itself. Art libraries, music sources and past drafts lie in a private folder | Author, names by Claude | Every folder should say what is in it |
| Two journals: a complete one that stays private, and this one | Author | Both have a use, and only one of them can be shown |

## 14. Licences

**Discussed.** Which licences fit a project that is code, art, story and music at the same time, and what they can mean for parts that were made with AI models. The music began as the author's own whistling,
humming, drumming and guitar, and an AI music service turned the recordings into finished songs. Claude read the terms of the service.

| Decided | By | Why |
|---|---|---|
| MIT for the software | Author, from a choice between permissive licences | Short, well known, and the language of the rules uses it as well |
| CC BY 4.0 for art, setting, story, rules and the words that players read | Author | Free to use, with credit. Creative Commons does not recommend its licences for software, so the two are kept apart |
| The music comes with the game, with all rights reserved | Author, after first choosing CC BY 4.0 | The service sets limits that CC BY would not pass on, and CC BY cannot be taken back. The music can still be opened up later |
| The credit for the music names the author as composer, and the service as well | Author | It should be plain how the music was made |

**Learned.** Texts that stand inside program files need to be named, or nobody knows which licence they fall under. Converting the songs had removed the note about how they were made. It is back, and such notes have to
survive every conversion.

## 15. What counts as true

**Discussed.** Nearly all story texts were written by AI models so far. The human input is the explanation of the concept, a short brief for the world, and the decisions in this journal.

| Decided | By | Why |
|---|---|---|
| Generated story texts are stubs, and are marked as such in documents and code, not in the game | Author | They are placeholders and inspiration, not a source of truth |
| Human decisions rank above everything generated | Author | The story should belong to a person |
| If the project goes on, human writing replaces the stubs step by step | Author | The story was meant to be mostly human-written from the start |

## 16. One way to walk, and who comes along

**Discussed.** Running cost more than walking and gave nothing in return. The mission texts had people talking who had stayed in the camp. The game was called after its first map.

| Decided | By | Why |
|---|---|---|
| Running and walking are one action, and a way costs the same in one order or in several | Author | Two actions that do the same are one too many. Something better, such as a dash, may come later |
| Nobody walks more than 18 tiles in one turn | Claude, after measuring | That was as far as running had got anybody. Without a limit, a computer player rushed through the first map |
| Whoever speaks in the text of a mission has to come along. The player chooses the others | Author | A story should not contradict the team that was chosen |
| The working name is The Pear Tree Company | Author | It fits all missions. A final name is still open |

## 17. Winning without killing

**Discussed.** The weapons are too much alike, and a fight could only be won by wounding everybody. How each weapon could do something that no other does, and how people could be knocked out and tied up instead.

| Decided | By | Why |
|---|---|---|
| A knockout is a state of its own: no stamina, no concentration, one missed turn, and no bleeding | Author | It is not a wound, and should not be treated like one |
| Whoever comes round has half of their stamina | Claude, after calculating | Otherwise one blow in every turn would keep somebody out forever |
| A rope ties up whoever is knocked out. It is not used up, and they stay tied until a friend frees them | Author | A clear result for the harder way, and a reason for the others to come and help |
| A cudgel is made for it, and fists can do it slowly | Author, numbers by Claude | Killing stays the faster way |
| Tending a wound needs bandages, which are not used up. Saving a life needs only hands | Author | Packing is a choice, and nobody dies of a forgotten item |
| The target of an order lights up before it is given | Author | Too many stones were bandaged by accident |
| Tooltips say what is special about a weapon or an item, and which actions it makes possible | Author | Differences that nobody knows about are no differences |

**Open.** The other weapons, and whether the other side will use cudgels and ropes as well.

## 18. A front door

**Discussed.** Codex had painted a scene for a main menu and drawn a menu to go with it: a woman moves a crate across the river without touching it. The question was what a menu is for when there is no campaign, nothing to load and nothing to continue.

| Decided | By | Why |
|---|---|---|
| The game begins at a main menu with that painting | Author | It shows at once what the game is about |
| Only Start, Settings and Exit | Author | An entry that does nothing is a broken promise. The settings existed already, but only inside a mission |
| Exit ends the small server as well, and the camp has a way back to the menu | Claude | Leaving should mean leaving |
| The crate, the boat and the water move a little, and so do the cloak and the leaves | Author's idea. Layers by Codex, motion by Claude | It should be felt more than seen |
| It moves for everybody, whatever their system says about motion, and can be switched off in the settings | Author | That is a setting for user interfaces, and this is a game |

**Learned.** A painting does not have to be put together from its layers to move. It is bent by a few pixels, and the layers only say where things end and what is behind them. That way nothing of the original is lost.

## 19. Something that no other weapon does

**Discussed.** Swords, daggers and pikes were the same thing with different numbers. The author wanted every weapon to have a job of its own, and had an idea for each. How to split the one blade into a rapier and a sabre was open.

| Decided | By | Why |
|---|---|---|
| The dagger is cheaper, the pike holds the way, the two-handed sword keeps swinging for stamina, the pistol is a sidearm, and guns hit harder and take longer to load | Author | The choice of a weapon should be a choice of what to do |
| The rapier goes through armour and waits for a blow, the sabre strikes in passing and cuts ropes | Suggested by Claude, taken by the author | One is for a duel, the other for a crowd |
| What a weapon can do comes with the weapon, and needs no skill | Claude | A pike that is picked up from the ground should still be a pike |
| A sweep does not ask whose side somebody is on | Claude | It is a very long sword |
| A gun says on its button whether it is loaded, empty or jammed | Author | It has to be known before the order is given. An interface in which the gunlock itself shows it is an idea for later |
| A braced pike stops one person, and the next one gets through | Suggested by Claude, taken by the author | Otherwise one pikeman would close a street |

**Open.** Whether killing is the easier way now, which other weapons are worth having, and whether the other side should use cudgels and ropes.

## 20. What the experiment is

**Discussed.** Whether this is a project about a game or about HLPC, the language in which its rules are written.

| Decided | By | Why |
|---|---|---|
| It is an experiment in Intent Description Driven Development: what is meant is described, and refined into software step by step | Author | That is the idea behind it, and HLPC is one means to it |
| The work is about building the game with the help of HLPC, and not about using HLPC or judging it | Author | The experiment only says something if the game is meant seriously |
| The intent comes first, and the code follows | Author | This is how HLPC is meant to be used |
| Improvements to HLPC are welcome when the game leads to them | Author | Both should be better in the end |
