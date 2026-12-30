// Úvod: jméno bez háčků, jako v adrese. Háčky přiletí jako netopýři, čárky spadnou.
import type { Frame, Scene } from '../engine'
import { CARKA, HACEK, layout, markAt, type Placed } from '../font'

const BONE = '#f6e0ce'
const NIGHT = '#1a0b18'
const MOON = '#b01c5f'

const WINGS_UP = ['##.......##', '.##.#.#.##.', '.#########.', '..#######..', '....###....']
const WINGS_DOWN = ['....#.#....', '..#######..', '.#########.', '##.#####.##', '#....#....#']

const FLIGHT = 1500
const LAP = 2600
const FALL = 520

interface Mark { l: Placed, x: number, y: number, at: number, away: number }

const bounce = (p: number) => {
  if (p < 0.6) return (p / 0.6) ** 2
  const q = (p - 0.6) / 0.4
  return 1 - Math.sin(q * Math.PI) * 0.16
}

export function uvod(): Scene {
  let marks: Mark[] = []
  let key = ''

  const place = (f: Frame) => {
    // na široké obrazovce jeden řádek přes celou šířku, na mobilu dva
    const lines = f.wide && f.anchor
      ? [{ text: 'Jiří Řežáb', x: f.anchor.x - 1, base: f.anchor.y + 26 }]
      : ['Jiří', 'Řežáb'].map((text, i) => ({ text, x: 0, base: Math.round(f.s.y + (f.s.h - 54) / 2) + 26 + i * 28 }))
    if (!f.wide) for (const l of lines) l.x = Math.round((f.g.cols - 71) / 2)
    return lines
  }

  return {
    scrolls: true,
    enter() { key = '' },
    draw(f) {
      const { g, t } = f
      const lines = place(f)

      const now = JSON.stringify(lines)
      if (now !== key) {
        key = now
        let bat = 0
        let drop = 0
        marks = lines.flatMap(line => layout('label', line.text).letters.filter(l => l.mark).map((l) => {
          const m = markAt(l)
          return {
            l, x: line.x + m.x, y: line.base + m.y, away: -1,
            at: l.mark === 'hacek' ? 500 + bat++ * 420 : 900 + drop++ * 520
          }
        }))
      }

      if (f.wide) {
        const cx = g.cols * 0.79
        const cy = lines[0]!.base - 15
        for (let y = -25; y <= 25; y++) for (let x = -25; x <= 25; x++) if (x * x + y * y < 25.4 ** 2) g.set(cx + x, cy + y, MOON)
      }

      for (const line of lines) {
        const text = layout('label', line.text).letters
        for (const l of text) {
          // u „í“ zůstane tečka, dokud ji čárka nesrazí
          const hit = l.mark === 'carka' && l.ch === 'i' && t > (marks.find(m => m.l.x === l.x && m.l.ch === 'i')?.at ?? 0) + FALL * 0.6
          l.rows.forEach((row, j) => {
            if (hit && j < 9) return
            for (let i = 0; i < row.length; i++) if (row[i] === '#') g.set(line.x + l.x + i, line.base - 24 + j, BONE)
          })
        }
      }

      for (const m of marks) {
        const e = t - m.at
        if (m.l.mark === 'carka') {
          if (e < 0) continue
          const p = Math.min(1, e / FALL)
          g.art(CARKA, m.x, m.y - (1 - bounce(p)) * (m.y + 6), BONE)
          if (m.l.ch === 'i' && e > FALL * 0.6) {
            const q = (e - FALL * 0.6) / 1000
            g.rect(m.x + 1 + q * 34, m.y + 3 - q * 40 + q * q * 150, 3, 3, BONE)
          }
          continue
        }

        let x = m.x
        let y = m.y
        let flying = false
        if (e < FLIGHT) {
          if (e < 0) continue
          const p = 1 - (1 - e / FLIGHT) ** 2
          const k = 1 - p
          x += k * (g.cols * 0.55) + Math.sin(p * 11 + m.x) * 9 * k
          y += -k * 26 + Math.cos(p * 9 + m.x) * 8 * k
          flying = true
        } else if (m.away >= 0 && t - m.away < LAP) {
          const q = (t - m.away) / LAP
          x += Math.sin(q * Math.PI * 2) * 15
          y -= Math.abs(Math.sin(q * Math.PI)) * 13 + Math.sin(q * Math.PI * 6) * 2
          flying = q < 0.97
        } else if (f.pointer && Math.hypot(f.pointer.x - m.x - 4, f.pointer.y - m.y - 3) < 8) {
          m.away = t
        }

        if (flying) g.art(Math.floor((t + m.x * 31) / 105) % 2 ? WINGS_UP : WINGS_DOWN, x - 1, y, NIGHT)
        // usazený háček si občas protřepe křídla
        else g.art(HACEK, x, y + ((t + m.x * 173) % 7000 < 140 ? -1 : 0), BONE)
      }
    }
  }
}
