// Malá čtečka PNG (8 bitů a míň, bez prokládání) do RGBA, ať skript nepotřebuje závislosti.
import { inflateSync } from 'node:zlib'; import { readFileSync } from 'node:fs'
export function readPng(path) {
  const b = readFileSync(path); let p = 8, idat = [], plte, trns, w, h, bd, ct
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n)
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; if (d[12]) throw 'interlaced' }
    if (t === 'PLTE') plte = d; if (t === 'tRNS') trns = d; if (t === 'IDAT') idat.push(d); p += 12 + n }
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct], bpp = Math.max(1, ch * bd / 8), row = Math.ceil(w * ch * bd / 8), raw = inflateSync(Buffer.concat(idat))
  const px = Buffer.alloc(row * h)
  for (let y = 0; y < h; y++) { const f = raw[y * (row + 1)]
    for (let x = 0; x < row; x++) { const v = raw[y * (row + 1) + 1 + x], a = x >= bpp ? px[y * row + x - bpp] : 0, u = y ? px[(y - 1) * row + x] : 0, c = x >= bpp && y ? px[(y - 1) * row + x - bpp] : 0
      let q = 0; if (f === 1) q = a; else if (f === 2) q = u; else if (f === 3) q = (a + u) >> 1; else if (f === 4) { const pp = a + u - c, pa = Math.abs(pp - a), pb = Math.abs(pp - u), pc = Math.abs(pp - c); q = pa <= pb && pa <= pc ? a : pb <= pc ? u : c }
      px[y * row + x] = (v + q) & 255 } }
  const out = new Uint8Array(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4
    if (ct === 6) out.set(px.subarray(y * row + x * 4, y * row + x * 4 + 4), o)
    else if (ct === 2) { out.set(px.subarray(y * row + x * 3, y * row + x * 3 + 3), o); out[o + 3] = 255 }
    else if (ct === 3) { const i = (px[y * row + (x * bd >> 3)] >> (8 - bd - (x * bd & 7))) & ((1 << bd) - 1); out.set(plte.subarray(i * 3, i * 3 + 3), o); out[o + 3] = trns && i < trns.length ? trns[i] : 255 }
    else { const i = (px[y * row + (ct === 4 ? x * 2 : x * bd >> 3)] >> (ct === 4 ? 0 : 8 - bd - (x * bd & 7))) & ((1 << bd) - 1); const g = i * 255 / ((1 << bd) - 1); out[o] = out[o + 1] = out[o + 2] = g; out[o + 3] = ct === 4 ? px[y * row + x * 2 + 1] : 255 } }
  return { w, h, d: out }
}
