# Concept

Status: draft 9, for discussion. Nothing here is final.

This file explains the ideas. The rules are in [game.hlpc](game.hlpc), which wins if the two disagree.
Open questions and decisions are in [plan.md](plan.md).

## In one paragraph

A turn-based tactical game on a square grid, seen from an isometric view, in a fictional world
that resembles 15th-16th century Europe. You lead up to five people who share a rare talent:
they can move things without touching them. The talent is real but physically modest. A kinetic
has about as much power as an athlete. The battlefield, though, is full of stored energy:
gunpowder, loaded crossbows, hanging loads, fire, height. You win by releasing that energy at
the right moment, and lose by standing next to it at the wrong one.

## Pillars

Any new idea should serve at least one of these. If it serves none, it is cut.

1. **The environment is the strongest weapon.** Everyone can use it, including the enemy.
2. **A kinetic is a trigger, not a bomb.** Small, precise pushes with large consequences.
3. **Few verbs, many outcomes.** Complexity comes from things reacting to each other, not from
   long ability lists.
4. **Carelessness is punished, and visibly so.** When something goes wrong, the player should
   see that the warning was on screen.
5. **Fun over realism, within the believable.** Reality is the inspiration. We bend it whenever that is
   more fun, and stop where a player would no longer believe it.
6. **Fun over balance.** A clever trick that wins a fight outright is a feature. Single-player
   first; any multiplayer would be for fun, not competition.

## Kinetics

### What it is

Some people can add motion to matter, or take it away, at a distance. Heat is motion too, at a
very small scale, so they can also warm and cool things. Nobody considers it magic. It is a rare
trait, like perfect pitch, and it is trained like a sport.

### The rules it obeys

1. **Energy is conserved.** What a kinetic puts into the world comes from their body, or from
   something else they took it from. Cooling one thing means warming another.
2. **The body is the limit.** About 2 kW for a few seconds, which only the best sprinters reach, and
   0.4 kW for a beginner who has to keep going. Going further is possible, but burns the kinetic's own
   health. See Overcharge.
3. **A push pushes back.** Momentum is conserved, so something has to take the opposite push. Open
   ground can take a small one. For anything big, you must hold on to part of the environment.
4. **Someone must see it.** To grip a thing, you or an ally must have it in sight. Range is short.
5. **Smaller is harder, not costlier.** Moving a boulder takes strength. Moving a trigger sear
   takes concentration and training.
6. **Living bodies resist.** Everyone, talented or not, constantly holds a grip on their own body.
   Reaching inside someone is possible in principle, but terribly hard, because the attempt feeds
   back harm to the one who tries. Nobody learns it as a skill. The rare person who has mastered it
   could be a story plot point.

### Moving with kinetics

Pushing, pulling, anchoring and swinging all follow from the third rule:

- **Push or pull something lighter**, and it moves.
- **Push or pull something heavier**, and you move. Pulling on a beam takes you to the beam.
- **Anchor** by holding a post, wall or railing, and you can launch things that would otherwise throw
  you backwards.
- **Swing** from something overhead to cross gaps, walls and people's heads.
- **The anchor feels it too.** A wall does not care. A chandelier may come down.

In an open field a kinetic has nothing to hold and is limited to small movements. Where a fight
happens therefore matters as much as who is in it.

### What that allows, in real numbers

One combat turn is about 5 seconds. **10 points of stamina are about 1 kJ of work**, so a beginner's full
bar of 100 is about 10 kJ.

| Feat | Energy | Verdict |
|---|---|---|
| Heat a pinch of gunpowder (0.1 g) until it ignites | 0.04 kJ | Trivial energy, needs precision |
| Bend a musket ball 5 degrees over 20 m, enough to miss by almost 1 m | 0.02 kJ | Easy, if you are ready for it |
| Throw a 0.5 kg stone at 60 m/s | 0.9 kJ | Easy, and as dangerous as it sounds |
| Shove an adult at 5 m/s | 1 kJ | Easy, but you are pushed back too |
| Drop a 50 kg chandelier 4 m by slipping its pin | about 0 (gravity supplies 2 kJ) | The ideal kinetic move |
| Lift yourself 3 m | 2.4 kJ | Tiring |
| Stop a musket ball dead | 2.4 kJ in 0.05 s | Impossible. Deflect it instead |
| Heat 200 g of steel by 40 degrees | 3.8 kJ | Exhausting, but it makes someone drop a sword |
| Bend a cannonball 5 degrees | 1.7 kJ in 0.07 s, about 26 kW | Impossible. Move |
| Freeze a 1 mm film of water over 1 m² | 334 kJ | Impossible. No ice magic |
| 10 kg powder keg | about 30,000 kJ | What the keg does when you light it |

This is the heart of the design. The physics says that a kinetic is weak at brute force and
excellent at triggering things, which is also the most interesting way to play. For scale, one
kiloton of explosive energy equals over a thousand years of one person's food.

### Consequences for the world

- **Big powder stores are rare, hidden or guarded.** One kinetic is enough to set them off. Soldiers who
  know a kinetic is around keep away from them, and players will learn to do the same.
- Powder is carried in small, covered, separated amounts. 
- Careful soldiers cover their gunlocks. Careless ones die of it. The same applies to the player.
- Big guns beat kinetics. Nobody deflects a cannon.

## Combat in brief

- **Turns go by faction.** Allies, neutrals and rival enemies take their own turns, and enemy
  factions fight each other without waiting for the player.
- **Any two factions can be allied, neutral or hostile**, so a fight can have three or more sides. An
  enemy of your enemy is still an enemy, but a useful one.
- **Sides can change mid-fight.** A mission can turn a faction, or make some of its people defect.
  This happens between actions, never halfway through one, and traitors keep what they know about
  you. If they had not acted yet, they still get their turn before the round ends. The story decides who, when and why.
- **There are no action points.** A character does as much as their stamina and concentration allow.
- **Predictable, with some mess.** You see what an action will do before you commit. Chance changes
  only the size of the effect, by up to 20% or one tile, and adds small side effects such as extra
  smoke or a lost hat. It never decides whether you hit, and never turns an action on its user.
- **Cover weakens hits, and strong enough cover stops them.** A musket still hurts someone behind a
  crate, while a stone wall shrugs it off. Some cover breaks, some does not. A barrel that stops a shot
  has now been shot, and if it holds powder, that matters.
- **Shots do not vanish.** Whatever is in the way gets hit, friends included.
- **Black powder smokes.** Each shot leaves a cloud that blocks sight for a while.
- **Guns are slow to load**, and everyone can see whether one is loaded. A loaded gun is a threat,
  an opportunity and a hazard.

Real time is only for walking, talking and looking around. Fighting uses turns, and so do
riddles that threaten the team, such as a room filling with water. Both use the same map: when a hostile notices you, or you
choose to strike first, time switches to turns with everyone where they stand.

## Three bars

| Bar | What it is for | Grows with |
|---|---|---|
| **Health** | Staying alive | Physical, class, level |
| **Stamina** | Physical actions and kinetics | Physical, class, level |
| **Concentration** | Everything you do, and above all anything quick or precise | Mental, class, level |

A beginner without a class has **100 of each**. Every turn they regain 20 stamina and 65 concentration, and
whatever they do not spend stays in the bar. No bar or regain can ever grow beyond twice its base.

**A turn should feel like this:** a beginner can shoot twice, or shoot once and move up to 5 metres. Saving a
little now makes it possible to do both next time.

- **Moving is work for the legs**, about ten stamina to one concentration.
- **Shooting is work for the mind.** Long shots take more concentration, but are not weaker.
- **Kinetic skills** use both, each in its own proportion. Heave is mostly muscle, Spark almost all mind.
- **Saved concentration is your guard.** It pays for reactions on other people's turns, such as diving away
  from a grenade.

**Starting a fight.** Whoever starts it, and anyone caught by surprise, begins with one turn's worth of
concentration and nothing saved. Anyone who was already alert begins with a full bar. Surprise hurts, but a
surprised soldier can still do something useful.

### Overcharge

A kinetic can spend stamina they do not have. Each missing point costs 1 health, and armour does not
help. The same applies to anything above 100 stamina in one turn. The forecast always shows the price, chance never
changes it, and the action always completes, even if the kinetic then collapses. Running or fighting
on empty is simply refused.

### Grenades

A fuse burns down at the start of its thrower's turns and goes off at the second one, so every side gets
the same time to respond. You can run, kick it away, soak it, cool
its fuse, or throw it back. Handling a burning fuse takes extra concentration, and more when it is
nearly out. If a grenade is thrown back so late that its target gets no turn, they may **dive**, as long
as they saved the stamina and concentration for it. A kinetic with Spark does not have to wait for the
fuse at all, and gives no warning. That takes almost everything they have, and it is meant to be nasty.

## Environment

The place is the arsenal. This is a catalogue to choose from: each map uses the few elements that suit
it, and an element stays only if it passes three tests.

1. It combines with at least three others.
2. Enemies can use it too.
3. You recognise it, and its state, at a glance.

| Group | Elements | What they are for |
|---|---|---|
| **Ground** | High and low ground, water, sand and dust | Things roll and run downhill. From above you see and throw farther, but hit no harder. Water ruins powder and stops fire. Dust blinds |
| **Containers** | Barrels of water, oil or powder, sacks of flour or quicklime | Cover that is also something else. Oil and powder trails are fuses you can draw |
| **Loose things** | Stones, dropped weapons | Ammunition. Disarming someone arms a kinetic |
| **Light and sound** | Lanterns, bells | Snuff a light to hide, though a gunner's match still glows. Ring a bell to draw a crowd |
| **Stored energy** | Hanging loads, counterweights, flywheels, mills, draught animals | Heavy consequences waiting for a small push |
| **Machines** | Hang gliders, sail carts, spring boards, winch lines | Inventions that only make sense in a world with kinetics |

**Wind** is a push on the air. A gust that fills a small room takes about 0.7 kJ, so Nudge can do it.
It moves smoke, dust and flour, leans fire and fills sails. Flour is harmless in its sack, blinding in
the air, and explosive near a flame.

**Flywheels and mills** lend energy. A 100 kg flywheel stores about 6 kJ, which a kinetic can put in
before a fight and take out during it.

**Hang gliders** stay honest. A good glider with a pilot needs about 1 kW to hold its height, so a
master can do it for around five turns, while a novice only stretches a glide. The air takes the
counter-push, which makes gliding one of the few ways to cross open ground. A sail cart cannot be
blown along by its own passenger, for the same reason.

### Sight

- **Only solid walls and distance hide things completely.** In the open and in good light, people see
  24 tiles.
- **Cover, smoke and darkness shorten that distance.** Behind cover you are seen from half as far. You
  can peek around a corner and see out clearly.
- **To take hold of something, someone must see it:** the kinetic, a teammate or an ally. Remembering
  where it was is not enough.
- **To send it somewhere, nobody needs to see the destination.** The forecast then says "unknown", or
  "seen two rounds ago" if you remember what was there. Memory can be out of date.
- **Tiny work needs your own eyes and a clear view.** Cover or a single cloud is enough to prevent it. You cannot ignite powder you do not see. You can light a
  candle and throw it over the wall to where you remember the powder.
- So a friend on a roof is a spotter, a lost spotter hurts, and smoke protects powder.
- If an ally turns on you, you lose their eyes at once.

## Characters

Three attributes, and each one governs one side of kinetics:

| Attribute | In general | For kinetics |
|---|---|---|
| Physical | health, strength | how much energy is available |
| Mental | awareness, command | how small and precise a thing can be gripped |
| Kinetic | strength of the talent | how far it reaches |

### Basic actions (everyone)

| Action | Stamina | Concentration | Notes |
|---|---|---|---|
| Walk | 10 | 1 | Up to 3 tiles, or 4.5 metres |
| Run | 30 | 3 | Up to 6 tiles |
| Crawl | 20 | 2 | Up to 3 tiles while low |
| Jump | 20 | 5 | Over a small gap, or down one level |
| Change stance | 5 | 1 | Standing or low |
| Pick up | 0 | 5 | Anything light. Dropping is free |
| Throw | 10 | 20 | 6 tiles, more from above |
| Melee attack | 20 | 25 | With whatever is held, or bare hands |
| Shoot | 0 | 30 | 10 more for every 2 tiles beyond normal range |
| Reload a crossbow | 10 | 5 | One step |
| Reload an arquebus | 20 | 40 | Two steps, which can be split between turns |
| Shove | 20 | 10 | An adjacent person or object |
| Use | 5 | 20 | Open, light, clear a jam, pull a lever |
| Tend a wound | 5 | 40 | Gives back 30 health, once per fight for each person |

| Weapon | Harm | Range |
|---|---|---|
| Fists | 10 | Adjacent |
| Blade | 30 | Adjacent |
| Pike | 35 | 2 tiles |
| Crossbow | 25 | 10 tiles |
| Arquebus | 45 | 8 tiles |
| Hurled stone | 30 | 10 tiles |
| Grenade | 80 at the centre, 50 beside it | Thrown |
| Powder keg | 130 at the centre, then 100 and 70 | 2 tiles around it |

Chance moves harm by up to 20% either way.

Kinetics have one more basic action. **Nudge** (10 and 10) gives a small push to something in sight, enough to
roll a barrel, slide a bottle or tip a lantern. All player characters have it, so all of them are
kinetics whatever their class.

### Specialised skills

There are 24 for the whole game, in three branches. Simple skills are open to everyone. The rest need
a class. Exact costs and effects are in [game.hlpc](game.hlpc).

| Branch | Simple (everyone) | Advanced (any class with the branch) | Mastery (pure class only) |
|---|---|---|---|
| **Physical** | Charge, Vault | Grapple, Heave | Drill, Turn the blade |
| **Mental** | Read, Point out | Goad, Coordinate | Rally, Stratagem |
| **Kinetic** | Hurl, Pull | Swing, Shift heat | Launch, Arrest |

| Combination | Signature skills (combined class only) |
|---|---|
| **Physical + kinetic** | Weighted blow, Deflect |
| **Mental + kinetic** | Spark, Tamper |
| **Physical + mental** | Overwatch, Called shot |

### Classes

Three pure and three combined, in the spirit of Mass Effect. A pure class goes deepest in one branch.
A combined class covers two and has skills that neither has alone.

| Class (working name) | Branches | Plays as | Skills it can learn |
|---|---|---|---|
| **Fighter** | Physical | Weapons and wrestling, always reloaded | 10 |
| **Strategist** | Mental | Makes everyone else better, and enemies worse | 10 |
| **Mover** | Kinetic | Crosses the map through the air and launches things | 10 |
| **Bulwark** | Physical + kinetic | Protects, breaks, bends bullets | 12 |
| **Saboteur** | Mental + kinetic | Makes enemy equipment the enemy's problem | 12 |
| **Marksman** | Physical + mental | Controls ground, hits the exact thing that matters | 12 |

Every player character is a kinetic, because the simple kinetic skills are open to everyone. A
character starts with at most 6 skills. They might begin as a blank slate and choose a class during
play, but that depends on the story.

### Enemies

Basic actions plus 2-6 skills. Most use the same skills as the player, so the player can learn
what to expect.

| Enemy | Skills | Teaches the player |
|---|---|---|
| Levy with pike | Set pike (stops charges), Close ranks | Do not charge from the front |
| Crossbowman | Overwatch, Called shot | Do not cross open ground |
| Arquebusier | Volley (fires with neighbours), Drill | Smoke, reload gaps, Spark |
| Powder man | Heave, Vault. Carries grenades and a keg | Your best weapon may be the enemy's |
| Brute | Charge, Grapple, Heave | Fight near ledges, with care |
| Sergeant | Coordinate, Goad, Rally | Pick targets |
| Hedge kinetic | Hurl, Spark, Deflect | Your own powder is dangerous too |

Bosses may break the limit, but should do it with the environment rather than with more health.

## The story

Out of scope for now. It will be mostly human-written. The prototype needs only enough context to
tell factions apart.

## Look

- **Reference:** late-90s isometric sprite art, such as Heroes of Might and Magic and the first
  Stronghold. Painterly, detailed, readable, slightly toy-like.
- **View:** 2D sprites on 2:1 isometric tiles, fixed camera without rotation. Things hidden behind
  walls show as outlines.
- **Production, proposed:** build simple models in Blender (open source), render them to sprites
  from fixed angles with one light setup, reduce to a shared palette, and touch up by hand. It keeps
  many directions and animations consistent. How we do this is still open.
- **Readability first.** Loaded, lit, burning, wet and unstable must be recognisable at a glance,
  because the rules depend on them.
- The prototype uses plain placeholder shapes. Art comes after the rules are fun.

## Not doing

- Multiplayer, balance passes, procedural campaigns
- Crafting, loot tiers, large inventories
- Spells, monsters, non-human peoples
- Critical failures and misfires
- Full physics simulation. Objects follow simple rules, not a physics engine
