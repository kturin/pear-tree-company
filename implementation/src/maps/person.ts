// Turns a line of data into a person.
import type { Person, SkillId, WeaponKind } from '../rules/types.ts';
import { concentrationRegain, fullHealth, fullStamina } from '../rules/data.ts';

export type Sheet = Pick<Person, 'id' | 'name' | 'role' | 'faction' | 'x' | 'y' | 'physical' | 'mental' | 'kinetic' | 'armour' | 'skills'>
  & { weapon: WeaponKind; low?: boolean; grenades?: number; caution?: number; look?: string; frozen?: boolean };

export function makePerson(c: Sheet): Person {
  const p: Person = {
    id: c.id, name: c.name, role: c.role, faction: c.faction, x: c.x, y: c.y, low: c.low ?? false,
    physical: c.physical, mental: c.mental, kinetic: c.kinetic,
    health: 0, stamina: 0, concentration: 0, spent: 0, walked: 0, armour: c.armour,
    weapon: c.weapon === 'fists' ? null : { kind: c.weapon, unloaded: 0, jammed: false }, grenades: c.grenades ?? 0, holding: null, skills: [...c.skills],
    prepared: null, swinging: false, condition: 'able', roundsLeft: 0, stable: false, out: 0, tied: false, tended: false, legHurt: false, breeches: false, hat: true, hidden: false, look: c.look, tools: [], roused: 0, rallied: false, carries: null, tows: null, wet: 0, frozen: c.frozen ?? false, panic: null, bound: null, inWell: false, inWater: 0, sharedArmour: 0,
    goadedBy: null, answers: true, caution: c.caution ?? 0.5, handled: [], post: { x: c.x, y: c.y },
  };
  p.health = fullHealth(p); p.stamina = fullStamina(p);
  // Whoever starts a fight or is surprised by it begins with one turn's worth.
  p.concentration = concentrationRegain(p);
  return p;
}

