// Postavy ze hry: snímky vyexportované skriptem scripts/sprites.mjs.
import type { Grid } from './engine'
import data from './sprites.json'

export type SheetName = keyof typeof data.sheets
interface Sheet { ox: number, oy: number, frames: string[] }

const sheets = data.sheets as Record<SheetName, Sheet>
const colorOf = new Map([...data.keys].map((k, i) => [k, data.palette[i]]))
const cut = new Map<string, string[]>()

export const frameCount = (name: SheetName) => sheets[name].frames.length

/** x, y = bod mezi nohama; seen(0–1) postavu postupně zhmotní */
export function drawSheet(g: Grid, name: SheetName, frame: number, x: number, y: number, seen = 1) {
  const sheet = sheets[name]
  const f = Math.max(0, Math.min(sheet.frames.length - 1, frame))
  let rows = cut.get(name + f)
  if (!rows) cut.set(name + f, rows = sheet.frames[f]!.split('|'))
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = colorOf.get(row[i]!)
      if (!c || (seen < 1 && ((i * 7919 + j * 104729) % 97) / 97 > seen)) continue
      g.set(x + sheet.ox + i, y + sheet.oy + j, c)
    }
  })
}
