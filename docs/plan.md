# Plan and open questions

Status: draft 13, for discussion. The first working drafts started from draft 11 and [one brief](tanners-yard-brief.md). Claude's was chosen on 31 December 2026
and is now the game.

Companion files: [concept.md](concept.md), [intent/game.hlpc](intent/game.hlpc) with the other modules in [intent/](intent/) (HLPC v0.2.3), [paper-scenarios.md](paper-scenarios.md) with playtests,
[journal.md](journal.md) with the history of decisions.

## Open questions

Those that depend on the story can wait for the story. Most are also marked `UNRESOLVED` in the [rules](intent/game.hlpc).

**Open since the beginning**

1. **How large may chance be?** Assumed: 20% of the harm or one tile, either way.
2. **Which side effects are fun?** Assumed for now: extra smoke, extra noise, a stumble, a lost hat.
3. **Is diving worth it?** It makes grenades fair, but asks for a decision during someone else's turn.
4. **Should being hurt also cost concentration?** It would make wounds disrupt people, and also make a
   losing side lose faster.
5. *Settled:* the game runs in a browser.

**New in draft 12, to be decided after trying them**

- Does water put out burning oil, or carry it along?
- Do embers, steam, smoke from fires and guns that go off in a fire make fights better, or only messier?
- Is smoke that fills a room fun? The Pear Tree tries it.
- Should wind, firefighting guards and fire as light be tried next?
- Is there a way to get farther or stand firmer in one turn, at a special price, such as a dash or a brace? An idea of the author, for later. Running did nothing
  that walking did not do for less, so it is gone. Nobody walks more than 18 tiles in one turn.
- What do people think of a company that burns their village down? This one touches the story.

**To do, decided by the author, not built yet**

- Tending a wound needs bandages, a new item from the storage of the camp. Today it needs nothing. Open: whether they are used up, how many fill one slot, and
  whether keeping somebody alive who is down needs them as well.
- While a target is chosen, the silhouette of whoever or whatever the action will land on lights up, so that nobody bandages the stone at somebody's feet by accident.

**Weapons and knockouts, from the author, for later. Nothing of this is built**

- *Decided:* somebody who is tied up stays tied until a friend of theirs frees them. Nobody struggles free alone.
- A knockout is a state of its own, apart from being down: no bleeding, stamina and concentration at zero, and the next turn is missed.
- Whoever has a rope in the bag can tie up somebody who is knocked out. The rope is not used up. This allows a rough way to play without killing.
- One weapon should be especially good at knocking people out.
- Every weapon should do something that no other does. Fists also take stamina. The dagger is cheap to use. The blade becomes a rapier and a sabre. The pike reaches two
  tiles and holds the way in front. A two-handed sword can keep swinging at everybody around, for stamina in every turn. A pistol is a sidearm with a slow reload. Guns
  hit harder than crossbows and take more concentration to load. About 8 to 16 weapons in the end.
- *Suggested by Claude:* a cudgel for knockouts, with about 30 stamina for each blow. Whoever wakes up has half their stamina, because otherwise one blow in every turn would
  keep them out forever. The pike stops people and does not shut a tile completely. Tied people count as defeated, and have to be brought out of danger by others.

When this is built:

- *Decided:* the tooltip of every weapon and item, in the camp, in the bag and on the buttons, says what is special about it and which actions it makes possible. As
  everywhere, it says how the thing works by itself, and not which combinations are clever. Today the camp only says what a thing looks like, and the bag adds damage and range.
- *Decided:* Codex is asked for the new icons before the building starts, or at the latest when it does: for each new weapon, the bandages, and new actions and states such as tying up,
  cutting loose, knocked out and tied.

**Proposed by the author, not decided**

- Portraits that show how badly somebody is hurt. The game has a first version.
- Are tools used up, and which other items are there? [concept.md](concept.md) has suggestions. The inventory itself is decided.
- A minimum or maximum team size for some missions. For now it only warns, and the team may set out anyway.
- Bottles, jugs and buckets that can be filled anywhere and thrown. Open: does a burning rag make a bottle of oil a weapon
  for everyone, and how much can a person carry?

**Guidance from the author, 30 December 2026**

- Playing without violence is an option.
- Fire is fine in the scenarios that have been started, but it is not the main topic of the game.
- Fire and enemies are not the only dangers. [concept.md](concept.md) has a list to choose from.
- Not every roof or plank burns easily, and it may rain. Conditions serve the scenario and the gameplay.
- Maps and arenas may be much bigger. The game is played with mouse and keyboard, not on a phone.
- Names for sizes, by the length of a side in tiles: extra small up to 32, small up to 64, mid up to 92, big 128, huge 256.
- The right item may make a job easier, but never trivial. Even a rational player should sometimes lose.
- The bell in Tanner's Yard stays. It may recur, but scenario and setting decide. It is not a rule.
- Changing weapons costs mostly concentration, and so does picking things up. Friends swap things from up to 3 tiles away. A simple inventory screen.
- Ask "does it make sense?", logically and in the setting, about everything that is shown or happens. Obvious problems are repaired at once.
- Skills and actions need clear icons that cannot be confused. Colours by kind of action are to be tried.
- Ten slots for each person as a start, filled before a mission. Weapons and tools that make things possible, never things that change numbers.

**Can wait**

6. *Settled:* Claude makes the sprites for the map from simple 3D models, and Codex paints portraits, icons and other pictures.
7. Can the game be saved during a fight?

**Depends on the story**

- What is the game called? "The Pear Tree Company" is a working name.

8. Can a member of the player's own team defect?
9. Can players cause side changes themselves, for example by persuasion or bribes?
10. How much accidental harm does an allied faction forgive?
11. Does death stay permanent?
12. Do characters start as a blank slate and choose a class during play? How are levels earned?
13. Is there a rare master who can reach inside living bodies, and what does it cost them?

## Technology

### Chosen: TypeScript and Canvas 2D in the browser

- **No runtime dependencies.** The browser already provides drawing, input, sound and text.
- **No package to install either.** Node removes the types by itself and has a test runner. The TypeScript compiler is only
  needed for checking the types.
- **It fits the art.** Late-90s isometric sprites are flat images drawn back to front, which is
  exactly what Canvas 2D does.
- **Interface text is easy.** This game needs many lists, prices and tooltips, and HTML is
  good at those.
- **Quick to try.** Save, refresh, play. Sharing a build is sharing a link.

| Option | For | Against |
|---|---|---|
| **TypeScript + Canvas 2D** | Everything above | Desktop version needs a wrapper later. Very large scenes could need WebGL |
| **raylib** | Small, open source, native, pleasant to use | Interface and text need more work. Builds per platform |
| **BRUTAL** (C#) | Modular, not a full engine, native | Needs .NET 10 and a Vulkan 1.3 GPU, far more than flat sprites need. MIT-based licence with attribution and logo terms, which some call source-available rather than open source |

The choice is not final in a costly way. The rules and the AI never touch the screen,
so changing how the game is drawn leaves them alone.

## Stages

Each stage answers one question. If the answer is no, we return to the HLPC instead of moving on.

**Where we are, 31 December 2026:** stages 0 to 2 are built, and so is much of 3 and 4, with several missions and finished pictures. Some skills, side changes
and classes are missing. Stage 5 has not begun. Whether it is fun is for the author to say, after playing.

**0. Agree on the draft.**
Settle questions 1-5, revise the HLPC, and play one fight on paper.
*Question: do the rules make sense to the author and to Claude?*

**1. Rules without a screen.**
World, stimuli, cover, basic actions, momentum, forecast. The scenarios at the end of each HLPC module
become the first tests, and each guarantee becomes a test or a named review item.
*Question: do chain reactions come out of the rules without special cases?*

**2. One playable fight, with plain shapes.**
The powder yard map, isometric view, 3 characters, 2 enemy factions, 1 neutral group, simple AI.
These skills, chosen to interact as much as possible:
Hurl, Pull, Swing, Spark, Tamper, Deflect, Point out, Overwatch.
A handful of elements from the catalogue, for example height, water, oil and powder casks, loose
stones and one hanging load. The rest waits for maps that suit it.
*Question: is it fun without art, story or progression?* This is the most important one.

**3. More of what worked.**
Remaining skills and enemies, a second and third map, 5-person team, tuned AI caution.
*Question: do different teams solve the same map differently?*

**4. Look.**
One character, one enemy and one tile set in the final style, with the whole path from model to game.
*Question: can we afford this style?*

**5. Real-time mode, growth and story hooks.**
Exploration, switching to and from combat, levelling, saving, dialogue support for the writer.
*Question: is there a game around the fights?*

## How we refine the draft

- The author reacts, and Claude revises the files. The files always hold the current version.
- When a question is settled, it moves from the list above to the decision log below.
- The rules follow the [HLPC repository](https://github.com/kturin/HLPC) at commit 0a36070. `GUARANTEE`, `INVARIANT` and `FORBID` are
  commitments, `UNSPECIFIED` is left to the implementer, and `UNRESOLVED` waits for a decision.
- New rules must name the pillar they serve (see concept.md). When something is added, we look for
  something to remove.

## Decision log

| Decision | Source |
|---|---|
| Square grid, isometric view, turn-based combat, real-time outside it | The author's brief |
| Team of up to 5, several factions that can also fight each other | The author's brief |
| Up to 6 specialised skills at the start, at most 12 per class. Regular enemies 2-6 | The author's brief |
| Human-only fictional world based on 15th-16th century Europe, firearms included | The author's brief |
| Kinetics obey energy conservation, with the power of a real athlete | The author's brief |
| Single-player first, fun over balance | The author's brief |
| Story mostly human-written, and not part of the experiment yet | The author's brief |
| Late-90s isometric sprite look (Heroes of Might and Magic, first Stronghold) | The author's brief |
| Minimal, open source technology, no large engine | The author's brief |
| Outcomes are predictable. Chance affects only size and small side effects, and never backfires | Author, draft 2 |
| Chance never decides what breaks, burns or goes over an edge. Followed for now, not set in stone | Author, draft 13 |
| Animals, crowds and soldiers react to noise and fire, whoever causes it | Author, draft 13 |
| 0 to 2 contraptions in a mission, cannons now and then | Author, draft 13 |
| The game may use the art libraries of Codex and Hermes | Author, draft 13 |
| Claude's implementation goes on, and the two other drafts do not | Author, draft 13 |
| Running and walking are one action. A way costs the same in one order or in several | Author, draft 13. The limit of 18 tiles in one turn is from Claude, after measuring |
| Whoever speaks in the text of a mission has to come along. The player chooses the others | Author, draft 13 |
| "The Pear Tree Company" is the working name | Author, draft 13 |
| Tied people stay tied until a friend frees them. Not built yet | Author, draft 13 |
| MIT for software, CC BY 4.0 for art, setting, story and rules. The music keeps all rights reserved | Author, draft 13 |
| The game does not predict the outcome of an action for the player. Costs and walking range are shown | Author, draft 12. Replaces the forecast on screen |
| Whoever starts a swap pays | Author, draft 12 |
| Finishing with wounded or downed people is a lesser result, for the story to deal with | Author, draft 12 |
| Showing what just happened is fine. Telling players what they did wrong is not | Author, draft 12 |
| Death is permanent for now | Author, draft 2 |
| Three pure and three combined classes. Simple skills are open to everyone | Author, draft 2 |
| Real time only for walking and talking. Combat, and possibly puzzles, in turns | Author, draft 2 |
| Momentum is conserved. Big kinetic movement needs something to hold on to | Suggested by Claude, approved by the author, draft 2 |
| Reaching inside a living body is possible but extremely hard and harmful, so it is no skill | Author, draft 2. Replaces a complete ban by Claude |
| The rules are written in formal HLPC, replacing the earlier pseudocode | Author, draft 2 |
| Factions and individuals can change sides during a fight, driven by the story | Author, draft 3 |
| The environment is a catalogue. Each map uses only what suits it | Author, draft 4 |
| Gripping a thing needs an allied pair of eyes. Sending it somewhere does not | Author, draft 4 |
| Machines such as hang gliders exist, made possible by kinetics | Author, draft 4 |
| Spark and Tamper need the kinetic's own line of sight | Suggested by Claude, approved by the author, draft 5 |
| Three bars, health, stamina and concentration, replace actions and effort | Author, draft 6 |
| Class bonuses to bars never exceed 100% of the base | Author, draft 6 |
| Overcharge: kinetics may pay missing stamina with health | Author, draft 6 |
| Fuses burn for two rounds, and handling them takes extra concentration | Author, draft 6 |
| Kegs stay as strong as they are, but maps use them sparingly | Author, draft 6 |
| Height affects sight, throwing and physics, never attack strength | Author, draft 6 |
| Cover weakens or stops hits and shortens sight. Only solid walls and distance block sight | Author, draft 6 |
| Every bar starts at 100 for a beginner without a class | Author, draft 7 |
| A beginner's turn is two shots, or one shot and up to 5 metres of movement | Author, draft 7 |
| Moving costs about ten stamina for each point of concentration | Author, draft 7 |
| Starting a fight or being surprised costs saved concentration, but not a normal turn | The author asked for it, draft 7. Numbers from simulation |
| Spark may set off grenades and kegs without warning | Author, draft 7 |
| Computer-controlled people avoid powder when they know a kinetic is near, so big stores are rare | Author, draft 7 |
| Fun beats realism, up to the limit of the believable | Author, draft 7 |
| Environmental riddles are played in turns, can threaten the team, and have several solutions | Author, draft 8 |
| Traitors who have not acted yet take their turn at the end of the same round | Suggested by Claude, approved by the author, draft 9 |
| Read gives one fact about a structure at a time, at a rising cost | Suggested by Claude, approved by the author, draft 9 |
| "Can I do that?" is a pillar. Discovery is part of the fun, and the game does not lead the player by the hand | Author, draft 12 |
| Any order can be tried on anything, also when it is pointless | Author, draft 12 |
| Sparking oil starts a fire in the next turn, not an explosion, and the fire may spread | Author, draft 12 |
| People who are down can be carried. Moving people out of harm's way with kinetics is even better | Author, draft 12 |
| Bystanders can die. The price for letting too many die belongs to the story, and is not in scope yet | Author, draft 12 |
| Items never change numbers. They enable actions, fill slots, and come from the camp, from finds or from merchants | Author, draft 12 |
| Ten slots for each person as a start. Weapons, bolts and stones fill slots too | Author, draft 12 |
| One to five companions, chosen in the camp for each mission | Author, draft 12 |
| Burning while carrying a bottle of liquor or oil hurts much more | Author, draft 12 |
| A goal is a complete little story in steps, and ways out are visible and named | Author, draft 13 |
| Simple base mechanics are transparent, emergent complexity is there to be discovered | Author, draft 13 |
| Every mission has a pressure from its story: a warning, a lasting price, then too late | Author, draft 13 |
| Lethal is easier, non-lethal is more satisfying and will give more experience | Author, draft 13 |
| A campaign mixes missions that have to be fought, can be or are best done without killing, or have nobody to fight | Author, draft 13 |
| A mission text reads like a page out of a good book, with place, date and circumstance | Author, draft 13 |
| A whistle calls people near and far, and scares nobody. The ox and the ferry mind it like a shot | Author, draft 13 |
| The rules are split into HLPC modules, without dropping anything | Author, draft 13 |
| Generated story texts are stubs and marked as such. Only human decisions are a source of truth, and human writing replaces the stubs over time | Author, draft 13 |
| Claude may keep inventing people, and gives each of them a short backstory | Author, draft 12 |
| Playing without violence is a valid way to play | Author, draft 12 |
| Conditions such as weather and dryness are set by each mission, and serve the gameplay | Author, draft 12 |
| Things act on things: water puts out fire, fire runs in chains, hay and buildings burn | Author, draft 12. Details from Claude |

## Invented to fill gaps

The first paper fight had no rules for these. They are Claude's guesses, free to challenge.

| Topic | Rule |
|---|---|
| Distance | A diagonal step counts as one tile, and so does one level of height |
| Shouts | Carry 15 tiles and are heard by everyone in range |
| Cover | A sack takes 25 from a hit, a cask 30, timber 45 and stone 60. All but stone break in time |
| Deflect | Protects the kinetic's tile and the tiles beside it |
| Tending | Gives back 30 health, once per fight for each person |
| Smoke | A gun fills one tile, an explosion its whole radius, both for 2 rounds |
| Falling loads | 30 per level, half if light, double if heavy |
| People who are down | A further hit costs one of their rounds left, instead of health |
| Noticing | Checked after every action, not only while exploring |
| Attacking someone who leaves | They may answer with a melee attack if they can pay for it |
| End of a fight | At once, when no able hostile is known and no fuse burns. Fallen teammates are then saved |
| Stones | Three to a pile, and they can be used again |
| Hurl | Grips within kinetic reach and hits up to 10 tiles away |
| Matches | Grenadiers and gunners carry one that is glowing |
| Moving | Part of three tiles costs as much as all three. Allies and people who are down can be passed |
| Low | Walking, jumping, heaving and melee need a standing person |
| How long things last | Clouds 2 world turns, fire and wetness 3. Burning things lose 30 toughness per round, because fights last three or four rounds. It was 15 |
| Burning | Hay burns for 2 world turns, a building for 3 and a tree for 4. Living grass does not spread fire |
| Fallen buildings | Low cover where the walls stood, with gaps, and open ground inside |
| Small parts | One for each kind of made thing, listed as `loose-parts` in the rules |
| Supplies | Bolts, shot and gun powder are not counted. Grenades, stones, sacks and casks are |
| Looking | People see in all directions |
| Chance | Every whole percentage from -20 to 20 is equally likely |
| Losing | At the latest when nobody on the team is able |
| Getting down | Jumping down one level is safe. Nobody walks through cover, but Vault crosses low cover |
| Carried powder | Packed away safely until a grenade is lit. A loaded gun with an uncovered lock goes off when sparked: 30 harm to its owner |
| Blasts | Reach the contents of closed containers at once, but do not make people drop their weapons |
| Hits stopped by cover | Do nothing at all, whatever chance says |
| Called shot | Makes someone drop what they hold, cuts a rope, or halves movement until tended |
| Enemy-only skills | Set pike, Close ranks and Volley now have costs and effects |

## Set aside

Cut while rebuilding the skills around six classes. They can return if something else leaves.

- **Curve:** bend an ally's shot around cover.
- **Leap:** mostly replaced by Swing and Pull.
- **Hold fast:** replaced by the general rule about anchoring.
- **Jam and Unpin:** merged into Tamper.

## Tuning evidence

Simulated with a throwaway script that was not kept, and not with game code: 2,500 fights per variant, three against three, each side
with a crossbow, an arquebus and a blade, on a field with random low cover. The soldiers follow very simple
rules and use no skills, kinetics or height, so treat this as a direction, not proof.

| Opening concentration, attacker and defender | Attacker wins | Typical length |
|---|---|---|
| 65 and 100, defender alert | 62% | 5 rounds |
| **65 and 65, defender surprised (chosen)** | **85%** | **5 rounds** |
| 65 and 50 | 92% | 4 rounds |
| 65 and 35 | 98% | 4 rounds |
| 100 and 100, no opening cost | 74% | 4 rounds |

Harm of 25 for a crossbow, 45 for an arquebus and 30 for a blade gave five rounds and about 0.46 people down
in the opening turn. With 30, 55 and 35 it was four rounds and 0.59.
