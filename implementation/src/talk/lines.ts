// GENERATED STUB: everything that people say in this file was written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// What people say, sorted by what has just happened.
//
// a: whoever did it. v: whoever it happened to. o: a friend who was watching.
// A line may start with ! (shouted), ~ (muttered) or ♪ (sung). After a bar, somebody answers: 'Five! | nela: Four.'
// {A} and {V} are first names, {thing} is the thing in question, {n} a number. {he}, {him}, {his}, {sir} and {lad} fit {V}.
//
// House rules: one short sentence, in character. Nobody gives advice, nobody says what is going to happen,
// and nobody explains what a player did wrong. Jokes about it are welcome.

export type Persona = 'bela' | 'nela' | 'orel' | 'iva' | 'marin' | 'red' | 'blue' | 'folk';
/** Market people share the lines of `folk`. Some of them have lines of their own as well, under their id. */
type Lines = Partial<Record<Persona | 'berte' | 'dorte' | 'linne' | 'greet' | 'odo' | 'rafe' | 'hanne' | 'tomas', string[]>>;
export type Entry = { a?: Lines; v?: Lines; o?: Lines };

export const LINES: Record<string, Entry> = {
  // ---- Arriving ----
  'start.yard': { o: {
    bela: ['Everybody stays where I can see them.', 'One boat. In and out.'], nela: ['One keg. They must be proud of it.', 'A gate, a wall and three idiots.'], orel: ['Quiet. I like quiet.', 'That pikeman slouches.'],
    iva: ['Nice yard. Good echo.', 'Who booked this place?'], marin: ['The boatmen called this simple.', 'Lisse sends its regards. And no money.'] } },
  'start.fair': { o: {
    bela: ['I only came for bed linen.', 'There are children here.'], nela: ['We could have come yesterday.', 'I hate markets.'], orel: ['Goose Fair. Mostly ducks.', 'Unpaid soldiers. Wonderful.'],
    iva: ['What a crowd!', 'Finally, an audience!'], marin: ['Two armies and a sausage stand.', 'I was promised cheese.'] } },
  'start.weigh': { o: { bela: ['Good morning. Is anybody here?'], nela: ['I did this last year. With a different gate.'], orel: ['Straw. At last somebody who stands still.'] } },
  'start.lodge': { o: { bela: ['Heads down. Both of you.', 'Not through this door.'], nela: ['He counted the windows. I do not like people who count.'], orel: ['Five. And not farmers.'], iva: ['~I never liked quiet places.'], marin: ['~I told him everything I had.'] } },
  light: { o: { bela: ['More of them. By water.'], nela: ['The back door. Of course.'], orel: ['One light. Two men, or three.'], iva: ['!There is a boat!'], marin: ['They have thought of everything. How rude.'] } },
  'start.inn': { o: {
    bela: ['Is everybody awake? Good.', 'Count heads. Count heads again.'], nela: ['Who nails a door shut?', 'I had a bed. For once.'], orel: ['That is not the kitchen fire.', 'I said I smelled smoke.'],
    iva: ['Worst inn yet.', 'And I had just warmed the bed.'], marin: ['Ladies, gentlemen: the inn is on fire.', 'I did not sing. I want that on record.'] } },
  'start.ice': { o: {
    bela: ['Ysa, we are right here.', 'Blankets. Has she got enough blankets?'], nela: ['I hate this already.', 'It creaks. Why does it creak?'], orel: ['Two weeks old, that ice.', 'My father drowned mules here.'],
    iva: ['I have landed on worse.', 'A whole river, just for us.'], marin: ['I have eight toes left. I like them.', 'I once translated a poem about this. Everyone died.'] } },

  // ---- Weather and places, when there is a quiet moment ----
  'weather.dry': { o: {
    bela: ['Good drying weather.', 'My mother would have the sheets out by now.'], nela: ['Cold fingers. I hate cold fingers.', 'Sun in my eyes. Of course.'], orel: ['No wind.', 'Frost tonight. My knee says so.'],
    iva: ['Not a cloud, and we spend it here.', 'Flying weather.'], marin: ['A fine morning to be elsewhere.', 'The light here is very flattering. To the mud.'] } },
  'weather.damp': { o: {
    bela: ['That washing will never dry.', 'Somebody will catch a cold.'], nela: ['My files are going to rust.', 'Everything I own is damp.'], orel: ['Rained all night. Slept badly.', 'Good for mushrooms.'],
    iva: ['Wet cobbles. Nobody laugh.', 'My hair does this when it rains.'], marin: ['My shoes are wet. Both of them.', 'In the capital they have arcades for this.'] } },
  'weather.frost': { o: {
    bela: ['Has everybody got gloves?', 'Soup. I keep thinking of soup.'], nela: ['I cannot feel my fingers. They are my whole job.', 'Who lives here on purpose?'], orel: ['My beard is frozen.', 'Colder than last year. Not as cold as the one before.'],
    iva: ['I can see my breath. Look!', 'Dance a little. It helps. Not here!'], marin: ['I cannot feel my toes. The ones I have.', 'Even my verbs are freezing.'] } },
  'weather.smoke': { o: {
    bela: ['Everybody still here?', 'I left my good shirt upstairs.'], nela: ['My eyes. My poor eyes.', 'This is why I sleep dressed.'], orel: ['Oak. Burns slowly.', 'Warm, at least.'], iva: ['I smell like bacon.', 'We never even paid!'], marin: ['I am beginning to sweat.', 'The wine cellar! No? No.'] } },
  'near.vat': { o: {
    bela: ['Breathe through your mouth.'], nela: ['It stinks.'], orel: ['They use dog dung for the leather. | bela: Thank you, Orel.', 'Pigeon dung for gloves, dog dung for boots.'], iva: ['Did somebody die in there?'], marin: ['I shall never wear gloves again.'] } },
  'near.hay': { o: { bela: ['I could sleep right there.'], nela: ['Something moved in there.'], orel: ['Second cut. Poor stuff.'], iva: ['I grew up jumping into those.'], marin: ['Hay. I am going to sneeze.'] } },
  'near.well': { o: { bela: ['Sweet water, by the smell.'], nela: ['I dropped a file down a well once.'], orel: ['Good stonework.'], iva: ['!Hello! | marin: ~Hello.'], marin: ['Do not look down. I looked down.'] } },
  'near.river': { o: { bela: ['Our river. Soon.'], nela: ['I cannot swim. Just so you know.'], orel: ['Carp in there. Big ones.', 'That is not a duck. That is a grebe.'], iva: ['Race you across! | bela: No.'], marin: ['Three countries, one river, no bridge.'] } },
  'near.fire': { o: { bela: ['Somebody lives there.'], nela: ['For once it was not me.'], orel: ['Dry thatch. What did they expect?'], iva: ['It is a bit pretty. Sorry.'], marin: ['There will be letters about this.'] } },
  'near.dead': { o: { bela: ['{He} had a mother.', 'Somebody close {his} eyes.'], nela: ['~Don\'t look.'], orel: ['Dead.'], iva: ['~I don\'t like this part.'], marin: ['Does anybody know {his} name?'] } },
  'near.stall': { o: { bela: ['Look. Real linen.'], nela: ['That lock would not stop a child.'], orel: ['Those are not Lisse apples.'], iva: ['Sausages!'], marin: ['How much for the cheese? Hello?'] } },
  'near.chest': { o: { bela: ['That would buy a lot of sheets.'], nela: ['Cheap lock. Expensive box.'], orel: ['Wages. Not ours.'], iva: ['Just one. For luck.'], marin: ['I have seen wars start over less.'] } },
  'near.geese': { o: { bela: ['Poor things.'], nela: ['They are staring at me.'], orel: ['Seran geese. Good weight.'], iva: ['Honk! | orel: Don\'t.'], marin: ['I have met ambassadors like that.'] } },

  // ---- Talk among friends ----
  banter: { o: {
    bela: ['Did somebody pack the blankets? | orel: You did. Twice.', 'How many sheets for twelve beds? | nela: Is this about the lodgers again?', 'After this, soup. | orel: Pea soup? | bela: Maybe.', 'Is anybody hungry? | iva: Always.', 'She wrote again. Peas are up. | orel: How is she? | bela: Loud.'],
    nela: ['That jump was four paces. | iva: Five! | nela: Four.', 'Who oiled my files? | orel: They squeaked.', 'My sister sent the money back. | marin: Again?', 'One day I will have a door onto the street. | bela: And a bell on it?', 'Stop humming. | marin: I was thinking. | nela: Think quieter.'],
    orel: ['That was a crow. Not a raven. | nela: Nobody said anything.', 'You snore. | bela: You talk. | orel: I never talk.', 'I had a dog like that. | iva: Like what?', 'My boy would be twenty now. | bela: Is. He is twenty.', 'Somebody ate my cheese. | iva: Was it a good cheese?'],
    iva: ['What rhymes with Ordel? | marin: Nothing polite.', 'Do I get a bigger share if I do a somersault? | marin: No.', 'Len says hello. | bela: He wrote? | iva: No. But he would.', 'I could do this blindfolded. | nela: Please don\'t.', 'Were they looking? Tell me they were looking. | orel: Nobody was looking.'],
    marin: ['Esteemed colleague Kast. | orel: What do you want?', '♪ Oh, the miller had a daughter… | nela: No.', 'I know eleven words for mud. | iva: Say one! | marin: Lisse.', 'I was a respected man once. | nela: When? | marin: Tuesdays, mostly.', 'My mother still thinks I am a clerk.'] } },

  // ---- How somebody is ----
  'self.hurt': { o: { bela: ['I\'m fine.'], nela: ['It only hurts when I breathe.'], orel: ['Scratch.'], iva: ['Did anybody see that? Good.'], marin: ['I would like to lie down now.'] } },
  'self.wet': { o: { bela: ['Wet socks. The worst.'], nela: ['Not one word.'], orel: ['I smell like a dog.'], iva: ['My good shoes!'], marin: ['I am dripping. How dignified.'] } },
  'self.tired': { o: { bela: ['One moment. One moment.'], nela: ['Stitch. In my side.'], orel: ['Used to run all day.'], iva: ['Encore in a minute.'], marin: ['I was not hired for running.'] } },
  'self.carry': { o: { bela: ['Like carrying a wet mattress.'], nela: ['What do you eat?'], orel: ['Stop dribbling on me.'], iva: ['We are never doing this act again.'], marin: ['I was not built for this.'] } },
  'self.alone': { o: { bela: ['Too quiet. Much too quiet.'], nela: ['Just me, then.'], orel: ['Fine.'], iva: ['No audience left.'], marin: ['Is anyone… no.'] } },
  'self.crouch': { o: { bela: ['~My knees were not made for this.'], nela: ['~There is a beetle on you.'], orel: ['~Shh.'], iva: ['~Can I stand up yet?'], marin: ['~I have something in my shoe.'] } },

  // ---- Hitting ----
  hit: {
    a: { bela: ['Go home, {lad}.', 'Sorry, {lad}.', 'That\'s for the pea woman.'], nela: ['Excuse me.', 'Sorry. No, I\'m not.', 'Hold still.'], orel: ['There.', 'Left shoulder. I meant right.', 'Hm.', 'Stand still, then.'], iva: ['And again!', 'Did you like that one?', 'Hoppla!', 'And one for the back row!'], marin: ['I do apologise.', 'Nothing personal, {sir}.', 'Ow. My hand.', 'This hurts me too. Truly.'] },
    v: { red: ['!Argh!', 'Bastards!', 'My arm!', 'Who are you people?'], blue: ['!Ah!', 'You\'ll pay for that!', 'And still no wages!', 'Damn it!'] },
    o: { iva: ['Bravo!', 'Oh, nicely done!'], orel: ['Sloppy.', 'Lower.'], nela: ['{He} felt that.', 'Ouch. Good.'], bela: ['Gently!'], marin: ['Well struck.', 'I heard that from here.'] } },
  bigHit: {
    a: { bela: ['!Off you go!', 'That\'ll bruise.'], nela: ['Oh. That worked.', 'Huh.'], orel: ['Like that.', 'And that is a shot.'], iva: ['!Did you see that?!', 'Ta-da!'], marin: ['Good heavens.', 'Was that me?'] },
    v: { red: ['!AAH!', '!My ribs!'], blue: ['!AAAH!', '!Mother!'] },
    o: { bela: ['Easy, {A}!'], nela: ['Remind me not to annoy {A}.'], orel: ['Not bad.'], iva: ['!Again! Again!'], marin: ['Remarkable.'] } },
  downed: {
    a: { bela: ['Stay down. Please.', 'Somebody see to {him}.'], nela: ['Good night.', 'That\'s {him} done.'], orel: ['Next.', 'Sleep.'], iva: ['Thank you, thank you!', 'And {he}\'s down!'], marin: ['We shall send flowers.', 'Do rest, {sir}.'] },
    o: { bela: ['Is {he} breathing?'], nela: ['Nice.'], orel: ['Good.'], iva: ['!Woo!'], marin: ['{His} poor paperwork.'], red: ['!{V}!', 'They got {V}!'], blue: ['!{V}!', '{V} owed me money!'] } },
  armour: {
    a: { bela: ['Good plate, that.'], nela: ['Did that even scratch it?', 'Oh, come on.'], orel: ['Armour. Typical.'], iva: ['Hey! That was a good one!'], marin: ['{He} did not notice.'] },
    v: { red: ['Ha! Ordel steel!', 'Is that all?'], blue: ['Tickles.', 'Was that a knock?'] } },
  thud: {
    a: { bela: ['Mind the wall.'], nela: ['Small push. Hard wall.'], orel: ['Hm. Crunch.'], iva: ['Whoops!'], marin: ['Pardon.'] },
    v: { red: ['!Oof!', 'What pushed me?'], blue: ['!Uff!', 'Who did that?!'] }, o: { iva: ['Right on the nose!'], orel: ['That was {his} tooth.'], nela: ['Ouch.'] } },
  splash: {
    a: { bela: ['Can {he} swim?', 'Watch your step!'], nela: ['{He} looked thirsty.'], orel: ['Cold, this time of year.'], iva: ['Lovely splash!'], marin: ['Mind the river, {sir}.'] },
    v: { red: ['!Glub!'], blue: ['!Help!'] }, o: { bela: ['Somebody throw {him} a rope.'], iva: ['Again!'], orel: ['{He}\'ll scare the carp.'], marin: ['{He} did seem heated.'] } },

  // ---- Hitting the wrong one ----
  oops: {
    v: { bela: ['That was my back.', 'Same side, {A}!'], nela: ['!Are you blind?!', 'I will remember this.'], orel: ['I\'m on your side.', 'Really, {A}?'], iva: ['!Ow! Which side are you on?!'], marin: ['With respect: what the hell?', 'From you, {A}?'] },
    a: { bela: ['Sorry! Sorry!'], nela: ['You moved.'], orel: ['You walked into it.'], iva: ['Sorry! You were in my light!'], marin: ['My deepest apologies, {V}.'] },
    o: { orel: ['That was {V}.'], nela: ['Wrong one.'], iva: ['Awkward.'], marin: ['Let us never speak of this.'] } },
  oopsDown: { a: { bela: ['No, no, no.'], nela: ['Shit. Shit!'], orel: ['Get up. Come on.'], iva: ['{V}? {V}, please.'], marin: ['Oh God. {V}!'] }, o: { bela: ['!What have you done?!'], nela: ['That was {V}, you idiot!'], orel: ['Hell.'], iva: ['Oh no.'], marin: ['!{V}!'] } },
  ownArmour: { v: { bela: ['Careful with the plate, {A}. It\'s borrowed.'] } },
  overcharge: { a: { bela: ['Worth it. Ow.', 'Saw stars there.'], nela: ['My nose is bleeding.'], orel: ['Too old for this.'], iva: ['Everything is spinning!'], marin: ['I taste copper.'] }, o: { bela: ['Easy! You\'re grey in the face.'] } },

  // ---- Things that break, burn and go off ----
  gate: { a: { bela: ['After you.'], nela: ['One bar. Amateurs.'], orel: ['Open.'], iva: ['Ta-da!'], marin: ['Shall we?'] }, o: { iva: ['Ladies first!'], nela: ['About time.'], marin: ['How very welcoming.'] } },
  cask: { a: { bela: ['Well. They know we are here.'], nela: ['I barely touched it.'], orel: ['!WHAT?'], iva: ['!AGAIN!'], marin: ['!WHAT DID YOU SAY?'] }, o: { bela: ['!Is everybody whole?!'], nela: ['My ears are ringing.'], orel: ['!WHAT? | bela: !I SAID, ARE YOU ALL RIGHT?'], iva: ['!THAT WAS HUGE!'], marin: ['There goes the keg.'] } },
  chain: { a: { nela: ['I only meant the first one.'], bela: ['Oh dear.'], orel: ['Hm. More.'], iva: ['It keeps going!'], marin: ['Was that all? Now? No? Now?'] } },
  bang: { a: { bela: ['Loud little thing.'], nela: ['Boom.'], orel: ['Dirty way to fight.'], iva: ['Boom!'], marin: ['Bless you.'] }, o: { bela: ['My ears.', 'Anybody hurt?'], orel: ['I hate those.', 'Scares the birds.'], iva: ['Louder than the drum act!', 'I bit my tongue.'], marin: ['Was that necessary?', 'I lost my place. Where were we?'], nela: ['Short fuse.', 'What a waste of powder.'] } },
  net: { a: { bela: ['Mind your heads.'], nela: ['One pin. That\'s all it was.'], orel: ['Down it comes.'], iva: ['Timber! No. Stones!'], marin: ['Oh dear, the masonry.'] }, o: { orel: ['Somebody was going to build a wall with that.'], bela: ['Was anybody under there?'], iva: ['!Look out below!'] } },
  housefire: { a: { bela: ['That\'s somebody\'s house!'], nela: ['Oh. Whole house, then.'], orel: ['Straw roof. Well.'], iva: ['Oh no. Oh no.'], marin: ['We were never here.'] }, o: { bela: ['Are there people inside?!'], nela: ['Subtle.'], orel: ['There goes the roof.'], iva: ['Um. Fire?'], marin: ['They will bill us for that.'] } },
  housefall: { o: { bela: ['I hope they saved the linen.'], nela: ['They\'ll want a new one.'], orel: ['Chimney stands. They always do.'], iva: ['Oops.'], marin: ['I shall draft the letter.'] } },
  lit: { a: { bela: ['Is that wise?'], nela: ['There. A little glow.'], orel: ['Burns.'], iva: ['Pretty!'], marin: ['Let there be light.'] }, o: { orel: ['I smell smoke.'], marin: ['Must we?'], bela: ['Do we really need another fire?'] } },
  doused: { a: { bela: ['There. Out.'], nela: ['Boring, but out.'], orel: ['Out.'], iva: ['Aw.'], marin: ['Crisis averted.'] } },
  broke: { a: { bela: ['I\'ll pay for that.'], nela: ['It was badly made.'], orel: ['Firewood.'], iva: ['Crash!'], marin: ['It was like that when we came.'] }, o: { bela: ['Somebody made that by hand.'], marin: ['That was an antique.'], orel: ['Why?'] } },
  smash: { v: { bela: ['~That was the good bottle.', 'My back is wet.'], nela: ['Tell me that was not the brandy.', 'Something\'s running down my leg.'], orel: ['There goes the plum.', 'Hm. Wet.'], iva: ['I heard a clink. Why was there a clink?'], marin: ['Oh no. The vintage.', 'I am leaking. It is not blood.'] }, o: { bela: ['Mind the glass, {V}.'], orel: ['{V} smells of plums.'], nela: ['What was that?'], iva: ['Did {V} just break?'], marin: ['A moment of silence for the bottle.'] } },
  jammed: { a: { nela: ['Click. Nothing. Poor thing.', 'Good luck with that.', 'I moved a thing.'], bela: ['Oh, it\'s stuck.'], orel: ['Dirty lock.'], iva: ['Did I do that?'], marin: ['How regrettable.'] }, v: { red: ['Come on, come on…', 'What\'s wrong with it?!'], blue: ['Piece of junk!', 'I just cleaned it!'] }, o: { iva: ['What did you do? | nela: Moved a thing.'], orel: ['Clean work.'] } },
  breeches: { a: { nela: ['That was the wrong buckle. I swear.'], bela: ['Oh! Sorry!'], orel: ['Hm.'], iva: ['Hahaha!'], marin: ['Your dignity, {sir}.'] }, v: { red: ['!Don\'t look!'], blue: ['!Hey! HEY!'] }, o: { orel: ['Blue underwear.'], iva: ['!Nice legs!'], bela: ['Let {him} keep {his} breeches.'], marin: ['I shall treasure this.'] } },

  // ---- Grenades ----
  hotGrenade: { a: { bela: ['!Back! Everybody back!'], nela: ['Give me that.'], orel: ['Whose is this?'], iva: ['!Hot! Hot! Hot!'], marin: ['Why am I holding this?'] }, o: { bela: ['!{A}, put that down!'], nela: ['{A}. No.'], marin: ['!{A}!'] } },
  returned: { a: { bela: ['Yours, I think.'], nela: ['No, thank you.'], orel: ['You dropped this.'], iva: ['Catch!'], marin: ['We must decline.'] }, o: { iva: ['Good arm!'], orel: ['Ha.'] } },
  grenadeNear: { o: { bela: ['!Grenade!', '!That\'s lit!'], nela: ['Not again.', '!Grenade!', 'Oh, that\'s hissing.'], orel: ['Grenade.', 'Something\'s burning.'], iva: ['!Run! No, wait. RUN!', '!It\'s rolling! It\'s rolling!'], marin: ['!GRENADE!', 'Is that for us?'] } },
  ownGoal: { o: { bela: ['Poor devil.'], nela: ['Professionals.'], orel: ['Ha!'], iva: ['Did {he} just… | nela: {He} did.'], marin: ['Oh, that is embarrassing.'] } },

  // ---- Looking after each other ----
  tended: { v: { bela: ['Thank you. That\'s kind.'], nela: ['Don\'t make it pretty.'], orel: ['It\'s fine. Leave it.'], iva: ['Will it scar? Say yes.'], marin: ['Is it deep? Don\'t tell me.'] }, a: { bela: ['Hold still. There.'], nela: ['Don\'t cry on my sleeve.'], orel: ['Done.'], iva: ['Good as new!'], marin: ['I have seen this done once.'] } },
  tendSelf: { a: { bela: ['It\'s nothing.', 'I\'ve had worse from a mangle.'], nela: ['Ow. Ow. Done.', 'Nobody look.'], orel: ['Hm.', 'Seen worse on a mule.'], iva: ['With a bow on it.', 'Is red my colour?'], marin: ['I may faint.', 'It is only blood. Only mine.'] } },
  saved: { a: { bela: ['I\'ve got you. I\'ve got you.'], nela: ['Don\'t you dare.'], orel: ['Breathe, idiot.'], iva: ['Stay with me. Stay.'], marin: ['You still owe me money, {V}.'] }, o: { bela: ['Is {V} breathing?'], iva: ['!Come on, {V}!'] } },
  tendFoe: { a: { bela: ['{He}\'s bleeding, isn\'t {he}?'], nela: ['Don\'t get used to it.'], orel: ['Hold still, stupid.'], iva: ['You owe me one!'], marin: ['Do mention this to your captain.'] }, v: { red: ['Why?'], blue: ['…Thanks?'] }, o: { nela: ['Whose side are you on?'], bela: ['Good.'] } },
  knockedOut: { a: { bela: ['Sleep well.', 'That will ache tomorrow. Tomorrow you will have.'], nela: ['Down. Not dead.', 'Shh.'], orel: ['Out.', 'Should have ducked.'], iva: ['Good night!', 'Oh, that sounded hollow!'], marin: ['We shall talk later.', 'I do apologise.'] }, o: { bela: ['Is {he} breathing? Good.'], nela: ['Quick, while {he} dreams.'], orel: ['Clean.'], iva: ['Do you hear birds, {V}?'], marin: ['Now that is diplomacy.'] } },
  parried: { a: { bela: ['Not today.'], nela: ['Ha. No.'], orel: ['Too slow.'], iva: ['Again! Do it again!'], marin: ['Your wrist, {V}. Your wrist.', 'I had lessons.'] }, o: { bela: ['Good hands.'], nela: ['Show-off.'], orel: ['Neat.'], iva: ['Did you see that?'], marin: ['Textbook.'] } },
  sweep: { a: { bela: ['Everybody back!', 'Mind your heads!'], nela: ['Why is it so heavy?'], orel: ['Stand clear.'], iva: ['Wheee!'], marin: ['I would step back, if I were you. And you.'] }, o: { bela: ['Give {him} room!'], nela: ['I am staying over here.'], orel: ['Wide berth.'], iva: ['Can I have a turn?'], marin: ['Subtle.'] } },
  slash: { a: { bela: ['Coming through!'], nela: ['Excuse me.'], orel: ['Passing.'], iva: ['Mind the edge!'], marin: ['Pardon. Pardon.'] }, o: { orel: ['Fast.'], iva: ['Wait for me!'], bela: ['Come back here!'] } },
  braced: { a: { bela: ['That is far enough.'], nela: ['Stop means stop.'], orel: ['No farther.'], iva: ['Oh. Pointy, is it?'], marin: ['The queue ends here.'] }, o: { bela: ['Hold!'], marin: ['A persuasive argument.'] } },
  tiedUp: { a: { bela: ['Not too tight?'], nela: ['Try that one. Go on.'], orel: ['Like a deer.'], iva: ['With a bow!'], marin: ['Purely a formality.'] }, v: { red: ['You will regret this.', 'My nose itches.'], blue: ['Untie me and say that again.', 'My nose itches.'] }, o: { iva: ['Pretty knot.'], orel: ['Will hold.'], bela: ['Somebody watch {him}.'] } },
  untied: { v: { red: ['About time.'], blue: ['About time.'] }, o: { bela: ['They have cut {him} loose.'], nela: ['Oh, come on. That was a good knot.'], orel: ['{He}\'s free.'], iva: ['!Hey! We tied that one!'], marin: ['How disappointing.'] } },
  wakes: { v: { red: ['~My head…'], blue: ['~Who… where…'] }, o: { bela: ['{He}\'s coming round.'], nela: ['Morning.'], orel: ['{He}\'s up.'], iva: ['Look who is awake!'], marin: ['Ah. We were too slow.'] } },
  mateOut: { o: { bela: ['!{V}! Wake up!'], nela: ['{V}? Not now, {V}.'], orel: ['{V}\'s out.'], iva: ['!{V}! No sleeping!'], marin: ['Somebody slap {V}. Gently.'] } },
  'silly.tie': { a: { bela: ['So it does not wander off.'], nela: ['Nobody move. Good.'], orel: ['Practice.'], iva: ['Ta-da!'], marin: ['Every knot has its day.'] }, o: { nela: ['That was not going anywhere, {A}.'], marin: ['Is it a present?'] } },
  'no.tool': { a: { bela: ['I left that at home.'], nela: ['With what?'], orel: ['Need the right thing.'], iva: ['My pockets are empty!'], marin: ['I seem to be unequipped.'] } },
  carry: { a: { bela: ['Up we go.'], nela: ['You are lucky I like you.'], orel: ['Heavy.'], iva: ['Hold on tight!'], marin: ['I have a bad back, you know.'] }, o: { bela: ['Mind the head!'], iva: ['So romantic.'] } },
  freed: { v: { folk: ['Thank you. Thank you.', 'I can\'t feel my legs.', 'Are you with them?'], linne: ['My lace! What about my lace?'], greet: ['My stall! What about my stall?'], hanne: ['My stall! What about my stall?'], dorte: ['And who is minding the geese?'], rafe: ['Where is my fiddle?'], odo: ['Bless you. That is free today.'] }, a: { bela: ['With me. That\'s it.'], nela: ['Legs. Use them.'], orel: ['Come on. Up.'], iva: ['Dance with me! This way!'], marin: ['After me, {sir}.'] } },
  away: { v: { folk: ['Bless you!'] }, o: { bela: ['{n}. That makes {n}.'], nela: ['{n} out.'], iva: ['!Bye! Tell everybody!'], marin: ['Do mention our name!'], orel: ['{n}.'] } },
  folkDead: { o: { bela: ['No. No.'], nela: ['…'], orel: ['Damn them.'], iva: ['~That was {V}.'], marin: ['{V}. The name was {V}.'] } },
  folkHurt: { v: { folk: ['!Aah!', '!Help me!'], berte: ['!I only sell eggs!'], linne: ['!I only sell lace!'], rafe: ['!I only play the fiddle!'], tomas: ['!I only sell wine!'], odo: ['!I only collect for the bell!'] }, o: { bela: ['!Hey! Those are just people!'], iva: ['!Leave them alone!'], orel: ['Cowards.'], nela: ['Oh, you bastards.'] } },

  // ---- Being hit ----
  hurt: {
    v: { bela: ['Is that all?', 'Dent. Another dent.', 'I felt that one.', 'I have had softer landings.'], nela: ['!Ow!', 'That was my good coat.', 'Really? Me?', 'Ow. Noted.'], orel: ['Missed the important parts.', 'Tss.', 'Getting slow.'], iva: ['Not the face!', '!Ow! Rude!', 'Hey! I need that leg!'], marin: ['I felt that.', 'Ow. Ow. Ow.', 'I am unarmed! Nearly!', 'Do you know who I was?'] },
    o: { bela: ['!{V}! Are you all right?', 'Stay behind me, {V}.'], nela: ['They hit {V}.', '{V}, you\'re dripping.'], orel: ['{V}\'s hit.', 'Still standing, {V}?'], iva: ['!Hey! Pick on somebody else!', 'You all right, {V}?'], marin: ['I say!', 'That is my colleague!'] } },
  cold: { v: { bela: ['I can\'t feel my hands.'], nela: ['!C-c-cold!'], orel: ['Water\'s f-fresh.'], iva: ['!M-my teeth!'], marin: ['F-f-fascinating.'] }, o: { bela: ['{V} is turning blue!'], orel: ['{V}\'s lips are blue.'], iva: ['{V}! Keep moving!'], nela: ['Can {V} swim?'], marin: ['Would somebody…? {V} is freezing.'] } },
  choke: { v: { bela: ['~Can\'t… breathe.'], nela: ['~My eyes!'], orel: ['~Thick as soup.'], iva: ['~I can\'t sing in this.'], marin: ['~One word per breath. That is my limit.'] }, o: { bela: ['Cover your mouth, {V}!'], orel: ['{V}\'s coughing.'], marin: ['Is that {V}, or a goose?'] } },
  burnt: { v: { bela: ['!Hot! Hot!'], nela: ['!Ow! My sleeve!'], orel: ['Singed.'], iva: ['!I\'m on fire! Am I on fire?!'], marin: ['!My coat! My only coat!'] }, o: { bela: ['!{V}! You\'re smoking!'], orel: ['{V}\'s smoking.'], nela: ['{V} smells like bacon.'], iva: ['{V}, your hair!'], marin: ['Nobody panic. {V} is only slightly alight.'] } },
  badlyHurt: {
    v: { bela: ['Now I\'m annoyed.', '!Argh!'], nela: ['!Shit!', 'Oh, that\'s a lot of blood.'], orel: ['Bastard.', 'That one hurt.'], iva: ['!OW!', 'I need a new shirt.'], marin: ['That was uncalled for!', 'I should have stayed at court.'] },
    o: { bela: ['!Hold on, {V}!'], nela: ['{V} looks bad.'], orel: ['Hang on, {V}.'], iva: ['!{V}!'], marin: ['!{V}! Report!'] } },
  ambush: { v: { bela: ['Where did that come from?'], nela: ['!Who was that?!'], orel: ['Who shot?'], iva: ['!Coward!'], marin: ['Somebody is shooting at me!'] } },
  shrug: { v: { bela: ['Ha.', 'Good old plate.'] } },
  down: { o: { bela: ['!No!', '!{V}!'], nela: ['!{V}!', 'Get up. Get UP.', '!Somebody get {V}!'], orel: ['{V}. Damn it.'], iva: ['Somebody! {V}\'s down!'], marin: ['!{role} {full}! You will get up at once!'] } },
  dead: { o: { bela: ['…', '~I promised to bring everybody home.', '~Not {V}.'], nela: ['…', '~Shit.', '~{V}?'], orel: ['~Go well, {V}.', '…'], iva: ['No. No, no.', '~Get up, {V}. Please.'], marin: ['~I will write to the family.', '~I have no words. Me.'] } },
  letThem: { o: { bela: ['They\'ll hurt each other.', 'What are they even fighting about?'], nela: ['Not our quarrel.', 'Oh no. Anyway.'], orel: ['Let them.', 'Red. Blue. All the same boots.'], iva: ['Ooh. That looked painful.', 'I have two pennies on the blue one.'], marin: ['An internal matter.', 'And both sides pray for victory.'] } },
  drown: { v: { bela: ['!Cold!'], nela: ['!I can\'t swim!'], orel: ['!Hell, that\'s cold!'], iva: ['!COLD! COLD!'], marin: ['!This is NOT dignified!'] }, o: { bela: ['!Hold on! I\'m coming!'], nela: ['!{V} is in the water!'], orel: ['!{V}!'], iva: ['!{V} fell in!'], marin: ['!{V}!'] } },
  icebreak: { o: { bela: ['Steady. Steady.'], nela: ['Nope. Nope. Nope.'], orel: ['Two weeks. I said two weeks.'], iva: ['Whoa!'], marin: ['That was not my stomach.'] } },
  creak: { o: { bela: ['Did you hear that?'], nela: ['~What was that?'], orel: ['Listen.'], iva: ['Was that you? | marin: No.'], marin: ['It groaned. It groaned at me.'] } },

  // ---- Animals, crowds and machines ----
  ox: { o: { bela: ['!Ox! OX!', 'Somebody\'s dinner is leaving.'], nela: ['!Not this way, not this way!', 'I have never liked cows.'], orel: ['Never stand behind one.', 'She\'s had enough. Me too.'], iva: ['!Look at it GO!', 'I could ride that.'], marin: ['Make way for the gentleman!', 'The first sensible person here.'] } },
  scatter: { v: { folk: ['!They are shooting!', '!Run! RUN!', '!Mother!'], berte: ['!My eggs!'], greet: ['!My sausages!'] }, o: { bela: ['!Not that way!'], nela: ['And there they go.'], orel: ['Like hens.'], iva: ['!Come back! It was only a noise!'], marin: ['!Ladies! Gentlemen! In an orderly…! No.'] } },
  ferry: { o: { bela: ['He is not leaving without them. Is he?'], nela: ['There goes our boat. Nearly.'], orel: ['Ferryman. Always the first to go.'], iva: ['!Wait! Wait for us!'], marin: ['I believe that was for us.'] } },
  ferryGone: { o: { bela: ['He could have taken ten more.'], nela: ['And we paid him yesterday.'], orel: ['Walking it is.'], iva: ['He waved. Did you see? He waved.'], marin: ['I shall write to the guild.'] } },
  cannon: { a: { bela: ['!WHAT DID YOU SAY?'], nela: ['My fingers are still there. All of them.'], orel: ['Now THAT is a crossbow.'], iva: ['!AGAIN!'], marin: ['I declare this fair open.'] }, o: { bela: ['!Who gave {A} a cannon?!'], nela: ['My ears are bleeding. Are they?'], orel: ['Subtle.'], iva: ['!Do it again!'], marin: ['That will have been heard at court.'] } },
  lion: { a: { bela: ['Good lad. Good lion.'], nela: ['Who built this? I want to meet them.'], orel: ['Flowers. All that for flowers.'], iva: ['It upstaged me. A box with a key upstaged me.'], marin: ['I knew a king who had one of these.'] }, o: { bela: ['Look at that. Look at THAT.'], nela: ['Eleven gears. Twelve.'], orel: ['Doesn\'t eat, at least.'], iva: ['It sat! It SAT!'], marin: ['The better half of our government.'] }, v: { folk: ['Oh! Oh, how pretty.'], red: ['Is that… is that for me?'], blue: ['The lads won\'t believe this.'] } },
  jet: { a: { bela: ['Better than buckets.'], nela: ['Oh, I like this one.'], orel: ['Dog would hate it.'], iva: ['!Everybody gets a bath!'], marin: ['Do stand back. I have no idea what I am doing.'] }, o: { nela: ['Don\'t point that at me.'], iva: ['!My turn! My turn!'], orel: ['Aim lower.'], bela: ['Somebody thought about this.'], marin: ['The age of progress. It drips.'] } },

  // ---- The bell ----
  bell: { o: { bela: ['That\'s an alarm.'], nela: ['Wonderful.'], orel: ['That is not for church.'], iva: ['Is that for us?'], marin: ['We have been announced.'] } },
  relief: { o: { bela: ['Of course there are more.'], nela: ['Three. Fresh ones.'], orel: ['New boots. Hear that?'], iva: ['More audience!'], marin: ['Ah. The management.'] } },

  // ---- What people get up to with their things ----
  'item.goose': { a: { bela: ['Go on, girl.'], nela: ['There goes dinner.'], orel: ['Seran goose. They bite.'], iva: ['Go get {him}!'], marin: ['Fly, my friend.'] }, v: { red: ['!Get it off! GET IT OFF!'], blue: ['!What the— a GOOSE?!'] }, o: { bela: ['That was for Sunday!'], orel: ['Hahaha!'], nela: ['I love that goose.'], iva: ['!GOOSE!'] } },
  'item.whistle': { a: { bela: ['Loud.', 'That carries.'], nela: ['Ow. My own ears.', 'Yes, over here. Hello.'], orel: ['My boy could do that with two fingers.', 'Heel.'], iva: ['Attention, everybody!', 'And now, the main act!'], marin: ['Attention, please!', 'Gentlemen! A word!', 'I used to conduct with this.'] }, o: { orel: ['Every dog in Lisse heard that.', 'Dogs are answering.'], nela: ['Subtle.', 'Who gave Marin a whistle?'], bela: ['My ears, {A}.'], iva: ['Do a tune!'], marin: ['That was nearly an F.'] } },
  'item.brandy': { v: { bela: ['Just the one.'], nela: ['Burns. Good.'], orel: ['Plum.'], iva: ['One more!'], marin: ['♪ Oh, the miller had a daughter…'], red: ['♪ Maud, sweet Maud…'], blue: ['You\'re all right, you know that?'], folk: ['Oh, that\'s strong.'] }, o: { nela: ['Leave some.'], bela: ['It\'s not even noon.'] } },
  'item.cards': { a: { marin: ['Penny a point?'], iva: ['Pick one. Any one.'], nela: ['I cheat. Fair warning.'], bela: ['Your turn.'], orel: ['Three cards.'] }, v: { red: ['Well… one round.'], blue: ['Deal me in.'], folk: ['Now? Really?'] }, o: { orel: ['Cards. In a battle.'], nela: ['Unbelievable.'] } },
  'item.sausage': { v: { bela: ['Who made this? It\'s good.'], nela: ['What\'s in it? No. Don\'t.'], orel: ['Needs mustard.'], iva: ['Mmf. Fanks.'], marin: ['Is there a fork?'], red: ['Is that pork?'], blue: ['First meal since Tuesday.'], folk: ['Oh. Thank you.'] } },
  'item.flour': { a: { bela: ['That was for bread.'], nela: ['Poof.'], orel: ['Waste of flour.'], iva: ['It\'s snowing!'], marin: ['My coat!'] }, o: { orel: ['Achoo.'], iva: ['Everybody looks so old!'] } },
  'item.blanket': { a: { bela: ['I want that back.'], nela: ['Good night.'], orel: ['Shh.'], iva: ['Guess who!'], marin: ['Lights out, {sir}.'] }, v: { red: ['!Who turned off the sun?!'], blue: ['!I can\'t see! I can\'t see!'] } },
  'item.steal': { a: { nela: ['{He} won\'t need it.'], iva: ['Finders, keepers.'], marin: ['A loan.'], orel: ['Mine now.'], bela: ['I\'ll give it back later.'] } },
  'item.rope': { a: { iva: ['Up, over, and nobody claps.'], bela: ['Not made for climbing, me.'], nela: ['I hate heights.'], orel: ['Good rope.'], marin: ['Do not look at my legs.'] }, o: { orel: ['Show-off.'], bela: ['Careful up there!'] } },
  toss: { a: { bela: ['Here. Careful.'], nela: ['Think fast.'], orel: ['Yours.'], iva: ['Catch!'], marin: ['For you, with compliments.'] }, v: { bela: ['Got it.'], nela: ['You throw like a clerk.'], orel: ['Hm. Thanks.'], iva: ['Got it! Did you see?'], marin: ['Ah! Ow. Thank you.'] } },
  tossGoose: { v: { bela: ['Easy, girl. Easy.'], nela: ['!Why would you throw that?!'], orel: ['!Ow! It bit me!'], iva: ['!Goose! Flying goose!'], marin: ['!No. No! NO!'] }, a: { iva: ['Special delivery!'], nela: ['Not my problem any more.'], bela: ['Sorry, girl.'] } },
  indecisive: { o: { orel: ['Pick one, {A}.'], nela: ['Having trouble, {A}?'], bela: ['Take your time.'], marin: ['The dagger goes better with the shoes.'], iva: ['Try the other one again!'] } },
  honk: { a: { marin: ['It does that when I think.'], nela: ['That wasn\'t me.'], bela: ['Shh, girl.'], orel: ['Quiet, dinner.'], iva: ['We are a duet!'] }, o: { orel: ['Is your bag honking? | {A}: No.'], nela: ['Tell your bag to shut up.'] } },
  acrobat: { a: { iva: ['And she lands it!', 'Thank you! No, really!', 'Did you see that?'], bela: ['Never again.'], nela: ['I hated that.'], orel: ['Hup.'], marin: ['I am alive. Am I alive?'] }, o: { nela: ['I have seen sacks land better.'], bela: ['!Careful!'], orel: ['Fine, that was good.'] } },
  poked: { v: { folk: ['Excuse me!', 'Hands off!'], bela: ['Hey, hey.'], nela: ['Do that again. I dare you.'], orel: ['What.'], iva: ['Are we dancing?'], marin: ['May I help you?'] } },

  // ---- Orders without any sense ----
  'silly.self': { a: { bela: ['Somebody has to.', 'I had that coming.'], nela: ['I know what I did.', 'It\'s cheaper than drinking.'], orel: ['Helps me think.', 'Awake now.'], iva: ['One-woman show!', 'I never miss me.'], marin: ['We have had words, he and I.', 'I respect my opinion.'] }, o: { bela: ['{A}, love. Sit down a moment.'], nela: ['Saves us the trouble.', 'Who\'s winning?'], orel: ['Fair.', 'Harder.'], iva: ['Can I have a go?'], marin: ['An internal conflict.'] } },
  'silly.tend': { a: { bela: ['There, there.'], nela: ['What? It was cracked.'], orel: ['It asked.'], iva: ['All better!'], marin: ['It is the gesture that counts.'] }, o: { bela: ['That was a good bandage.'], nela: ['Are you feeling all right, {A}?'], orel: ['That is a {thing}.'], iva: ['Do me next!'], marin: ['Will it live?'] } },
  'silly.goad': { a: { bela: ['And I meant it.'], nela: ['It knows what it did.'], orel: ['It was looking at me.'], iva: ['It started it!'], marin: ['I feel better now.'] }, o: { bela: ['Leave the {thing} alone.'], nela: ['You showed it.'], orel: ['It can\'t hear you.'], iva: ['Good one!'], marin: ['It has not replied.'] } },
  'silly.coordinate': { a: { bela: ['It\'s good to practise.'], nela: ['It listens better than you do.'], orel: ['Now it knows.'], iva: ['It loves the plan!'], marin: ['No questions? Excellent.'] }, o: { bela: ['Who are you talking to?'], nela: ['The {thing} seems keen.'], orel: ['Has it any questions?'], iva: ['Tell it about me!'], marin: ['A better audience than the emperor.'] } },
  'silly.attack': { a: { bela: ['Take that… {thing}.'], nela: ['I don\'t want to talk about it.'], orel: ['Testing the edge.'], iva: ['Defend yourself!'], marin: ['Ow. It won.'] }, o: { bela: ['What did it do to you?'], nela: ['Careful. It might hit back.'], orel: ['It surrendered.'], iva: ['My money is on the {thing}.'], marin: ['A fair fight, at last.'] } },
  'silly.push': { a: { bela: ['It\'s heavier than me.'], nela: ['It won\'t budge.'], orel: ['Solid.'], iva: ['It moved! It did!'], marin: ['Immovable. I respect that.'] }, o: { nela: ['Try asking it nicely.'], orel: ['It lives there.'], bela: ['You\'ll hurt yourself.'], iva: ['Push harder!'], marin: ['It was here first.'] } },
  'silly.spark': { a: { nela: ['It\'s warmer now.', 'Tiny bit of heat. For the poor thing.'] }, o: { orel: ['You are heating a {thing}.'], bela: ['Are you cold?'], iva: ['Is it done yet?'], marin: ['Cooking, are we?'] } },
  'silly.tamper': { a: { nela: ['No moving parts. Boring.', 'Nothing to undo. Sad.'] }, o: { orel: ['Broken already?'], bela: ['Let it be, Nela.'], iva: ['Did it click?'], marin: ['Outwitted by a {thing}.'] } },
  'silly.read': { a: { nela: ['Nothing going on in there.'], marin: ['It has nothing to say.', 'A closed book.'] }, o: { orel: ['It\'s a {thing}.'], iva: ['What does it think of me?'], bela: ['And? What does it say?'] } },
  'silly.use': { a: { bela: ['I just wanted to see.'], nela: ['Worth a try.'], orel: ['Hm. No.'], iva: ['Nothing? Really?'], marin: ['One learns by doing.'] }, o: { bela: ['What are you doing?'], nela: ['Why?'], orel: ['Hm.'], iva: ['Ooh, let me try!'], marin: ['Fascinating.'] } },
  'silly.air': { a: { bela: ['Draughty.'], nela: ['Whoosh.'], orel: ['Wind.'], iva: ['Feel that breeze?'], marin: ['How refreshing.'] }, o: { orel: ['My hat!'], iva: ['Do my hair next!'] } },
  sillyAgain: { o: { bela: ['Is everything all right at home, {A}?', 'Maybe have a rest, {A}.'], nela: ['Take your time. We\'re only being shot at.', 'I\'m not even going to ask.'], orel: ['We are working here.', 'Again?'], iva: ['Don\'t stop now!'], marin: ['I would like it noted that there are soldiers present.', 'And they call me the odd one.'] } },
  insulted: { v: { bela: ['Fuck off, {A}.', 'Oh, fuck off.'], nela: ['Fuck off.'], orel: ['Fuck off.'], iva: ['!Fuck off!', 'Fuck off! Do another one!'], marin: ['With all due respect: fuck off.'] } },

  // By the friend whose wound they have only just dressed.
  insultedNurse: { v: { bela: ['Fuck off. And keep that dry.'], nela: ['Fuck off. I can take it off again.'], orel: ['You\'re welcome. Fuck off.'], iva: ['Fuck off! I did you a bow and everything!'], marin: ['So that is gratitude. Fuck off.'] } },
  ripped: { a: { bela: ['Oh. Somebody did that with care.'], nela: ['Well, it wasn\'t healing.'], orel: ['Patient\'s dead.'], iva: ['It was only a flesh wound!'], marin: ['I shall need a second opinion.'] }, o: { bela: ['Aw. That was holding.'], nela: ['Did it hurt?'], orel: ['Good linen, that was.'], iva: ['Be gentle with it!'], marin: ['The patient has opened up.'] } },

  // ---- Orders that nobody can carry out ----
  'no.wall': { a: { bela: ['That\'s a wall, love.'], nela: ['Through that? I\'m good. Not that good.'], orel: ['Wall.'], iva: ['If I were very, very thin…'], marin: ['There appears to be some architecture.'] } },
  'no.reload': { a: { bela: ['Where would the bolt go?'], nela: ['It\'s always loaded. Look, a sharp end.'], orel: ['Doesn\'t shoot.'], iva: ['Click! No?'], marin: ['I am afraid it only does the one thing.'] } },
  'no.reach': { a: { bela: ['Too far.', 'My arms end here.'], nela: ['I\'m not that tall.', 'From here? No.'], orel: ['Too far.', 'Closer.'], iva: ['If only I had wings.', 'Can\'t reach!'], marin: ['I would need a ladder and a year.', 'Alas, no.'] } },
  'no.sight': { a: { bela: ['Where? I can\'t see it.'], nela: ['I\'d have to see it.'], orel: ['Can\'t see it.'], iva: ['See what?'], marin: ['Behind what, exactly?'] } },
  'no.strength': { a: { bela: ['Need a breather.', 'My legs say no.'], nela: ['My head is empty.', 'Can\'t. Tired.'], orel: ['Later.', 'Done for now.'], iva: ['Intermission!', 'I\'m spent.'], marin: ['My mind is elsewhere. Asleep.', 'Not one step.'] } },
  'no.hands': { a: { bela: ['Hands are full.'], nela: ['With what? My teeth?'], orel: ['Hands full.'], iva: ['I juggle, but not like this.'], marin: ['I have only the two.'] } },
  'no.way': { a: { bela: ['Can\'t get through.'], nela: ['Somebody\'s in the way.'], orel: ['Blocked.'], iva: ['Excuse me? Excuse me!'], marin: ['After you. No, after you.'] } },
  'no.bolts': { a: { bela: ['Empty.'], nela: ['It\'s empty.'], orel: ['No bolts.'], iva: ['It just goes click.'], marin: ['It appears to be out of… sticks.'] } },
  'no.else': { a: { bela: ['Can\'t be done.'], nela: ['No.'], orel: ['No.'], iva: ['How?'], marin: ['I think not.'] } },

  // ---- The others ----
  'foe.spots': { a: { red: ['!Hey! You there!', '!We\'ve got company!', 'Who goes there?'], blue: ['Who the hell are you?', '!Look who\'s here!'] } },
  'foe.kinetic': { a: { red: ['It moved! By itself!', '!Kinetics!'], blue: ['Did you see that?!', 'They\'re pushers! Look out!'] } },
  'foe.grenade': { a: { red: ['Catch!'], blue: ['Present for you!', 'Here! Share it!'] } },
  'foe.hits': { a: { red: ['Got one!', 'Stay out of this!'], blue: ['That\'s how we do it!', 'Ha!'] } },
  fever: { o: { bela: ['She is burning up.'], nela: ['How far is it still?'], orel: ['Fever. I have seen that in deer.'], iva: ['!Hold on, Ysa!'], marin: ['She is dictating. Somebody should write it down.'] } },
  failing: { o: { bela: ['No. No, no.'], nela: ['~Do not look at her. Walk.'], orel: ['Not long now.'], iva: ['Ysa? Ysa!'], marin: ['~Dear lady. A little further.'] } },
  tow: { o: { bela: ['Is that our boat they want?'], nela: ['Six oars. Punctual. I hate that.'], orel: ['Boat.'], iva: ['We have company! More company!'], marin: ['Ordel is early. Ordel is never early.'] } },
  towFast: { o: { bela: ['They are tying up. Our boat!'], nela: ['A knot. I can undo a knot. From over there.'], orel: ['Six more who have seen us.'], iva: ['!Wait for us!'], marin: ['I believe this is called the last minute.'] } },
  'folk.fear': { v: { folk: ['~I can\'t move.', '~Please, please, please.', '~Not today. Please not today.', '~Not again. Not again.'] } },
};
