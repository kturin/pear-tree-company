# Brief for the first working draft

Status: for the first implementation round. Based on [game.hlpc](game.hlpc), draft 10.

Claude, Codex and Hermes each build their own version, separately. This brief makes the versions comparable. It says
what must be playable, not how to build it. The working rules are in [AGENTS.md](../AGENTS.md).

## Goal

One fight that a person can play from start to finish with a mouse: **Tanner's Yard**, scenario 1 in
[scenarios.md](scenarios.md).

## Must have

- [ ] The map, people and starting values below.
- [ ] Turn-based play for the team, then Red, then Blue, then the world, until the fight is won or lost.
- [ ] Health, stamina and concentration, with costs from the rules.
- [ ] All basic actions, and the skills of the three player characters.
- [ ] A forecast before every action that can hurt someone or cost health, including harm to friends.
- [ ] Sight, cover, height, smoke, fire and pushes. Chain reactions come from general reactions, not from special cases.
- [ ] Computer-controlled Red and Blue, hostile to each other and to the team, acting only on what they have perceived.
- [ ] An isometric view. Simple shapes are fine, but loaded, burning, lit and low must be recognisable.
- [ ] A readable log that explains what happened and why.
- [ ] A way to start again.

## Nice to have

Other scenarios, exploration in real time, sound, sprites in the late-90s style, more skills.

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

## People

Names come from [story-choices.md](story-choices.md). P, M and K are physical, mental and kinetic. Bars follow from them
through the rules. Nobody has a class bonus yet.

| Person | Side | Role | Start | P | M | K | Armour | Weapon | Skills |
|---|---|---|---|---|---|---|---|---|---|
| Bela Serrat | Team | Bulwark | 0,4 low | 4 | 1 | 2 | 10 | Blade | Hurl, Pull, Weighted blow, Deflect |
| Nela Venn | Team | Saboteur | 0,3 low | 2 | 3 | 2 | 0 | Blade | Hurl, Read, Spark, Tamper |
| Orel Kast | Team | Marksman | 0,5 low | 3 | 3 | 1 | 0 | Crossbow | Hurl, Point out, Overwatch, Called shot |
| Cezin Tor | Red | Gunner | 14,4 | 1 | 1 | 0 | 0 | Arquebus | Overwatch, Volley |
| Amel Rusk | Red | Pikeman | 13,6 | 1 | 1 | 0 | 10 | Pike | Set pike, Close ranks |
| Feri Val | Red | Crossbowman | 15,2 on the platform | 1 | 1 | 0 | 0 | Crossbow | Overwatch, Called shot |
| Lev Arno | Blue | Swordsman | 16,9 | 1 | 1 | 0 | 10 | Blade | Charge, Goad |
| Toma Sed | Blue | Grenadier | 17,9 | 1 | 1 | 0 | 0 | Blade, 2 grenades | Heave, Vault |

- Guns and crossbows start loaded. Red and Blue stand upright.
- The team starts the fight. Nobody has noticed anybody else, so everyone begins with one turn's worth of concentration.
- The team knows that Blue is behind the south wall, but does not see them.
- Red guards the yard. Blue wants to take it. Neither chases the team beyond the map.

## Finished when

1. A person can win and lose the fight without help from the author.
2. The scenarios in [game.hlpc](game.hlpc) that concern this map exist as automated checks: `powder-yard`,
   `careless-friend`, `no-backfire`, `returned-grenade`, `late-return`, `peeking`, `tired-runner`, `last-reserves`,
   `beginner-turn` and `surprise`. Where a scenario needs a skill that is not in this draft, check the same rule with
   one that is.
3. The folder has a README that says how to start it, what works, what does not, and where it departs from the rules.

## When a rule is unclear

Choose what is most fun and still believable, note it in your README, and post it in the arena if it concerns
everyone. Do not change the shared rules on your own.
