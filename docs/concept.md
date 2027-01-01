# Concept

Status: draft 13, for discussion. Nothing here is final. What the game does today, and where it differs, is in its [README](../implementation/README.md).

This file explains the ideas. The rules are in [intent/game.hlpc](intent/game.hlpc) and the other modules in [intent/](intent/), which win if the two disagree.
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
4. **Carelessness is punished, and visibly so.** When something goes wrong, the player should see that the danger was
   there in the picture all along. The game does not say in advance what will come of an action.
5. **Fun over realism, within the believable.** Reality is the inspiration. We bend it whenever that is
   more fun, and stop where a player would no longer believe it.
6. **Fun over balance, but never trivial.** A clever trick that wins a fight outright is a feature. The right item makes a
   job easier. Still, nothing should make a job trivial, and even a player who thinks should sometimes lose. Single-player
   first; any multiplayer would be for fun, not competition.
7. **"Can I do that?" Yes.** Players may try anything on anything, also stupid things. Something believable
   happens, and often that is nothing. The game does not hint at what could be worth trying, because finding out
   is the fun. Predicting the outcome of an action would be hand-holding. Showing its cost, or how far somebody can walk, is not.
8. **Clear basics, deep combinations.** How one thing works is never a secret: labels, tooltips and a tutorial say it plainly. What happens
   when several things meet is for the player to discover, and the game never mentions that there is something to discover.

### The question to ask about everything

**"Does it make sense?"** Logically, and in this world. It applies to rules, maps, pictures, words and the behaviour of
soldiers. Boats are tied to something. Haystacks look like hay. Guards guard. A churchyard has a church. Nobody owns a thing before
the story in which they got it. If something fails the question and the reason is obvious, it is repaired at once and not collected.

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
| Bend a musket ball by 5 degrees in all, a little at a time over 20 m, enough to miss by almost 1 m | 0.02 kJ | Easy, if you are ready for it |
| Throw a 0.5 kg stone at 60 m/s | 0.9 kJ | Easy, and as dangerous as it sounds |
| Shove an adult at 5 m/s | 1 kJ | Easy, but you are pushed back too |
| Drop a 50 kg chandelier 4 m by slipping its pin | about 0 (gravity supplies 2 kJ) | The ideal kinetic move |
| Lift yourself 3 m | 2.4 kJ | Tiring |
| Stop a musket ball dead | 2.4 kJ in 0.05 s | Impossible. Deflect it instead |
| Heat 200 g of steel by 40 degrees | 3.8 kJ | Exhausting, but it makes someone drop a sword |
| Bend a cannonball 5 degrees | 1.7 kJ in 0.07 s, about 24 kW | Impossible. Move |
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

## The world reacts to itself

The author, on 30 December: animals flee from noises, everybody flees from fire, and people without weapons panic at gunshots.

- **Things and people react to what happens, not only to the player.** A shot by one army frightens the ox, the ox runs over the other army,
  and the ferryman casts off because he has seen this before.
- **The same cause has the same effect, whoever causes it.** What the enemy's gun does to the crowd, the company's gun does as well.
- **A whistle is not a gun.** It calls the people who hear it, near and far. The ox and the ferryman mind it as they mind a shot.
- **Nobody can stop a panic, but it can be steered.** Hold somebody by the hand, calm the animal, or choose where the noise is.

## Goals

The author, on 30 December: a goal should tell a complete story, and it should be obvious what escaping means.

- **A job has steps, and an end that the player reaches,** not a counter that runs out. At the fair: save people caught between two companies, then escape
  yourselves, or defeat both companies.
- **Every way out is visible on the map and has a name.** Whether it is open, and how to open it, is for the player to find out.
- **Progress is always on the screen,** and so is a deadline, where people would know about it.

The author, on 31 December:

- **The world does not wait.** Every mission has something that pushes the player on. First a warning, then a price that the story will remember, then it
  is too late. On the ice, Ysa gets a fever, then she is harmed for life, then she dies. The price in reputation is planned.
- **Lethal is easier, non-lethal is more satisfying,** and will be worth more experience. Experience and advancement are planned.
- **A campaign mixes four kinds of missions:** they have to be fought, they can be done without killing, they are best done without killing, or there is nobody to fight.
- **A mission begins like a page out of a good book,** with a place, a date and people who talk.

## Anything on anything

Every order takes any target: a person, a thing, a wall, the river, a piece of ground.

- **Nothing is refused because it is stupid.** Only what the person lacks can stop them, such as reach, sight, strength
  or a loaded weapon.
- **It costs what it always costs**, also when nothing comes of it.
- **There is always an answer**, if only that the stone is a little warmer now. Short and dry is funniest. Whoever bandages a stack of crates
  reads "Bandaged stack of crates", and a provoked friend says a friendly "fuck off".
- **No hints.** The game describes what a thing looks like, what state it is in and how it works by itself, never what clever use it could have. Before an
  order the player sees what it costs, their own health included, and how far somebody can walk. Afterwards they see who was hurt and by whom,
  as far as their people could tell.
- **Small parts.** Most made things have one part that can be slipped, by hand or from afar: a bung, a pin, a bar, a
  wheel, a buckle.

## Combat in brief

- **Turns go by faction.** Allies, neutrals and rival enemies take their own turns, and enemy
  factions fight each other without waiting for the player.
- **Any two factions can be allied, neutral or hostile**, so a fight can have three or more sides. An
  enemy of your enemy is still an enemy, but a useful one.
- **Sides can change mid-fight.** A mission can turn a faction, or make some of its people defect.
  This happens between actions, never halfway through one, and traitors keep what they know about
  you. If they had not acted yet, they still get their turn before the round ends. The story decides who, when and why.
- **There are no action points.** A character does as much as their stamina and concentration allow.
- **Predictable, with some mess.** The same action in the same situation does the same thing, so it can be learned. The game shows what an action
  costs before you commit, but not what it will do. Chance changes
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
help. The same applies to anything above 100 stamina in one turn. The price is always shown, chance never
changes it, and the action always completes, even if the kinetic then collapses. Walking or fighting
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
| **Things that burn** | Hay, fences, stacks of logs, carts, trees, houses with straw roofs or timber walls | Cover now, fire later. A burned house is a new way through |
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

**Contraptions,** in the spirit of Leonardo da Vinci, belong in this world. 0 to 2 for each mission: made of oak, brass and rope, true to the setting, and built for a
purpose that has nothing to do with the player. **Cannons** are rare. One may stand somewhere loaded, or empty, for whoever finds powder and a ball.

**Hang gliders** stay honest. A good glider with a pilot needs about 1 kW to hold its height, so a
master can do it for around five turns, while a novice only stretches a glide. The air takes the
counter-push, which makes gliding one of the few ways to cross open ground. A sail cart cannot be
blown along by its own passenger, for the same reason.

### Things act on things

The place does not need people to go wrong. Things affect each other through the same few forces that people use: a
hit, a push, heat, water, noise. So a chain reaction can run for several turns after someone gave it a small push.

**Fire takes its time.** A spark on wood, straw, cloth or oil only makes it smoulder. In the next turn of the world it
burns, and a turn later its neighbours do. Everyone has a turn to run, to put it out, or to make it worse. Sparking an
oil barrel is no explosion, but the beginning of a fire. Powder keeps its bang.

**Water is the answer to fire.** A broken barrel leaves a puddle. It puts out what burns there, soaks what stands there
and keeps fire out until it dries.

| This | meets this | and then |
|---|---|---|
| Spilled water | a fire | The fire goes out, and the puddle is a line it does not cross |
| A burning water barrel | its own water | It bursts and puts out the fire around it |
| A fence or a row of stacks | a flame at one end | A slow fuse, one tile per turn |
| A trail of oil or powder | a flame at one end | A fast fuse, the whole trail at once |
| Hay | any flame | A short, hot fire. Whoever hid in it has to leave |
| A burning house | time | The roof falls in. A wall becomes a gap, with low cover where it stood |
| A burning rope, gate or floor | whatever it held | The load drops, the gate opens, the floor gives way |
| Fire | a powder cask | One turn of warning, then the usual |
| Quicklime | spilled water | Heat, and perhaps the next fire |

A fire ends when it runs out of things to burn. Bare earth, stone and wet ground stop it, and a green meadow does not burn down
because of one match.

**Ideas on trial, not decided.** The game tries the first four, and smoke that fills a room:

1. Water does not put out burning oil, but carries it along.
2. Burning straw throws embers two tiles far, which can start a new fire on other straw.
3. Fire makes smoke, and putting it out makes steam. Both block sight.
4. Loaded guns and grenades that lie in a fire go off.
5. Wind that carries fire and smoke one way. Smoke that fills a room and drives people out. Guards who leave their post to
   save their barn. Fire as light in the dark.

### Getting people out of harm's way

Anyone can carry somebody who is down, at half speed. A kinetic can do better: pull a friend out of a blast, push a
stranger off a falling floor, catch somebody at the edge. The physics is the same as in a fight, so the counter-push is part of
the rescue, and a rescuer needs something to hold on to. Saving people should be as much fun as throwing them.

Bystanders can die. What that means for the company belongs to the story and not to a single map.

### Non-lethal combat

Some blows take the breath away instead of the life. Whoever has no stamina left after such a blow is **knocked out:** no wound, no
bleeding, and one missed turn. Then they get up again with half of their strength, unless somebody has **tied them up** by then. Tied
people stay tied until a friend frees them, and their friends will try.

Somebody who is fresh takes many blows. Somebody who has just spent all their strength takes one. It only works at arm's length, it needs a
rope and a moment of peace, and it leaves people lying around who cannot run from a fire. That is why it is worth more. Even a mission that has to be fought does not have to end with the dead.

### Sight

- **Only solid walls and distance hide things completely.** In the open and in good light, people see
  24 tiles.
- **Cover, smoke and darkness shorten that distance.** Behind cover you are seen from half as far. You
  can peek around a corner and see out clearly.
- **To take hold of something, someone must see it:** the kinetic, a teammate or an ally. Remembering
  where it was is not enough.
- **To send it somewhere, nobody needs to see the destination.** The picture shows where somebody or something
  was last seen. Memory can be out of date.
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
| Walk | 10 | 1 | For every 3 tiles, or 4.5 metres. At most 18 tiles in one turn |
| Crawl | 20 | 2 | Up to 3 tiles while low |
| Jump | 20 | 5 | Over a small gap, or down one level |
| Change stance | 5 | 1 | Standing or low |
| Pick up | 0 | 5 | Anything light. Dropping is free |
| Throw | 10 | 20 | 6 tiles, more from above |
| Melee attack | 20 | 25 | With whatever is held. Bare hands and a dagger cost 10 and 25, a two-handed sword 25 and 40 |
| Shoot | 0 | 30 | 10 more for every 2 tiles beyond normal range |
| Reload a crossbow | 10 | 5 | One step |
| Reload an arquebus | 20 | 60 | Two steps, which can be split between turns |
| Reload a pistol | 10 | 60 | Two steps as well. Drawing it or putting it away costs only 5 concentration |
| Shove | 20 | 10 | An adjacent person or object |
| Use | 5 | 20 | Open, light, clear a jam, pull a lever |
| Tend a wound | 5 | 40 | Gives back 30 health, once per fight for each person. Needs bandages. Bare hands are enough to stop somebody from bleeding to death |
| Tie up | 20 | 50 | Somebody who is knocked out. Needs a rope |

| Weapon | Harm | Range | What only it does |
|---|---|---|---|
| Fists | 5, and 5 stamina | Adjacent | Always there |
| Dagger | 20 | Adjacent | Strikes more often. Cuts ropes, and steals |
| Cudgel | 10, and 20 stamina | Adjacent | Knocks people out |
| Rapier | 25 | Adjacent | Goes through armour. **Parry** (5 and 20): the next blow is turned aside and answered |
| Sabre | 30 | Adjacent | Cuts ropes. **Slash in passing** (25 and 45): run up to 5 tiles, and strike everybody on the way |
| Two-handed sword | 40 | Adjacent | **Sweep** (35 and 45, then 25 and 5 in every turn): hits everybody around with 30, and whoever comes close. Needs both hands |
| Pike | 35 | 2 tiles | **Brace** (10 and 35): the first to come close is hit and stopped |
| Crossbow | 25 | 10 tiles | Quiet, and quick to load |
| Pistol | 35 | 4 tiles | In the hand at once, whatever was in it before |
| Arquebus | 55 | 8 tiles | Hits hardest |
| Hurled stone | 30 | 10 tiles | |
| Grenade | 80 at the centre, 50 beside it | Thrown | |
| Powder keg | 130 at the centre, then 100 and 70 | 2 tiles around it | |

These orders belong to the weapon and not to a skill. Whoever picks up a pike can brace it.

Chance moves harm by up to 20% either way.

Kinetics have one more basic action. **Nudge** (10 and 10) gives a small push to something in sight, enough to
roll a barrel, slide a bottle or tip a lantern. All player characters have it, so all of them are
kinetics whatever their class.

### Specialised skills

They come in three branches. Simple skills are open to everyone. The rest need
a class. Exact costs and effects are in [intent/actions.hlpc](intent/actions.hlpc).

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
| Levy with pike | Close ranks, and Brace, which comes with the pike | Do not charge from the front |
| Crossbowman | Overwatch, Called shot | Do not cross open ground |
| Arquebusier | Volley (fires with neighbours), Drill | Smoke, reload gaps, Spark |
| Powder man | Heave, Vault. Carries grenades and a keg | Your best weapon may be the enemy's |
| Brute | Charge, Grapple, Heave | Fight near ledges, with care |
| Sergeant | Coordinate, Goad, Rally | Pick targets |
| Hedge kinetic | Hurl, Spark, Deflect | Your own powder is dangerous too |

Bosses may break the limit, but should do it with the environment rather than with more health.

## The story

A campaign is out of scope for now. The story will be mostly human-written. All story texts so far, also the mission texts in the game,
are generated stubs: placeholders and inspiration, not a source of truth.
What counts is explained in [story/README.md](story/README.md).

## Look

- **Reference:** late-90s isometric sprite art, such as Heroes of Might and Magic and the first
  Stronghold. Painterly, detailed, readable, slightly toy-like.
- **View:** 2D sprites on 2:1 isometric tiles, fixed camera without rotation. Walls and houses turn thin
  where they would hide something.
- **Production:** simple 3D models, rendered to sprites from a fixed angle under one lamp and reduced to a palette of 256 colours. It keeps
  many directions and animations consistent. The game has a small renderer of its own, and Blender (open source) makes the plants.
  Portraits, icons and paintings are painted pictures.
- **Readability first.** Loaded, lit, burning, wet and unstable must be recognisable at a glance,
  because the rules depend on them. The same goes for skills and actions: each needs an icon that cannot be mistaken for another one.
- **Colours for kinds of actions,** asked for by the author: weapons, body, hands, kinetics, words. The kinds should also
  differ in brightness and place, because not everybody sees the same colours.

## Sound and voices

- **People comment on what happens,** in comic book balloons above their heads. Some comments are random, such as the weather. Some are about the surroundings.
  Most are about actions and events: successful, failed and nonsensical ones.
- **A comment fits what triggered it.** It is short, and insightful, flavourful or funny.
- Comments follow the same rule as every other text: no advice, and no prediction.
- The game has sound.

## Portraits, belongings and vessels

Ideas from the author, 30 December 2026. What people carry has been decided since. The rest may become part of the concept, or stay optional.

- **Portraits that show wounds.** The game has a first version with four states. A face tells at a glance who is in trouble: scratched, bloodied, pale, bandaged after
  being tended. It could also show soot, wet hair or a lost hat, which the rules already know about.
- **An inventory of real objects,** with the things themselves lying in hands and bags, as in games
  of the late 90s. Decided, see "What people carry" below.
- **Bottles, jugs and buckets.** Pick one up, fill it at a well, a river, a barrel or a cask, and throw it. It breaks and
  leaves its contents where it lands: water puts out a fire or ruins powder, oil makes a tile slippery and ready to
  burn, flour and quicklime do what they always do. This needs no new effects, only a way to carry the old ones.

### What people carry

The author's direction, 30 December 2026, in the spirit of the first two Thief games. The game has a first version.

- **Ten slots for each person** as a start, filled before a mission from the storage of the camp. Weapons fill slots too.
- **One to five companions** come along, chosen in the camp for each mission. Whoever speaks in the text of a mission has to come. An idea: some missions set a minimum or a maximum, which only warns for now.
- **Weapons and tools, no equipment.** No armour or clothes to swap, no better and worse versions of the same thing.
- **An item never changes a number. It makes something possible.** A rope lets you climb.
- **The right item makes a job easier, never trivial.**
- **More can be found on the way** or bought from merchants.
- **An inventory screen,** simple: everybody's hands and bags, side by side.
- **Changing weapons is a matter of attention.** It costs mostly concentration. Picking something up costs concentration too.
- **Friends can swap things** if they stand no more than 3 tiles apart, with no wall or closed door between them.
- **The author's first items:** crossbow, quiver with bolts, dagger, rope with an anchor, bottle of alcohol, a stone in the pocket.
- **Items meet actions and objects**, and the funny meetings are the point. Whoever burns while carrying a bottle of liquor or oil is hurt
  much more.

Claude's further suggestions. Each tool should be useful in places where nobody expected it. The rope, the crowbar, the water skin, the spikes and the whistle
are in the game. The others are to be discussed.

| Tool | What it makes possible | In the places that exist |
|---|---|---|
| **Rope** | Climb, tie, lower, haul | Over the churchyard wall, down the well with a way back up, a line to somebody on thin ice |
| **Crowbar** | Open what is nailed, barred or stuck | A barred gate, the nailed back door, a crate |
| **Wedge and mallet** | Keep something open, or shut | Hold a door against a crowd, stop a cart, split a stack |
| **Water skin** | One tile of water, wherever you want it | A fuse, a powder trail, a cloth in front of the mouth |
| **Lantern with a shutter** | Light, signals, a flame | See at night, call somebody, light something |
| **Spikes for boots** | Stand where others slide | Ice, wet planks, a steep roof. Kinetics get something to push against |
| **Whistle or bell** | A noise where you are, or where you throw it | Lure a guard, call people together, warn them |
| **Sacking** | Carry, cover, muffle | Hide a light, quiet a goose, keep powder dry |
| **Chalk and string** | Mark, measure, remember | Where the ice was good. Where the floor sounded hollow |

### Ways to keep a job from being trivial

Tried in the game, to be discussed. Each one had to make sense in the world first, and only then to make the job harder.

- **Noise has consequences.** The first gunshot or blast rings a bell, and some rounds later the rest of the garrison comes down the road. Whoever is
  quiet or quick never meets them. This is close to the first two Thief games. *Decided by the author:* the bell stays in Tanner's Yard. It may come back in
  other missions, but it is not a rule. Scenario and setting decide.
- **Careless soldiers do not look who stands in between.** Bystanders are in real danger, so moving them out of the way matters.
- **Guards begin on guard,** and not as if they had just arrived.
- **Nobody is left behind without a word.** A mission can be won with friends lying in the yard, but the ending names them.

### Dangers that are neither fire nor enemies

The author asked for other disasters, and for arenas that are much larger than one screen. These come out of the world of
the [story primer](story/primer.md). Each one should ask a different question of people who can push things.
Tried so far: thin ice and a log jam in First Ice, an animal in panic and a crowd at Goose Fair.

| Danger | Where it comes from | What it asks |
|---|---|---|
| **Thin ice** | The winter crossing, which is what the company is bidding for | How much weight does this tile carry? Lie down, spread out, pull a sledge, let go of the silver |
| **A log jam** | Roven floats timber down both channels | What holds it together, and where do you want to stand when it lets go? |
| **A tunnel that gives way** | Sappers at the siege uphill | Which prop can go? Who can hold up a beam, and for how long? |
| **A sinking barge** | The barges sunk in line across the river | Everything loose slides. Move weight to keep the deck level |
| **A hillside after rain** | The white quarries above the west bank | What starts to move, and what can turn it aside? |
| **A dyke that breaks** | The reeds and eel pots below the island | Close it, open another one, or be on the right side of it |
| **Bad air** | Dyers' vats and cellars | Nobody sees it. A candle, a bird or a cough tells you where it is |
| **A storm at night** | The Hem in autumn | Wind pushes everybody. Sounds are lost, and lanterns go out |
| **A bombardment** | The one the company slept through in the ferry house | You hear the next one coming. Where will it land? |
| **Animals in panic** | An ox train in a narrow lane | You cannot stop them. You can choose where they go |
| **A tower that leans** | A bell tower hit by a cannon | Every step changes the balance |
| **A crowd** | The drowning at the ferry steps | Fear is a force too |

## Not doing

- Multiplayer, balance passes, procedural campaigns
- Crafting, loot tiers, large inventories, armour and clothes to swap, items that change numbers
- Spells, monsters, non-human peoples
- Critical failures and misfires
- Full physics simulation. Objects follow simple rules, not a physics engine
