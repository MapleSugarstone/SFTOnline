// Dumps costume metadata, normalized vector sources and touching masks from the reference renderer.
// Writes out/ref-meta.json, out/svg/<md5ext> and src/game/masks.bin.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { openReference, ROOT } from './lib/reference.ts';
import { COLOR_FILE, MASK_FILE } from './lib/silhouettes.ts';
import { encodeMaskSet, packMask, type MaskSet } from '../src/engine/masks.ts';
import { encodeColorSet, packColors, type ColorSet } from '../src/engine/colors.ts';

// Masks for every sprite. A big project should list only the sprites that test touching and the sprites they test,
// which `grep -o "touching[a-zA-Z]*([^)]*)" out/dec/*.txt` shows (examples/scrunkle/ref-dump-touching.ts).
const project = JSON.parse(fs.readFileSync(path.join(ROOT, 'sb3', 'project.json'), 'utf8'));
const TOUCHING: string[] = project.targets.filter((t: { isStage: boolean }) => !t.isStage).map((t: { name: string }) => t.name);

const ref = await openReference();
const H = (fn: string, ...args: unknown[]) => ref.page.evaluate(([f, a]) => (window as any).H[f as string](...(a as unknown[])), [fn, args] as const);
const meta = await H('meta');
fs.mkdirSync(path.join(ROOT, 'out', 'svg'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'out', 'ref-meta.json'), JSON.stringify(meta));

let svgs = 0;
for (let start = 0; ; start += 200) {
  const { total, items } = (await H('svgSources', start, 200)) as { total: number; items: { md5ext: string; src: string }[] };
  for (const it of items) {
    const comma = it.src.indexOf(',');
    const body = it.src.slice(0, comma).includes(';base64') ? Buffer.from(it.src.slice(comma + 1), 'base64').toString('utf8') : decodeURIComponent(it.src.slice(comma + 1));
    fs.writeFileSync(path.join(ROOT, 'out', 'svg', it.md5ext), body);
    svgs++;
  }
  if (start + 200 >= total) break;
}

const set: MaskSet = {};
for (const name of TOUCHING) {
  const got = (await H('silhouettes', [name])) as Record<string, { w: number; h: number; bits: string }[]>;
  for (const [sprite, list] of Object.entries(got)) set[sprite] = list.map((m) => packMask(m.w, m.h, new Uint8Array(Buffer.from(m.bits, 'base64'))));
}
fs.writeFileSync(MASK_FILE, zlib.gzipSync(encodeMaskSet(set), { level: 9 }));
console.log('meta targets', (meta as unknown[]).length, 'svg sources', svgs, 'masked sprites', Object.keys(set).length, 'mask file bytes', fs.statSync(MASK_FILE).size);

// Touching-color tests blend every visible target under the tested pixels, so every target's pixels are needed.
const colors: ColorSet = {};
const everyTarget = ['_stage_', ...TOUCHING];
for (let i = 0; i < everyTarget.length; i += 8) {
  const got = (await H('colorData', everyTarget.slice(i, i + 8))) as Record<string, { w: number; h: number; rgba: string }[]>;
  for (const [name, list] of Object.entries(got)) colors[name] = list.map((m) => packColors(m.w, m.h, new Uint8Array(Buffer.from(m.rgba, 'base64'))));
}
const rawColors = encodeColorSet(colors);
fs.writeFileSync(COLOR_FILE, zlib.gzipSync(rawColors, { level: 9 }));
console.log('color targets', Object.keys(colors).length, 'raw bytes', rawColors.length, 'color file bytes', fs.statSync(COLOR_FILE).size);
await ref.close();
