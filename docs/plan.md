# Plan and open questions

Status: draft 10, for discussion. The first working drafts start from here. See [first-draft.md](first-draft.md).

Companion files: [concept.md](concept.md), [game.hlpc](game.hlpc) (HLPC v0.2.3), [scenarios.md](scenarios.md) with playtests,
[journal.md](journal.md) with the history of decisions.

## Open questions

None of these blocks the next step. Those that depend on the story can wait for the story. They
are also marked `UNRESOLVED` in [game.hlpc](game.hlpc).

**Worth deciding before a prototype**

1. **How large may chance be?** Assumed: 20% of the harm or one tile, either way.
2. **Which side effects are fun?** Assumed for now: extra smoke, extra noise, a stumble, a lost hat.
3. **Is diving worth it?** It makes grenades fair, but asks for a decision during someone else's turn.
4. **Should being hurt also cost concentration?** It would make wounds disrupt people, and also make a
   losing side lose faster.
5. **Where should it run?** Assumed: in a browser. If a native program matters from the start, the
   technology choice changes.

**Can wait**

6. Who makes the sprites, and how? Assumed: simple Blender models rendered to sprites and touched up
   by hand. Drawing everything by hand has more charm, but is far more work per character.
7. Can the game be saved during a fight?

**Depends on the story**

8. Can a member of the player's own team defect?
9. Can players cause side changes themselves, for example by persuasion or bribes?
10. How much accidental harm does an allied faction forgive?
11. Does death stay permanent?
12. Do characters start as a blank slate and choose a class during play? How are levels earned?
13. Is there a rare master who can reach inside living bodies, and what does it cost them?

## Technology

### Recommendation: TypeScript and Canvas 2D in the browser

- **No runtime dependencies.** The browser already provides drawing, input, sound and text.
- **One development dependency or two:** the TypeScript compiler for checking, and possibly esbuild
  for bundling. Tests can use the test runner built into Node.
- **It fits the art.** Late-90s isometric sprites are flat images drawn back to front, which is
  exactly what Canvas 2D does.
- **Interface text is easy.** This game needs many previews, tooltips and explanations, and HTML is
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

**0. Agree on the draft.**
Settle questions 1-5, revise the HLPC, and play one fight on paper.
*Question: do the rules make sense to both of us?*

**1. Rules without a screen.**
World, stimuli, cover, basic actions, momentum, forecast. The scenarios at the end of game.hlpc
become the first tests, and each guarantee becomes a test or a named review item.
*Question: do chain reactions come out of the rules without special cases?*

**2. One playable fight, with plain shapes.**
The powder yard map, isometric view, 3 characters, 2 enemy factions, 1 neutral group, simple AI.
Eight skills, chosen to interact as much as possible:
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

- You react, and I revise the files. The files always hold the current version.
- When a question is settled, it moves from the list above to the decision log below.
- game.hlpc follows the HLPC repository at commit 0a36070. `GUARANTEE`, `INVARIANT` and `FORBID` are
  commitments, `UNSPECIFIED` is left to the implementer, and `UNRESOLVED` waits for a decision.
- New rules must name the pillar they serve (see concept.md). When something is added, we look for
  something to remove.

## Decision log

| Decision | Source |
|---|---|
| Square grid, isometric view, turn-based combat, real-time outside it | Your brief |
| Team of up to 5, several factions that can also fight each other | Your brief |
| Up to 6 specialised skills at the start, at most 12 per class. Regular enemies 2-6 | Your brief |
| Human-only fictional world based on 15th-16th century Europe, firearms included | Your brief |
| Kinetics obey energy conservation, with the power of a real athlete | Your brief |
| Single-player first, fun over balance | Your brief |
| Story mostly human-written, and not part of the experiment yet | Your brief |
| Late-90s isometric sprite look (Heroes of Might and Magic, first Stronghold) | Your brief |
| Minimal, open source technology, no large engine | Your brief |
| Outcomes are predictable. Chance affects only size and small side effects, and never backfires | You, draft 2 |
| Death is permanent for now | You, draft 2 |
| Three pure and three combined classes. Simple skills are open to everyone | You, draft 2 |
| Real time only for walking and talking. Combat, and possibly puzzles, in turns | You, draft 2 |
| Momentum is conserved. Big kinetic movement needs something to hold on to | You, draft 2 |
| Reaching inside a living body is possible but extremely hard and harmful, so it is no skill | You, draft 2 |
| The rules are written in formal HLPC, replacing the earlier pseudocode | You, draft 2 |
| Factions and individuals can change sides during a fight, driven by the story | You, draft 3 |
| The environment is a catalogue. Each map uses only what suits it | You, draft 4 |
| Gripping a thing needs an allied pair of eyes. Sending it somewhere does not | You, draft 4 |
| Machines such as hang gliders exist, made possible by kinetics | You, draft 4 |
| Spark and Tamper need the kinetic's own line of sight | You, draft 5 |
| Three bars, health, stamina and concentration, replace actions and effort | You, draft 6 |
| Class bonuses to bars never exceed 100% of the base | You, draft 6 |
| Overcharge: kinetics may pay missing stamina with health | You, draft 6 |
| Fuses burn for two rounds, and handling them takes extra concentration | You, draft 6 |
| Kegs stay as strong as they are, but maps use them sparingly | You, draft 6 |
| Height affects sight, throwing and physics, never attack strength | You, draft 6 |
| Cover weakens or stops hits and shortens sight. Only solid walls and distance block sight | You, draft 6 |
| Every bar starts at 100 for a beginner without a class | You, draft 7 |
| A beginner's turn is two shots, or one shot and up to 5 metres of movement | You, draft 7 |
| Moving costs about ten stamina for each point of concentration | You, draft 7 |
| Starting a fight or being surprised costs saved concentration, but not a normal turn | You asked for it, draft 7. Numbers from simulation |
| Spark may set off grenades and kegs without warning | You, draft 7 |
| Computer-controlled people avoid powder when they know a kinetic is near, so big stores are rare | You, draft 7 |
| Fun beats realism, up to the limit of the believable | You, draft 7 |
| Environmental riddles are played in turns, can threaten the team, and have several solutions | You, draft 8 |
| Traitors who have not acted yet take their turn at the end of the same round | Suggested by Claude, approved by you, draft 9 |
| Read gives one fact about a structure at a time, at a rising cost | Suggested by Claude, approved by you, draft 9 |

## Invented to fill gaps

The first paper fight had no rules for these. They are my guesses, free to challenge.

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
| Moving | Part of a walk or run costs as much as a whole one. Allies and people who are down can be passed |
| Low | Running, jumping, heaving and melee need a standing person |
| How long things last | Clouds 2 world turns, fire and wetness 3. Burning things lose 15 toughness per round |
| Supplies | Bolts, shot and gun powder are not counted. Grenades, stones, sacks and casks are |
| Looking | People see in all directions |
| Chance | Every whole percentage from -20 to 20 is equally likely |
| Losing | At the latest when nobody on the team is able |
| Enemy-only skills | Set pike, Close ranks and Volley now have costs and effects |

## Set aside

Cut while rebuilding the skills around six classes. They can return if something else leaves.

- **Curve:** bend an ally's shot around cover.
- **Leap:** mostly replaced by Swing and Pull.
- **Hold fast:** replaced by the general rule about anchoring.
- **Jam and Unpin:** merged into Tamper.

## Tuning evidence

Simulated with a throwaway script, not game code: 2,500 fights per variant, three against three, each side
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
