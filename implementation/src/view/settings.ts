import { type LookId, offered } from './looks.ts';
// What the player has chosen for ears and patience. Kept by the browser.
export type Settings = { sound: number; music: number; ambience: number; talk: 'all' | 'few' | 'off'; look: LookId; /** Whether the main menu moves. */ motion: boolean; /** Which defaults these settings have seen. */ v: number };
const KEY = 'pear-tree-settings';
export const settings: Settings = { sound: .7, music: .5, ambience: .5, talk: 'all', look: 'captain', motion: true, v: 2 };
try { Object.assign(settings, ((s: Partial<Settings>) => (s.v === 2 ? s : { ...s, look: 'captain', v: 2 }))(JSON.parse(localStorage.getItem(KEY) ?? '{}'))); } catch { /* Then as it was. */ }
if (!offered().includes(settings.look)) settings.look = 'captain';
export const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* fine */ } };
