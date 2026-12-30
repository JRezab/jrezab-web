// Písmo z mojí hry. Čeština v něm není, háčky a čárky se dokreslují.
import type { Grid } from './engine'
import data from './sprites.json'

export type FontName = keyof typeof data.fonts
interface Glyph { adv: number, rows: string }

const fonts = data.fonts as unknown as Record<FontName, { base: number, glyphs: Record<string, Glyph> }>
const cut = new Map<string, string[]>()

export const HACEK = ['##.....##', '###...###', '.###.###.', '..#####..', '...###...']
export const CARKA = ['...###', '..####', '.####.', '.###..']

export interface Placed { ch: string, rows: string[], x: number, w: number, mark: '' | 'hacek' | 'carka', lower: boolean }

/** Rozloží text na písmena s polohou; znaménko nechá stranou. */
export function layout(font: FontName, text: string): { letters: Placed[], width: number } {
  let x = 0
  const letters: Placed[] = []
  for (const full of text) {
    if (full === ' ') { x += 9; continue }
    const [ch, m] = [...full.normalize('NFD')]
    const glyph = fonts[font].glyphs[ch!]
    if (!glyph) continue
    const key = font + ch
    let rows = cut.get(key)
    if (!rows) cut.set(key, rows = glyph.rows.split('|'))
    letters.push({
      ch: ch!, rows, x, w: glyph.adv,
      mark: m === '\u030C' ? 'hacek' : m === '\u0301' ? 'carka' : '',
      lower: ch! !== ch!.toUpperCase()
    })
    x += glyph.adv
  }
  return { letters, width: x }
}

/** Kam patří znaménko: levý horní roh vzhledem k účaří písma label. */
export function markAt(l: Placed) {
  const w = l.mark === 'hacek' ? 9 : 6
  const top = l.lower ? -14 : -19
  return { x: l.x + Math.floor((l.w - 1 - w) / 2) + (l.mark === 'carka' ? 1 : 0), y: top - (l.mark === 'hacek' ? 6 : 5) }
}

export function drawText(g: Grid, font: FontName, text: string, x: number, base: number, color: string, o: { slant?: number, from?: number, to?: number } = {}) {
  const top = base - fonts[font].base
  const { letters, width } = layout(font, text)
  const from = o.from ?? -Infinity
  const to = o.to ?? Infinity
  const put = (px: number, py: number) => {
    px = Math.round(px + (o.slant ? (base - py) * o.slant : 0))
    if (px >= from && px < to) g.set(px, py, color)
  }
  for (const l of letters) {
    if (x + l.x > to || x + l.x + l.w < from) continue
    l.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') put(x + l.x + i, top + j) })
    if (l.mark) {
      const at = markAt(l);
      (l.mark === 'hacek' ? HACEK : CARKA).forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') put(x + at.x + i, base + at.y + j) })
    }
  }
  return width
}
