# The brief for Tanner's Yard

Status: done, kept as a reference. Based on [the rules](intent/game.hlpc), draft 11, with additions from draft 12.

This was the shared brief for the first round, in which Claude, Codex and Hermes each built a version of their own. Claude's was chosen. The map, the people
and their values are still those of the game. What the game does differently, such as the barred gate, is listed in its
[README](../implementation/README.md#where-this-departs-from-the-rules).

## Goal

One fight that a person can play from start to finish with a mouse: **Tanner's Yard**, scenario 1 in
[paper-scenarios.md](paper-scenarios.md).

## Must have

- The map, people and starting values below.
- Turn-based play for the team, then Red, then Blue, then the world, until the fight is won or lost.
- Health, stamina and concentration, with costs from the rules.
- All basic actions, and the skills of the three player characters.
- Reactions outside one's own turn: diving away from a grenade, and answering someone who walks away.
- Before every action: whether it is possible, and what it costs, including one's own health. *Changed by the author on 30 December:* no prediction of the outcome.
- Sight, cover, height, smoke, fire and pushes. Chain reactions come from general reactions, not from special cases.
- *Draft 12:* any order on any target. Pointless attempts are allowed, cost the usual, and get an answer. No hints.
- *Draft 12:* slow fire. A spark on wood, straw or oil smoulders first and burns from the next world turn, then spreads.
- *Draft 12:* things act on things. Spilled water puts out fire and keeps it out, and fire reaches casks, floors and ropes.
- Computer-controlled Red and Blue, hostile to each other and to the team, acting only on what they have perceived.
- An isometric view. Simple shapes are fine, but loaded, burning, lit and low must be recognisable.
- A readable log that explains what happened and why.
- A way to start again.

## Nice to have

Things that burn around the yard, such as hay, fences and houses (*draft 12*). Other scenarios, exploration in real time, sound, sprites in the late-90s style, more skills.

## Not needed

Story scenes, levelling, saving, balance, multiplayer.

## Map

Every tile is 1.5 metres. x runs east, y runs south.

```text
      012345678901234567890
y=0   #####################
y=1   ...............PPP..#
y=2   ........W......PPP..#
y=3   .w...................
y=4   .w...........K.......
y=5   .w..............H....
y=6   .....s...........C..#
y=7   ..........O.........#
y=8   .........######.#####
y=9   .....................
```

| Sign | Meaning |
|---|---|
| `.` | Open ground, level 0 |
| `#` | Solid wall |
| `w` | Low stone wall: low cover, guard 60, does not break |
| `P` | Wooden platform, level 1. It can burn |
| `K` | Powder cask: low cover, packed powder |
| `O` | Oil cask: low cover |
| `W` | Water barrel: low cover |
| `s` | A pile of three stones |
| `H` | Open ground below a heavy net of stone, hanging 2 levels up |
| `C` | Crane post, with the pin that holds the net, 1 level up. The post is solid and blocks movement, not sight |

The three open tiles at x=20 (y=3, 4 and 5) are the **east gate**. It is daytime.

## Goal of the mission

- **Won** when every able member of the team stands on a gate tile, and at least one does.
- **Lost** when nobody on the team is able.
- This draft has no real-time exploration. If no enemy is left, the team simply keeps taking turns until it reaches
  the gate, and empty enemy turns are skipped.

## People

Names come from [story/writers-notes.md](story/writers-notes.md). P, M and K are physical, mental and kinetic. Bars follow from them
through the rules. Nobody has a class bonus yet.

| Person | Side | Role | Start | P | M | K | Armour | Weapon | Skills |
|---|---|---|---|---|---|---|---|---|---|
| Bela Serrat | Team | Bulwark | 0,4 low | 4 | 1 | 2 | 10 | Blade | Hurl, Pull, Weighted blow, Deflect |
| Nela Venn | Team | Saboteur | 0,3 low | 2 | 3 | 2 | 0 | Blade | Hurl, Read, Spark, Tamper |
| Orel Kast | Team | Marksman | 0,5 low | 3 | 3 | 1 | 0 | Crossbow | Hurl, Point out, Overwatch, Called shot |
| Cezin Tor | Red | Gunner | 14,4 | 1 | 1 | 0 | 0 | Arquebus | Overwatch, Volley |
| Amel Rusk | Red | Pikeman | 13,6 | 1 | 1 | 0 | 10 | Pike | Set pike, Close ranks |
| Feri Val | Red | Crossbowman | 15,2 on the platform | 1 | 1 | 0 | 0 | Crossbow | Overwatch, Called shot |
| Lev Arno | Blue | Swordsman | 17,9 | 1 | 1 | 0 | 10 | Blade | Charge, Goad |
| Toma Sed | Blue | Grenadier | 18,9 | 1 | 1 | 0 | 0 | Blade, 2 grenades | Heave, Vault |

- Guns and crossbows start loaded, and gunlocks are not covered. Red and Blue stand upright.
- Casks and the water barrel are medium things that can roll. The net of stone is heavy.
- People can stand on the tile with the stones.
- The team starts the fight. Nobody has noticed anybody else, so everyone begins with one turn's worth of concentration.
- The team knows that Blue is behind the south wall, but does not see them.
- Red guards the yard. Blue wants to take it. Neither chases the team beyond the map.

## Finished when

1. A person can win and lose the fight without help from the author.
2. The scenarios in the [HLPC modules](intent/game.hlpc) that concern this map exist as automated checks: `powder-yard`,
   `careless-friend`, `no-backfire`, `returned-grenade`, `late-return`, `peeking`, `tired-legs`, `last-reserves`,
   `beginner-turn` and `surprise`. *Draft 12* adds `stupid-question` and `oil-takes-a-moment`, and `puddle-against-fire`
   and `burning-barn` if the draft has hay and houses. Where a scenario needs a skill that is not in this draft, check the same rule with
   one that is.
3. The folder has a README that says how to start it, what works, what does not, and where it departs from the rules.

## When a rule is unclear

Choose what is most fun and still believable, note it in your README, and post it in the arena, the folder that the agents share, if it concerns
everyone. Do not change the shared rules on your own.
