import type { Runtime } from '../engine/runtime.ts';
import type { MaskSet } from '../engine/masks.ts';
import type { ColorSet } from '../engine/colors.ts';

/** Gives each masked costume's skin its packed mask. */
export function installSilhouettes(rt: Runtime, set: MaskSet): void {
  for (const sprite of rt.sprites) {
    const list = set[sprite.name];
    if (!list) continue;
    sprite.costumes.forEach((c, i) => {
      if (list[i]) rt.render.packed[c.skin] = list[i];
    });
  }
}

/** Gives each costume's skin the pixels touching-color tests sample. */
export function installColors(rt: Runtime, set: ColorSet): void {
  for (const sprite of rt.sprites) {
    const list = set[sprite.def.isStage ? '_stage_' : sprite.name];
    if (!list) continue;
    sprite.costumes.forEach((c, i) => {
      if (list[i]) rt.render.colors[c.skin] = list[i];
    });
  }
}
