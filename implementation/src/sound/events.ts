// Which sound belongs to what has just happened.
import type { Entry, World } from '../rules/types.ts';
import { inside, tileAt } from '../rules/world.ts';

/** Messages are matched from the top. The first one that fits counts. */
const NOTES: [RegExp, string][] = [
  // Words, thoughts and insults make no noise, whatever they are about.
  [/insults|explains|learns|nothing about|at cards|through the door:|says|looks at|counts|polite/, ''], [/(into the bag|on the ground)\.$/, 'cloth'], [/hurls|nudges/, ''],
  [/the ox (bellows|has had)|nowhere to go, and stamps/i, 'moo'], [/whistle(s again| from the river)/, 'whistle'], [/The ferry leaves/, 'bell'], [/lion (gets up|sits)|turns the key|the catch|flywheel (slows|stops)|leans on the crank|turns the .* around|rams the ball|ball (rolls|goes into|breaks|stops)|brake/, 'wood'], [/lever of the fire|into the fire engine|makes a puddle/, 'splash'],
  [/bell begins/, 'bell'], [/blows the whistle/, 'whistle'], [/bag breaks|bottle breaks|shatters/, 'glass'], [/goose|'s bag (honks|hisses|complains|sings|is|grumbles|has)/i, 'honk'], [/reload/, 'reload'],
  [/bandage|keeps .* alive|tends |sews|bites the thread/, 'tear'], [/drinks|drains|empties the bottle|pours|swallow/, 'drink'], [/lights (a|the) grenade|burning grenade|fuse/, 'fuse'],
  [/crowbar|knocks|\bnails?\b|hammers|\bbar\b|on it with a stone|back door wins|\brings\b|snaps|pops out|comes (out|apart)/, 'wood'], [/jams|buckle|\bpin\b|latch|bolt slides|lock|knot|a click/, 'click'], [/glows?\b|spark|heats|warmer|smoulder/, 'spark'], [/gate (swings|opens|falls)|door (opens|swings|gives)|torn open|opens the (door|gate)/, 'gate'], [/sizzles|goes out|put out|steam/, 'hiss'],
  [/splash|into the (river|water|well)|floats|through the ice/, 'splash'], [/\bice\b.*(crack|holds)|crack.*\bice\b/, 'ice'], [/draws|puts away|takes out|picks up|puts|hands|toss|throws|drops|sack bursts|blanket|pocket|shuffle|sleeve/, 'cloth'],
];
export function soundOf(e: Entry, w: World): { name: string; k?: number } | null {
  const at = e.at ?? e.from, text = e.text ?? '';
  switch (e.t) {
    case 'step': { if (e.kind === 'jump') return { name: 'swing', k: .6 }; const t = at && inside(w, at) ? tileAt(w, at) : null; return { name: !t ? 'grass' : t.ground === 'wood' || t.roof ? 'plank' : t.ground === 'ice' || t.snow || w.mission === 'ice' ? 'snow' : t.grass ? 'grass' : 'stone' }; }
    case 'shot': if (e.kind === 'cannon') return null; return { name: e.kind === 'arquebus' || e.kind === 'pistol' ? 'gun' : 'bow' };
    case 'melee': if (e.kind === 'parry') return { name: 'clang' }; return { name: 'swing' };
    case 'throw': return { name: 'swing' };
    case 'gust': return { name: e.kind === 'jet' ? 'splash' : 'gust' };
    case 'blast': return { name: (e.radius ?? 0) > 1 ? 'bigblast' : 'blast' };
    case 'flash': return { name: e.kind === 'cannon' ? 'bigblast' : 'ignite' };
    case 'soak': return { name: e.kind === 'splash' ? 'splash' : 'hiss' };
    case 'harm': return { name: !e.n ? /cold water|smoke/.test(text) ? 'cloth' : 'clang' : /blade|dagger|pike|bolt|shot/.test(text) ? 'cut' : /fire|smoke/.test(text) ? 'hiss' : /cold water/.test(text) ? 'splash' : 'thud', k: e.n && e.n < 10 ? .5 : 1 };
    case 'down': case 'dead': return { name: 'fall' };
    case 'break': return { name: e.kind === 'ice' || e.kind === 'floes' ? 'ice' : e.kind === 'house' ? 'collapse' : e.kind === 'gate' ? 'gate' : e.kind === 'net' ? 'stones' : 'crash' };
    case 'note': { if (e.kind === 'creak') return { name: 'creak' }; if (e.kind === 'out') return { name: 'fall' }; if (e.kind === 'tied' || e.kind === 'freed') return { name: 'cloth' }; if (e.kind === 'tire') return null; const n = NOTES.find(([r]) => r.test(text))?.[1]; return n ? { name: n } : null; }
    default: return null;
  }
}
