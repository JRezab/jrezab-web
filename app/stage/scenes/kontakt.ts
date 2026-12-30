// Kontakt: obálka s netopýřími křídly. Po odeslání zprávy odletí.
import type { Scene } from '../engine'

const BONE = '#f6e0ce'
const SHADE = '#c9869a'
const NIGHT = '#1a0b18'
const SEAL = '#c31a61'

const UP = ['..............##', '............####', '..........######', '........########', '......#########.', '....##########..', '..###########...', '############....', '###########.....', '####..####......', '###....##.......']
const MID = ['....########....', '..############..', '################', '################', '###.####.####.##', '##...##...##...#']
const DOWN = ['####............', '########........', '###########.....', '#############...', '.##############.', '...############.', '.....##########.', '......####..####', '.......##....###', '..............##']
const WINGS = [{ art: UP, y: -8 }, { art: MID, y: -1 }, { art: DOWN, y: 1 }, { art: MID, y: -1 }]

const W = 34
const H = 23

export function kontakt(): Scene {
  let clock = 0
  let gone = -1

  return {
    enter() { gone = -1 },
    act(id) {
      gone = id === 'send' ? clock : -1
      return id !== 'send'
    },
    draw({ g, s, dt, wide, calm }) {
      clock += dt
      const area = wide ? Math.min(s.w, 74) : s.w
      const e = gone >= 0 ? (clock - gone) / 1000 : 0
      if (gone >= 0 && calm) return
      const x = Math.round(s.x + (area - W) / 2 + e * e * 46)
      const y = Math.round(s.y + (s.h - H) / 2 + Math.sin(clock / 420) * 2.4 + e * 9 - e * e * 58)
      if (y < -40) return

      const wing = WINGS[Math.floor(clock / (gone >= 0 ? 60 : 150)) % 4]!
      g.art(wing.art, x + W - 1, y + 5 + wing.y, NIGHT)
      g.art(wing.art, x - 15, y + 5 + wing.y, NIGHT, true)

      g.rect(x, y, W, H, BONE)
      for (let i = 0; i < W / 2; i++) {
        const d = Math.round(i * 0.72)
        g.set(x + i, y + d, SHADE)
        g.set(x + W - 1 - i, y + d, SHADE)
        if (i < 11) { g.set(x + i, y + H - 1 - Math.round(i * 0.8), SHADE); g.set(x + W - 1 - i, y + H - 1 - Math.round(i * 0.8), SHADE) }
      }
      g.art(['.####.', '######', '######', '######', '.####.'], x + W / 2 - 3, y + 9, SEAL)
    }
  }
}
