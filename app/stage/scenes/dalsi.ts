// Funkční QR kód na https://jrezab.cz (verze 1, úroveň L).
import type { Scene } from '../engine'

const INK = '#1a0b18'
const QR = [
  '#######.#.....#######', '#.....#.#####.#.....#', '#.###.#.#.###.#.###.#', '#.###.#.#...#.#.###.#', '#.###.#...#...#.###.#', '#.....#.#.#.#.#.....#', '#######.#.#.#.#######',
  '.........####........', '##..###.....#..#.####', '###.#...........###..', '.#.#..#......#####.#.', '.#..##..#.#..#.......', '#.#...#.#...##.###.#.', '........#.#..#..####.',
  '#######...#...####.#.', '#.....#.#..###.#...#.', '#.###.#.#.......##.##', '#.###.#..###.####.#.#', '#.###.#..##...####...', '#.....#.#.#..#.......', '#######.#.####...#..#'
]

export function dalsi(): Scene {
  return {
    // plné čtverce: přes mezery mezi body čtečky kód nepřečtou
    dot: 0.72,
    draw({ g, s, wide }) {
      const k = Math.min(3, Math.floor(Math.min(s.h, s.w) / 22))
      const size = 21 * k
      const x = s.x + Math.floor(((wide ? Math.min(s.w, 74) : s.w) - size) / 2)
      const y = s.y + Math.floor((s.h - size) / 2)
      QR.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') g.rect(x + i * k, y + j * k, k, k, INK) })
    }
  }
}
