// Hunt Towers: vymyšlená mapa s vrstevnicemi, věže na ni naskakují jako overlay ve hře.
import type { Scene } from '../engine'

const LINE = '#5c7353'
const WATER = '#3a6b7a'
const EDGE = '#8a5a1c'
const AMBER = '#ffd96a'
const RED = '#ef4b3f'
const CYAN = '#6fd3df'

const HUNTING = ['....#....', '...###...', '...###...', '..#####..', '..#####..', '.#######.', '#########']
const WATCH = ['.#######.', '.#.###.#.', '.#######.', '..#...#..', '..##.##..', '..#.#.#..', '..##.##..', '.#.....#.', '.#.....#.']
const SCOUT = ['..##.##..', '.........', '#.......#', '#.......#', '.........', '#.......#', '#.......#', '.........', '..##.##..']

interface Tower { x: number, y: number, art: string[], c: string }

export function hunt(): Scene {
  let waves: number[][] = []
  let towers: Tower[] = []

  const make = () => {
    waves = Array.from({ length: 5 }, (_, i) => {
      const a = Math.random() * Math.PI * 2
      const f = 0.055 + i * 0.026
      return [Math.cos(a) * f, Math.sin(a) * f, Math.random() * 7, 1 / (i + 1.4)]
    })
    towers = []
    const kinds: [string[], string, number][] = [[HUNTING, AMBER, 4], [WATCH, RED, 2], [SCOUT, CYAN, 3]]
    for (const [art, c, n] of kinds) {
      for (let i = 0, guard = 0; i < n && guard < 200; guard++) {
        const x = 0.06 + Math.random() * 0.74
        const y = 0.06 + Math.random() * 0.74
        if (towers.some(o => Math.hypot(o.x - x, o.y - y) < 0.23)) continue
        towers.push({ x, y, art, c })
        i++
      }
    }
  }
  make()

  return {
    act() { make(); return true },
    draw({ g, s, t, wide, calm }) {
      const size = Math.min(62, s.h - 2, s.w - 4)
      const x0 = s.x + Math.floor(((wide ? Math.min(s.w, 74) : s.w) - size) / 2)
      const y0 = s.y + Math.floor((s.h - size) / 2)
      const height = (x: number, y: number) => waves.reduce((sum, [a, b, c, d]) => sum + Math.sin(x * a! + y * b! + c!) * d!, 0)

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (x === 0 || y === 0 || x === size - 1 || y === size - 1) {
            if ((x + y) % 2 === 0) g.set(x0 + x, y0 + y, EDGE)
            continue
          }
          const h = height(x, y)
          if (h < -1.15) { if ((x + y * 2) % 4 === 0) g.set(x0 + x, y0 + y, WATER); continue }
          const step = Math.floor(h * 3.3)
          if (step !== Math.floor(height(x + 1, y) * 3.3) || step !== Math.floor(height(x, y + 1) * 3.3)) g.set(x0 + x, y0 + y, LINE)
        }
      }

      towers.forEach((o, i) => {
        const e = calm ? 1e4 : t - 250 - i * 130
        if (e < 0) return
        const x = Math.round(x0 + o.x * size)
        const y = Math.round(y0 + o.y * size)
        // kolem značky se mapa odmaže, ať je čitelná
        for (let j = -1; j <= 9; j++) for (let k = -1; k <= 9; k++) if (Math.hypot(k - 4, j - 4) < 6.4) clear(g, x + k, y + j)
        if (e < 420) {
          const r = 5 + e / 42
          for (let a = 0; a < 28; a++) g.set(x + 4 + Math.cos(a / 28 * 6.283) * r, y + 4 + Math.sin(a / 28 * 6.283) * r, o.c)
        }
        g.art(o.art, x, y + (e < 120 ? -2 : 0), o.c)
      })
    }
  }
}

function clear(g: { cols: number, rows: number, buf: Uint8Array }, x: number, y: number) {
  if (x >= 0 && y >= 0 && x < g.cols && y < g.rows) g.buf[y * g.cols + x] = 0
}
