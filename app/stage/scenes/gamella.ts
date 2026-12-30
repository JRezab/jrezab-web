// GAMELLA Interiéry: stěna z obkladaček, které se samy otáčejí a skládají vzor.
import type { Scene } from '../engine'

const GLAZE = '#ffffff'
const RED = '#e85442'
const YELLOW = '#e8a400'
const DARK = '#161412'

const TILE = 11
const PITCH = TILE + 1 // spára
const MAX = 16

/** barva bodu v dlaždici, x a y se počítají od rohu, ze kterého vzor vychází */
const PATTERNS: ((x: number, y: number, odd: boolean) => string)[] = [
  // vějíře
  (x, y, odd) => {
    const d = Math.hypot(x + 1, y + 1)
    return d < 4.6 ? DARK : d < 8.2 ? (odd ? YELLOW : RED) : d < 11.4 ? GLAZE : (odd ? RED : YELLOW)
  },
  // oblouky, které na sebe přes spáru navazují
  (x, y) => {
    const d = Math.min(Math.hypot(x + 1, y + 1), Math.hypot(TILE - x, TILE - y))
    return Math.abs(d - 6) < 1.9 ? RED : d < 3 ? YELLOW : GLAZE
  },
  // trojúhelníky
  (x, y, odd) => x + y < TILE - 1 ? (odd ? DARK : RED) : x + y === TILE - 1 ? GLAZE : (odd ? YELLOW : GLAZE)
]

export function gamella(): Scene {
  let pattern = 0
  let turns: number[] = []
  let clock = 0
  let next = 700
  let turning = -1
  let since = 0

  const shuffle = () => { turns = Array.from({ length: MAX * MAX }, () => Math.floor(Math.random() * 4)) }
  shuffle()

  return {
    act() {
      pattern = (pattern + 1) % PATTERNS.length
      shuffle()
      turning = -1
      return true
    },
    draw({ g, s, dt, wide }) {
      clock += dt
      // na počítači stěna pokračuje za okraj okna, na mobilu vyplní panel
      const x0 = wide ? s.x + 3 : Math.floor((g.cols - Math.floor((g.cols + 1) / PITCH) * PITCH + 1) / 2)
      const nx = wide ? Math.ceil((g.cols - x0) / PITCH) : Math.floor((g.cols + 1) / PITCH)
      const ny = Math.ceil(g.rows / PITCH)

      if (clock > next) {
        turning = Math.floor(Math.random() * ny) * MAX + Math.floor(Math.random() * nx)
        since = clock
        next = clock + 520
      }
      if (turning >= 0 && clock - since > 150) {
        turns[turning] = (turns[turning]! + 1) % 4
        turning = -1
      }

      const color = PATTERNS[pattern]!
      for (let r = 0; r < ny; r++) {
        for (let c = 0; c < nx; c++) {
          const id = r * MAX + c
          const turn = turns[id]!
          for (let j = 0; j < TILE; j++) {
            for (let i = 0; i < TILE; i++) {
              const x = turn === 1 || turn === 2 ? TILE - 1 - i : i
              const y = turn >= 2 ? TILE - 1 - j : j
              g.set(x0 + c * PITCH + i, r * PITCH + j, id === turning ? GLAZE : color(x, y, (r + c) % 2 === 1))
            }
          }
        }
      }
    }
  }
}
