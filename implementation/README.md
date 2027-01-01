# The Pear Tree Company

It starts at the main menu. From there it goes to the camp, where you choose one to five companions and fill their bags. Then there are the places to play: a tutorial in the yard of the weigh house (Chalk and Straw), a night that has to be fought (A Quiet House), a fight in a riverside village (Tanner's Yard), a market full of people who want to get away (Goose Fair), a burning
inn without a single enemy (The Pear Tree, which gave the company its name), and a frozen river that has begun to move (First Ice).

## Start

```bash
npm start
```

Then open http://localhost:5317. If that port is taken, the server uses the next free one and says so. Node 22.18 or newer is
enough, and nothing has to be installed. **Exit** in the main menu ends the server too. Ctrl+C in the terminal does the same.

To get a single file that opens without a server, run `npm run build` and open `dist/pear-tree-company.html`.

| Command | What it does |
|---|---|
| `npm test` | Runs all checks of the rules |
| `python3 tools/hlpc-check.py ../docs/intent/*.hlpc` | Looks for mistakes in the written rules. A name that is declared twice on purpose is only a remark |
| `sh tools/check.sh` | Everything at once: the checks, random play, and trials in a real browser (needs `npm start` and a Chromium). Add `rules` or `page` for one half |
| `node tools/monkey.ts 12 1 all free fair seconds=40` | A player who gives random orders, with a random team and random bags, to find crashes and surprises |
| `node tools/crowd.ts 6 1 help` | Goose Fair without a screen, played by somebody who knows the way. `watch`, `open` and `items` are other ways to behave, `team=` works here too, and `slip=0.3` wastes some turns |
| `node tools/rational.ts 2 1 map=yard team=4` | A player who plans, looks one round ahead, and knows only what the team knows. Also `map=fair` and `map=lodge` |
| `node tools/page/player.mjs 5401 "map=weigh" folder` | A hidden browser that takes clicks and keys over HTTP, for test players without a screen |
| `node tools/page/speed.mjs` | How long each place takes to appear |
| The other files in `tools/page` | The trials in a real browser. `check.sh` runs them |
| `node tools/sounds.ts folder` | Writes every sound to a file, and measures it |
| `node tools/assets.mjs` | Renders all figures, objects and grounds again, about half an hour. The painted pictures are not made here. Add `figures` (everybody), `people`, `people-b`, `company` (or `company-bela` and so on), `machines`, `crowd`, `objects`, `plants`, `ground`, `ground-fair`, `ground-inn`, `ground-ice`, `ground-weigh`, `ground-lodge`, `ground-camp` or `ui` for a part |

Without an address of its own, the game begins at the main menu. Add `?map=camp`, `?map=yard`, `?map=fair`, `?map=inn`, `?map=ice`, `?map=weigh` or `?map=lodge` to the address to go straight to a place, `&team=bela.sabre.rope,iva` to bring somebody else, `?seed=7` to repeat the same chance, and `?nohelp` to skip the briefing.

## Where things are

| Place | What | In git |
|---|---|---|
| `index.html`, `style.css`, `server.mjs` | The page and the small server | yes |
| `src/rules` | The rules, without a screen. `src/maps` has the places, `src/view` the screen, `src/talk` and `src/sound` what can be heard | yes |
| `assets` | Every picture and piece of music that the game needs, ready to use | yes |
| `tools`, `test` | How the pictures are made, computer players, and all checks | yes |
| `dist` | The version in one file, made by `npm run build` | no |

## What works

- **The main menu**, with a painting and a layout by Codex, and only what the game can do: Start, Settings and Exit. The crate hovers, the boat rocks, the river runs, and the wind is in the cloak and the leaves. It can be switched off in the settings, and does not follow what the system says about motion. Where the browser cannot do it, the painting stands still. A button in the camp leads back to the menu.
- All missions, with a mouse, until they are won or lost.
- All basic actions, all skills of the five companions, diving, and answering people who walk away.
- Before every action: whether it is possible, and what it costs. The result is not predicted.
- **People talk**, in comic balloons above their heads: about the weather and the place, about each other, and most of all about what somebody has just done.
- **Sound effects**, all of them computed when the page starts. Volumes and the amount of talk are under Settings, in the main menu and in the menu of a mission.
- **Any order can be tried on anything**: people, things, walls, water, a piece of ground. It costs what it always costs, and something
  or nothing happens. A check goes through a great many combinations. Only what somebody lacks can stop them, such as reach, sight, strength, attention, a free hand or a loaded weapon.
- Pointing at a wall or a roof means the wall or the house. Walls and houses turn thin while the chosen person stands behind them.
- **Things act on things.** Fire smoulders, burns, spreads and ends. Spilled water puts it out. Hay, fences, gates, trees and houses burn, and a
  burned house can be walked through.
- While you choose where to walk, walls and roofs turn thin under the pointer. The hint tells whose view a place is in.
- Sides can be neutral. Soldiers at the fair leave the team alone until it hurts one of them.
- People who are down can be carried, and so can chests.
- **Non-lethal combat.** A cudgel or bare fists wear people out until they are knocked out, and a rope ties them up. Whoever is only knocked out gets up again. Soldiers go and untie each other.
- **Every weapon does something that no other does.** The rapier parries, the sabre strikes in passing, the two-handed sword sweeps, the pike braces, the pistol is drawn in a moment, the dagger strikes more often. These orders come with the weapon, for soldiers as well.
- **The target lights up,** with its name, before an order is given, also when a person and a stone are in the same place.
- Tending a wound needs a roll of bandages. Stopping somebody from bleeding to death does not.
- **The camp**: five companions, a shelf full of things, and ten places in every bag, including the weapon in the hand. The choice is remembered.
  Whoever speaks in the text of a mission has to come along, and you choose the others. A team in the address (`&team=`) is taken as it is, for tests. Each job says how many people it is meant for. If the team is smaller or larger, the camp warns, and lets it go anyway.
- **The inventory** (key `I`): everybody's hands and bags on one screen. Drag things between them, up to 3 tiles apart, use them, or lay them down. `X` switches weapons.
- After the turn of the others, lines show who hit whom, until the first order. Pointing at a line in the log shows its place.
- Walking costs 10 stamina and 1 concentration for every 3 tiles, and nobody walks more than 18 tiles in one turn. An outline shows how far somebody can walk this turn: the chosen person, or whoever is under the pointer.
- Pointless actions leave traces, and answers pop up where they happen.
- The goal, the price of every order and numbers on the bars are always visible. Holding Space makes the turns of the others pass faster.
- **Right click** on anything lists every order for it, with prices. What cannot be done is named in one line for each reason. A place with several things in it has a list for each.
- **Figures on the map,** each built after a portrait: two body types, with their own hair, hats and clothes. Whoever is in the company, at the fair, on the ice or in Tanner's Yard has a figure of their own. The weigh house and half of the lodging house borrow theirs. The company is drawn with every weapon. All of it comes from
  `tools/render/people.mjs`. `node tools/render/casting.mjs folder` makes a sheet to compare them with the portraits.
- **Music** by the author: two pieces each for the camp, for quiet times and for fights. They take turns and fade into each other. The fight begins when the team sees, hears or feels one, and ends two quiet rounds later.
  Volume under Settings. The version in one file needs the folder `assets/music` beside it.
- **Paintings** by Codex above the texts of the camp and all missions, behind the main menu, and nearly all icons. `python3 tools/title.py` prepares the one behind the menu from the painting and its layers, and says what moves in it.
- **Captain's desk** is the look the author chose. The stripe on a button shows the kind of order. For comparison, there are other looks in `local/archive/looks`, which is not part of the repository. Where they exist, they can be chosen under Menu, Settings. The portraits and the painted icons are by Codex, the
  slots of the Herald look by Hermes, from their art libraries, which are not part of the repository either. `python3 tools/looks.py` packs them.
- **The surroundings react.** Loud noises make the ox at the fair bolt with its cart, send market people running unless somebody holds their hand (a whistle calls them instead), put crows to flight, and make the ferryman
  cast off four rounds later. Fire drives away animals, soldiers and even people who were too frightened to move.
- **Goals in steps** in the header and in the briefing, with a tick for each step that is done. Every way out has a small sign and a dashed edge on the ground. A sign
  that is out of view waits at the edge of the screen, and a click on it goes there. At the fair, saving nine people is only the first half: then everybody of the team who can walk
  has to stand at a way out, or no soldier may be left standing. The market shuts after round 11.
- **The tutorial** explains the plain things one at a time, and every step but the last, leaving, can be skipped. What happens when things meet is not in it.
- **Tooltips say how a thing works** and how solid it is, what is special about a weapon or an item, and buttons show a card with what an order does. "Interact" is named after what the hands would do: Load the cannonball, Open the door, Carry Orel.
- **The world does not wait.** The ferryboat in the yard is towed away after round 18, Ysa gets worse on the ice after rounds 14, 20 and 26, the roof of the inn holds for 10 rounds. What the story should remember is
  kept in `scars`. So far only the endings mention it.
- **Every click gets an answer,** also when the answer is no. A left click on somebody who is no enemy opens the list of orders.
- **Machines:** a clockwork lion and the noon gun at the fair, a flywheel and an empty field gun in the yard, a fire engine at the inn. Hands turn them away from whoever pushes, then use them.
- Portraits show how somebody is: well, hurt, badly hurt, down.
- The button of a gun shows whether it is loaded, empty or jammed.
- Orders have signs of their own. The colour of the button tells the kind: weapon, body, hands, kinetics, words.
- In the yard, the first loud noise, such as a gunshot, a blast or a whistle, calls three more soldiers, who arrive five rounds later.
- Whole jobs were played by hand with four and five people.
- An order includes standing up, if it needs that. A portrait can be the target of an order, for example to tend somebody.
- Outside a fight, one click walks any distance, and the rounds pass by themselves.
- The screen was measured with teams of 1 to 5, from 1024 × 700 to 2560 × 1440.
- Ice cracks, breaks and lets things slide. Whoever pushes on it slides back.
- Every order has a key, the wheel zooms, and Shift shows names and what somebody can see.
- Red and Blue fight each other and the team. They know only what they have seen or heard.
- The yard is the one from [the brief](../docs/tanners-yard-brief.md). It lies in a map of 46 by 38 tiles, and the painted world goes on beyond that.

## What does not

- No exploration in real time, no saving.
- Some skills of the rules: Grapple, Shift heat, Drill, Turn the blade, Stratagem and Arrest. Nobody in the company has learned them.
- No classes or levels. The word under a name is only a description.
- Nobody changes sides, except neutral soldiers who become hostile once the team hurts one of them.
- The pressure is not complete everywhere. Only Tanner's Yard and First Ice have a warning, a lasting price and an end. Goose Fair and The Pear Tree warn and then end, and in A Quiet House only a second boat arrives.
- Sounds and comments: nobody has listened to the sounds yet, they were only measured.
- Balance is measured with a computer player who plans one round ahead, `tools/rational.ts`. It wins the missions with fighting more often than not, and never every time. People may find
  everything easier or harder. Measure again after changing a number.
- The notes from all playtests are in `local/archive/feedback`, which is not part of the repository.
- The shelf is full again after every job. There are no merchants.
- Some people of Chalk and Straw and A Quiet House have portraits of their own, but borrow the figures of others on the map.
- Exit cannot always close the page, because browsers keep pages that somebody has opened by hand. It says so then. If the game is open in two tabs, Exit ends it for both.
- Nobody on the other side knocks out or ties up the team.
- Knocking soldiers out is not harder than killing them, although it should be. They spend their stamina freely, and do not save any when somebody with a cudgel is near.
- Red and Blue never use Close ranks, Volley, Goad, Heave or Vault, although the rules for them exist.
- The company is drawn with whatever they hold. The picture of other people does not change when they lose their weapon. A word above them says so.
- Small random side effects, such as a lost hat, are missing.

## How the pictures are made

People, houses and objects are 3D models, rendered from one fixed angle under one lamp and reduced to 256 colours with dithering. That
was the usual way around the year 2000. The renderer is part of this folder (`tools/render/`). Trees and plants are modelled leaf by leaf
and rendered with Blender. A few signs for orders are drawn as flat shapes (`tools/render/glyphs.mjs`), the others are painted icons. The finished pictures are in `assets/`, so playing needs neither.

## Where this departs from the rules

| Rule or brief | Here |
|---|---|
| Map of 21 by 10 | Larger, because the author asked for at least 20 by 20. There is also a second way into the yard, through the north wall |
| Chance never changes who is reached | True for a single hit, push or blast: chance never breaks or lights anything, and sends nobody over an edge. Two exceptions. At the last few points of health it decides who goes down. In a chain of blasts, whoever lands a tile further may be thrown elsewhere by the next one, which is rare |
| Only what has been seen is known | True for people. Ground, objects, fire and smoke are visible everywhere |
| Whatever stops something early takes 15 per tile | Light things, such as a rolling grenade, bump for 5 |
| Pulling somebody close | They stop beside the kinetic, without a collision |
| Standing in fire costs 15 health per turn | It costs 30, and so does every burning tile somebody crosses. Wet clothes lower it to 5 |
| A strike in melee costs 25 concentration | It costs 35, apart from fists, the dagger and the two-handed sword, because somebody who had crossed the yard could still strike twice |
| Ideas that the rules mark as undecided | Tried here: water carries burning oil, embers, steam and smoke, guns and grenades that go off in a fire |
| Wind, quicklime | Not in the game |
| What a swap and a new weapon cost | 10 concentration and 5 stamina, and 20 and 5. Only one person pays for a swap |
| Hurl costs 30 concentration | It costs 40, because the same stone flew two or three times per round and was the best weapon in the game |
| Nobody has noticed anybody at the start | True except for Feri on the scaffold, which is the platform of the brief, who sees over the wall. Without him the yard is too easy. Two of the guards in the yard are on guard, with a loaded crossbow and a set pike |
| A team of three in the yard | Bela, Nela and Orel, and up to two more from the camp |
| Five opponents in the yard | Three more come after the first loud noise |
| Burning costs the same for everybody | Each bottle of brandy, oil or powder in the bag costs 30 more, unless the person is wet |
| Staying afloat costs 20 stamina and 2 concentration | The only deep water is ice-cold, in the well and in the river. It costs 40 stamina, and health once that is gone, or at once in the river |
| Animals bolt from a loudness of 2 | They bolt from 4, such as a gun or a whistle. Shouting does not move the ox |
| A refusal names concentration and stamina first | It names reach, sight and the like first, because that is what a player can change by walking |
| Reach the east gate | The gate is barred, and the goal is the landing behind it, because running straight for the open gate won every simulated fight. Red also puts somebody in front of it once the team is known |

## Spoilers

The author asked for mechanics that are fun to discover, so the game does not explain these. They follow from general reactions, and
none of them is announced.

<details><summary>Things that work if you try them</summary>

- Shooting a grenade that lies around.
- Throwing a stone, so that a guard who has not noticed anybody goes to look.
- Pushing somebody or something into the river.
- Breaking a water barrel beside a gunner, a fire or powder.
- Setting hay on fire to make smoke.
- Waiting until burning planks give way.
- Letting go of what the crane holds, in two different ways.
- Telling one enemy where the other one is.
- Pointing at nothing at all, loudly.
- Opening the gate in at least four ways.
- Pulling the bung of a cask, and then pushing the cask.
- Sparking an enemy's sleeve, a rope, the grass, a vat.
- Blowing air at something that only glows.
- Searching pockets, crates and carts by hand. Getting into the hay.
- Loosening a buckle, once the weapon has no more small parts to offer.
- Throwing something to a friend, down the well, or into a vat.
- Pushing somebody into a vat.
- Pulling the wedge out of a stack of logs.
- Burning a hole into the landscape where a house used to be, or into the fence.
- Blowing smoke away from something you want to see, or towards somebody who should not see you.
- Pouring water on burning oil. Once.
- Making a noise somewhere else. A falling roof is a very loud one.
- On ice: throwing a stone and listening, moving the air over snow, lying down before a friend pulls you, pushing off from a barge, taking the rope
  of the sledge, chopping a hole.
- With a full bag: almost everything, on almost everybody. Drinking the lamp oil is an exception that was made on purpose.

</details>

## Folders

`src/rules` is the game without a screen, `src/view` draws it, `src/talk` holds what people say (`lines.ts` is only text), `src/sound` makes the sounds, `src/maps` holds the places, `test` the checks, `tools` everything that is not
needed for playing.
