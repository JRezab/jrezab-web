// Všudomuzikočorkonátor: ekvalizér a název, který se na displej nevejde.
import type { Scene } from '../engine'
import { drawText, layout } from '../font'

const INK = '#1a0b18'
const PEAK = '#fff3e0'
const NAME = 'VŠUDOMUZIKOČORKONÁTOR'
const GAP = 24

export function hudba(): Scene {
  let playing = true
  let clock = 0
  let level = 1
  const peaks: number[] = []
  const width = layout('label', NAME).width + GAP

  return {
    act(id) { playing = id === 'play'; return false },
    draw({ g, s, dt, wide, calm }) {
      level += ((playing ? 1 : 0) - level) * Math.min(1, dt / 180)
      if (playing) clock += dt
      const mid = s.y + Math.round(s.h / 2) - 4
      const x0 = s.x + (wide ? 0 : 3)
      const x1 = wide ? g.cols : g.cols - 3
      const w = Math.min(x1 - x0 - (wide ? 6 : 0), 80)

      const run = Math.floor(calm ? 0 : clock / 34) % width
      for (let x = x0 - run; x < x1; x += width) drawText(g, 'label', NAME, x, mid - 5, INK, { from: x0, to: x1 })

      const bars = Math.floor((w + 1) / 4)
      const floor = mid + 27
      for (let i = 0; i < bars; i++) {
        const p = i / bars
        const a = clock / 1000
        const beat = Math.exp(-((a * 2) % 1) * 3.2)
        const v = (0.32 + 0.3 * Math.sin(a * 3.1 + i * 0.9) * Math.sin(a * 1.7 + i * 0.37) + beat * 0.5 * (1 - p) + 0.16 * Math.sin(a * 7 + i * 2.1)) * (1 - p * 0.35)
        const h = Math.max(1, Math.round(Math.max(0.04, v) * 25 * level))
        g.rect(x0 + i * 4, floor - h, 3, h, INK)
        peaks[i] = Math.max(h, (peaks[i] ?? 0) - dt * 0.012)
        g.rect(x0 + i * 4, floor - Math.round(peaks[i]!) - 2, 3, 1, PEAK)
      }

      const y = floor + 6
      const len = bars * 4 - 1
      const at = Math.round((clock / 60000 % 1) * (len - 3))
      for (let i = 0; i < len; i += 2) g.set(x0 + i, y + 1, INK)
      g.rect(x0, y + 1, at, 1, INK)
      g.rect(x0 + at, y, 3, 3, PEAK)
    }
  }
}
