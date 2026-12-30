// Vytáhne postavy a písmo ze hry (repo pixel-roguelite) do app/stage/sprites.json.
// Spuštění: pnpm sprites [cesta k pixel-roguelite]. Z herního repa se jen čte.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { readPng } from './png.mjs'

const game = resolve(process.argv[2] ?? '../pixel-roguelite')
const ROW = { south: 0, east: 1, north: 2, west: 3 }
const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const palette = []

// [název, soubor, buňka, kotva (střed nohou), směr]
const SHEETS = [
  ['vampIdle', 'player/idle', 64, [32, 60], 'east'],
  ['vampSlash1', 'player/slash1', 64, [32, 60], 'east'],
  ['vampSlash2', 'player/slash2', 64, [32, 60], 'east'],
  ['ghoulIdle', 'enemies/ghoul_idle', 96, [48, 72], 'west'],
  ['ghoulHurt', 'enemies/ghoul_hurt', 96, [48, 72], 'west'],
  ['ghoulDeath', 'enemies/ghoul_death', 96, [48, 72], 'west']
]

const key = (r, g, b) => {
  const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
  let i = palette.indexOf(hex)
  if (i < 0) i = palette.push(hex) - 1
  return KEYS[i]
}

const sheets = {}
for (const [name, file, cell, anchor, dir] of SHEETS) {
  const img = readPng(`${game}/assets/${file}.png`)
  const at = (f, x, y) => ((ROW[dir] * cell + y) * img.w + f * cell + x) * 4
  const count = img.w / cell
  let x0 = cell, y0 = cell, x1 = 0, y1 = 0
  for (let f = 0; f < count; f++) for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
    if (img.d[at(f, x, y) + 3] > 127) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  }
  const frames = []
  for (let f = 0; f < count; f++) {
    const rows = []
    for (let y = y0; y <= y1; y++) {
      let s = ''
      for (let x = x0; x <= x1; x++) { const o = at(f, x, y); s += img.d[o + 3] > 127 ? key(img.d[o], img.d[o + 1], img.d[o + 2]) : '.' }
      rows.push(s.replace(/\.+$/, ''))
    }
    frames.push(rows.join('|'))
  }
  sheets[name] = { ox: x0 - anchor[0], oy: y0 - anchor[1], frames }
}

const fonts = {}
for (const [name, chars] of [
  ['label', 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:!+-–%/']
]) {
  const img = readPng(`${game}/assets/ui/fonts/${name}.png`)
  const fnt = readFileSync(`${game}/assets/ui/fonts/${name}.fnt`, 'utf8')
  const glyphs = {}
  for (const c of chars) {
    const m = new RegExp(`char id=${c.codePointAt(0)} x=(\\d+) y=(\\d+) width=(\\d+) height=(\\d+).*xadvance=(\\d+)`).exec(fnt)
    if (!m) throw new Error(`V písmu ${name} chybí ${c}`)
    const [x, y, w, h, adv] = m.slice(1).map(Number)
    const rows = []
    for (let j = 0; j < h; j++) { let s = ''; for (let i = 0; i < w; i++) s += img.d[((y + j) * img.w + x + i) * 4 + 3] > 127 ? '#' : '.'; rows.push(s.replace(/\.+$/, '')) }
    glyphs[c] = { adv, rows: rows.join('|') }
  }
  fonts[name] = { base: +/base=(\d+)/.exec(fnt)[1], glyphs }
}

const out = JSON.stringify({ keys: KEYS, palette, sheets, fonts })
writeFileSync('app/stage/sprites.json', out + '\n')
console.log(`${Object.entries(sheets).map(([n, s]) => `${n} ${s.frames.length}`).join(', ')}; ${palette.length} barev, ${(out.length / 1024).toFixed(0)} kB`)
