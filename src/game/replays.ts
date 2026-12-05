// Which frames make up a match a replay records, and what the Replays screen calls it.
import { toStr, type Value } from '../engine/cast.ts';
import type { Runtime } from '../engine/runtime.ts';

/** The game's state after one frame, read from the live runtime or from a snapshot of a confirmed online frame. */
export interface MatchView {
  /** A stage variable by its name in the project. */
  v(name: string): Value;
  /** A stage list by its name in the project. */
  l(name: string): Value[];
  /** Whether a stage script started by this broadcast (upper case) is running. */
  running(message: string): boolean;
  /** Whether a sprite's original is shown. */
  shown(sprite: string): boolean;
}

export interface MatchInfo {
  mode: string;
  fighters: string[];
  stage: string;
}

/** Fighter names as character select shows them, by `P1_Character` and `P2_Character`. 0 is the practice sandbag. */
const FIGHTERS = ['Sandbag', 'Phantom', 'Gnaw', 'Arc', 'Xavier', 'Edward'];
/** Map names as map select shows them, by `Map`. */
const MAPS = ['Battlefield', 'Bridge', 'Dark Rooms', 'Glacier'];

/**
 * A fight runs from the match start until the game goes back to a menu: the menu type stays at map select (8) or
 * practice (-1), and the Ready button that starts it is hidden.
 */
export function fightRunning(s: Pick<MatchView, 'v' | 'shown'>): boolean {
  const menu = toStr(s.v('MenuType?'));
  return (menu === '8' || menu === '-1') && !s.shown('Button2');
}

/** The match running in `s`, or null while no versus match is running. Practice against the sandbag is left out. */
export function matchInfo(_rt: Runtime, s: MatchView): MatchInfo | null {
  if (!fightRunning(s) || toStr(s.v('P2_Character')) === '0') return null;
  const fighters = [s.v('P1_Character'), s.v('P2_Character')].map((c) => FIGHTERS[Number(c)] ?? `Fighter ${toStr(c)}`);
  const stage = MAPS[Number(s.v('Map'))] ?? `Map ${toStr(s.v('Map'))}`;
  return { mode: 'Versus', fighters, stage };
}
