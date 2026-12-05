// Each player's own keys, kept in this browser, and the keys the game reads for each seat. The game reads its keys
// from the stage's `CUSTOMKEYS` list, which its controls menu edits: items 1 to 6 are Player 1's Left, Right,
// Attack, Shield, Jump and Combo, and items 7 to 12 are Player 2's Left, Right, Attack, Combo, Jump and Shield.
// Online, each player's presses are translated to their own seat's keys before they are sent, so players can use the
// same keys. On one computer, a player's own keys are translated to Player 1's.
import { keyArgToName } from '../engine/io.ts';
import type { Value } from '../engine/cast.ts';
import type { Runtime } from '../engine/runtime.ts';
import { STORAGE_PREFIX } from '../game/page.ts';

/** The game's buttons, in the same order as each seat's keys. Attack also drops through platforms. */
export const ACTIONS = ['Left', 'Right', 'Attack', 'Shield', 'Jump', 'Combo'];
/** The keys the game starts with for each seat, in `ACTIONS` order, as the engine names them. */
export const DEFAULT_KEYS: string[][] = [
  ['A', 'D', 'S', 'Q', 'W', 'E'],
  ['4', '6', '5', '9', '8', '7'],
];
/** Where each seat's buttons sit in `CUSTOMKEYS`, counting from 0, in `ACTIONS` order. */
const LIST_SLOTS: number[][] = [
  [0, 1, 2, 3, 4, 5],
  [6, 7, 8, 11, 10, 9],
];

/**
 * Buttons of the standard controller layout, by button index, and the action each presses. A attacks, B uses the
 * combo attack, X and Y jump, and the shoulders and triggers shield. The D-pad and the left stick move, and up jumps.
 */
export const PAD_BUTTONS: [number, string][] = [
  [0, 'Attack'],
  [1, 'Combo'],
  [2, 'Jump'],
  [3, 'Jump'],
  [4, 'Shield'],
  [5, 'Shield'],
  [6, 'Shield'],
  [7, 'Shield'],
];

/** The touch controls' buttons in place order: the face buttons top, left, right and bottom. */
export const DEFAULT_TOUCH_BUTTONS = ['Jump', 'Shield', 'Combo', 'Attack'];

const LIST = 'CUSTOMKEYS';
const BUTTONS = ACTIONS.length;
const STORE_KEY = `${STORAGE_PREFIX}.controls`;
const TOUCH_KEY = `${STORAGE_PREFIX}.touchButtons`;

/** The game's key list, which the in-game controls menu edits. */
function keyList(rt: Runtime): Value[] | undefined {
  const prop = rt.stage.sprite.def.listNames?.[LIST];
  return prop === undefined ? undefined : rt.stage.l[prop];
}

const keyName = (v: Value | undefined): string => (v === '' || v === undefined ? '' : keyArgToName(v));

/** The keys the game reads for a seat right now, in `ACTIONS` order. */
export function seatKeys(rt: Runtime, seat: number): string[] {
  const list = keyList(rt);
  const slots = LIST_SLOTS[seat];
  if (!list || !slots) return DEFAULT_KEYS[seat] ?? [];
  return slots.map((i) => keyName(list[i]));
}

/**
 * Replaces each pressed key of the player's own controls with the seat's key for the same button.
 * Other pressed keys pass through, except keys the seat uses, which only count when bound in `own`.
 */
export function translateKeys(pressed: string[], own: string[], seat: string[]): string[] {
  const out = new Set<string>();
  own.forEach((k, i) => {
    if (k && seat[i] && pressed.includes(k)) out.add(seat[i]);
  });
  for (const k of pressed) if (!own.includes(k) && !seat.includes(k)) out.add(k);
  return [...out];
}

/** The keys this player set under Controls, or null when they never set any. */
export function savedControls(): string[] | null {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null');
    if (Array.isArray(v) && v.length === BUTTONS && v.every((k) => typeof k === 'string')) return v;
  } catch {
    // Storage may be blocked or hold an older format.
  }
  return null;
}

export function loadControls(): string[] {
  return savedControls() ?? [...DEFAULT_KEYS[0]];
}

export function saveControls(keys: string[]): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(keys));
  } catch {
    // Storage may be blocked.
  }
}

/** Which action each touch button has, from `DEFAULT_TOUCH_BUTTONS` in the player's order. */
export function loadTouchButtons(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(TOUCH_KEY) ?? 'null');
    if (Array.isArray(v) && v.length === DEFAULT_TOUCH_BUTTONS.length && DEFAULT_TOUCH_BUTTONS.every((a) => v.includes(a))) return v;
  } catch {
    // Storage may be blocked.
  }
  return [...DEFAULT_TOUCH_BUTTONS];
}

export function saveTouchButtons(buttons: string[]): void {
  try {
    localStorage.setItem(TOUCH_KEY, JSON.stringify(buttons));
  } catch {
    // Storage may be blocked.
  }
}
