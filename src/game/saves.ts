// What the page keeps between visits: the game's settings and key bindings. The game has no progress to save.
// The music setting is left out, because the sound button's picture and the music volume follow it only after a click.
import type { Runtime } from '../engine/runtime.ts';

/** The stage lists that hold the player's settings, by their names in the project. */
export const SAVE_LISTS: string[] = ['CUSTOMKEYS'];

/** The stage variables that hold the player's settings, by their names in the project. */
export const SAVE_VARS: string[] = ['StockLife?', 'Particles?', 'DynamicMap?'];

/** True when every question the game asks wants a code, so the question box also takes a text file as the answer. */
export const CODE_ANSWERS = false;

/** Stage lists whose monitors the page never draws. */
export const HIDDEN_LISTS: string[] = [];

/** The game shows no code to copy. */
export function shownCode(_rt: Runtime): { code: string; name: string } | null {
  return null;
}
