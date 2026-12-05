import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import type { Runtime } from '../../src/engine/runtime.ts';
import { decodeMaskSet } from '../../src/engine/masks.ts';
import { decodeColorSet } from '../../src/engine/colors.ts';
import { installColors, installSilhouettes } from '../../src/game/silhouettes.ts';

export const MASK_FILE = path.resolve(import.meta.dirname, '../../src/game/masks.bin');
export const COLOR_FILE = path.resolve(import.meta.dirname, '../../src/game/colors.bin');

export function loadSilhouettes(rt: Runtime): void {
  if (fs.existsSync(MASK_FILE)) installSilhouettes(rt, decodeMaskSet(new Uint8Array(zlib.gunzipSync(fs.readFileSync(MASK_FILE)))));
  if (fs.existsSync(COLOR_FILE)) installColors(rt, decodeColorSet(new Uint8Array(zlib.gunzipSync(fs.readFileSync(COLOR_FILE)))));
}
