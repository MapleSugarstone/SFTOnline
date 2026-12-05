// The pause menu's rules for this game. P (Escape on the page) pauses and resumes a fight, and K while paused goes
// back to the title. The game reads neither key unless a player binds one in its controls menu. Quitting mid-fight
// would leave the fighters' scripts and clones running, so going back is a green flag press.
import type { PauseRule } from '../engine/runtime.ts';
import { inPlay } from './screens.ts';

export const pauseRule: PauseRule = {
  pauseKey: 'P',
  quitKey: 'K',
  quitLabel: 'Back to title',
  canPause: inPlay,
  quit: (rt) => rt.greenFlag(),
};
