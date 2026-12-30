// Poznámky: otisk prstu, ze kterého se po odemknutí poskládá poznámka.
import type { Scene } from '../engine'
import { drawText } from '../font'

const WHITE = '#ffffff'
const DIM = '#8f8f8f'
const RED = '#e5262e'

const noise = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

// délky slov na řádcích poznámky
const LINES = [[9, 14, 6, 17], [12, 5, 19, 8], [7, 16, 11], [15, 9, 4, 13], [10, 12]]

/** @param heading nadpis odemčené poznámky v jazyce stránky */
export function poznamky(heading: () => string): Scene {
  let open = false

  return {
    act(id) {
      if (open === (id === 'open')) return false
      open = id === 'open'
      return true
    },
    draw({ g, s, t, wide, calm }) {
      const area = wide ? Math.min(s.w, 74) : s.w
      const mid = s.y + Math.round(s.h / 2)

      if (!open) {
        const b = Math.min(33, Math.floor(s.h / 2) - 1)
        const a = Math.round(b * 0.78)
        const cx = s.x + Math.round(area / 2)
        const scan = calm ? -99 : -b - 8 + (t / 26) % (b * 2 + 40)
        for (let y = -b; y <= b; y++) {
          for (let x = -a; x <= a; x++) {
            if ((x / a) ** 2 + (y / b) ** 2 > 1) continue
            // rýhy obkreslují krátkou šikmou úsečku, proto jsou všude stejně široké
            const px = x + Math.sin(y / 9) * 1.5
            const py = Math.min(8, Math.max(-6, y))
            const dx = px - py * 0.18
            const dy = y - py
            const r = Math.hypot(dx, dy) + 1
            if (r % 4 >= 2) continue
            const ring = Math.floor(r / 4)
            const along = Math.floor((Math.atan2(dy, dx) * r + py * Math.sign(dx)) / 3)
            if (ring && noise(ring * 53 + along) < 0.07) continue
            g.set(cx + x, mid + y, Math.abs(y - scan) < 2 ? RED : WHITE)
          }
        }
        return
      }

      const w = Math.min(area - 4, 66)
      const x0 = s.x + Math.floor((area - w) / 2)
      const top = mid - 27
      drawText(g, 'label', heading(), x0, top + 19, WHITE)

      let left = calm ? Infinity : t / 16
      let at = { x: x0, y: top + 28 }
      LINES.forEach((words, row) => {
        let x = x0
        const y = top + 28 + row * 6
        for (const word of words) {
          const n = Math.min(word, w - (x - x0), Math.floor(left))
          if (n <= 0) return
          g.rect(x, y, n, 2, DIM)
          left -= word + 2
          at = { x: x + n + 1, y }
          x += word + 2
        }
      })
      if (calm || left <= 0 || Math.floor(t / 500) % 2 === 0) g.rect(at.x, at.y - 1, 2, 4, RED)
    }
  }
}
