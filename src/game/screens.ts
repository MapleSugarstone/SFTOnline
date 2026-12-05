// Which screen the game shows. The pause menu, the online key mapping and the tools' summaries read it. The menus
// are clicked with the mouse, and only fights read the players' keys, so every key belongs to its player's seat.
import { toStr } from '../engine/cast.ts';
import type { Runtime } from '../engine/runtime.ts';
import { fightRunning } from './replays.ts';

const stageVar = (rt: Runtime, name: string) => rt.stage.v[rt.stage.sprite.def.varNames?.[name] ?? ''];

/** True while a fight runs, including its end, where the game waits for Space. */
export function inPlay(rt: Runtime): boolean {
  return fightRunning({ v: (n) => stageVar(rt, n), shown: (s) => rt.getSpriteTargetByName(s)?.visible ?? false });
}

/** Keys always belong to their player's seat in this game. */
export function seatScreen(_rt: Runtime): boolean {
  return true;
}

/** One line about the game's state for tool output. */
export function describe(rt: Runtime): string {
  const v = (n: string) => toStr(stageVar(rt, n));
  const backdrop = rt.stage.sprite.costumes[rt.stage.currentCostume]?.name;
  const shown = [...new Set(rt.drawList.filter((t) => t.visible).map((t) => t.name))];
  return `menu=${v('MenuType?')} p1=${v('P1_Character')} p2=${v('P2_Character')} map=${v('Map')} lives=${v('P1_Life')}/${v('P2_Life')} backdrop=${backdrop} play=${inPlay(rt)} shown=[${shown.join(',')}]`;
}
