// The touching-color file: every costume's straight RGBA at the renderer's 1x mip, run-length encoded behind a JSON
// index. The file on disk is gzipped. Callers decompress it, because browsers and the tools do that differently.

/** A costume's pixels as stored: runs of one RGBA value, each four bytes then a varint pixel count. */
export interface PackedColors {
  w: number;
  h: number;
  runs: Uint8Array;
}

/** A costume's pixels as the renderer's silhouette holds them: straight (not premultiplied) RGBA, row by row. */
export interface ColorImage {
  w: number;
  h: number;
  rgba: Uint8Array;
}

/** Target name ('_stage_' for the stage) to its costumes' packed pixels, in costume order. */
export type ColorSet = Record<string, PackedColors[]>;

export function packColors(w: number, h: number, rgba: Uint8Array): PackedColors {
  const out: number[] = [];
  const n = w * h;
  let i = 0;
  while (i < n) {
    const o = i * 4;
    let j = i + 1;
    while (j < n && rgba[j * 4] === rgba[o] && rgba[j * 4 + 1] === rgba[o + 1] && rgba[j * 4 + 2] === rgba[o + 2] && rgba[j * 4 + 3] === rgba[o + 3]) j++;
    out.push(rgba[o], rgba[o + 1], rgba[o + 2], rgba[o + 3]);
    let run = j - i;
    while (run >= 0x80) {
      out.push((run & 0x7f) | 0x80);
      run = Math.floor(run / 0x80);
    }
    out.push(run);
    i = j;
  }
  return { w, h, runs: Uint8Array.from(out) };
}

export function unpackColors(p: PackedColors): ColorImage {
  const rgba = new Uint8Array(p.w * p.h * 4);
  const view = new Uint32Array(rgba.buffer);
  const runs = p.runs;
  let pos = 0;
  let at = 0;
  while (pos < runs.length) {
    // Little-endian, as the Uint32Array view writes it on every platform a browser runs on.
    const value = (runs[pos] | (runs[pos + 1] << 8) | (runs[pos + 2] << 16) | (runs[pos + 3] << 24)) >>> 0;
    pos += 4;
    let run = 0;
    let shift = 1;
    for (;;) {
      const b = runs[pos++];
      run += (b & 0x7f) * shift;
      if (b < 0x80) break;
      shift *= 0x80;
    }
    view.fill(value, at, at + run);
    at += run;
  }
  return { w: p.w, h: p.h, rgba };
}

/** Writes the uncompressed file: a little-endian index length, the JSON index, then every costume's runs. */
export function encodeColorSet(set: ColorSet): Uint8Array {
  const index: Record<string, [number, number, number, number][]> = {};
  const chunks: Uint8Array[] = [];
  let offset = 0;
  for (const [name, images] of Object.entries(set)) {
    index[name] = images.map((m) => {
      chunks.push(m.runs);
      const entry: [number, number, number, number] = [m.w, m.h, offset, m.runs.length];
      offset += m.runs.length;
      return entry;
    });
  }
  const head = new TextEncoder().encode(JSON.stringify(index));
  const out = new Uint8Array(4 + head.length + offset);
  new DataView(out.buffer).setUint32(0, head.length, true);
  out.set(head, 4);
  let at = 4 + head.length;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

export function decodeColorSet(file: Uint8Array): ColorSet {
  const headLen = new DataView(file.buffer, file.byteOffset, file.byteLength).getUint32(0, true);
  const index = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + headLen))) as Record<string, [number, number, number, number][]>;
  const body = file.subarray(4 + headLen);
  const set: ColorSet = {};
  for (const [name, entries] of Object.entries(index)) {
    set[name] = entries.map(([w, h, off, len]) => ({ w, h, runs: body.subarray(off, off + len) }));
  }
  return set;
}
