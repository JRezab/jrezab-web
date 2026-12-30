// Pixel Roguelite: skutečné postavy ze hry, v poměru jeden bod = jeden pixel.
import type { Scene } from '../engine'
import { drawSheet, frameCount } from '../sheet'

const FLOOR = '#2b3445'
const MOON = '#5a6a80'
const FRAME = '#e8e2d0'
const LOST = '#f0c9b4'
const BLOOD = ['#c7262e', '#8f1621', '#ef4b3f']

interface Drop { x: number, y: number, vx: number, vy: number, c: string }

export function hra(): Scene {
  let slash = -1
  let combo = 0
  let landed = false
  let nextAuto = 0
  let hp = 3
  let hurt = -1
  let dead = -1
  let born = -1
  // ukazatel zdraví dojíždí za skutečností, ať je vidět, kolik rána ubrala
  let shown = 3
  let drops: Drop[] = []
  let clock = 0

  const strike = () => {
    if (slash >= 0 || dead >= 0) return
    slash = clock
    landed = false
    combo++
  }

  return {
    enter() {
      slash = hurt = dead = born = -1
      hp = 3
      shown = 3
      drops = []
      clock = 0
      nextAuto = 1500
    },
    act() {
      strike()
      nextAuto = clock + 4200
      return false
    },
    draw({ g, s, dt, wide, calm }) {
      clock += dt
      const w = Math.min(s.w, 78)
      const left = s.x + Math.floor((s.w - w) / 2)
      const ground = s.y + Math.round(s.h / 2) + 27
      const vx = left + 12
      const gx = left + 47

      // bez animací rána rovnou ubere zdraví
      if (calm && slash >= 0) {
        slash = -1
        hp = shown = hp > 1 ? hp - 1 : 3
      }

      if (clock > nextAuto) {
        strike()
        nextAuto = clock + 2400
      }

      // měsíc z úvodu svítí postavám do zad, jinak by plášť splynul s pozadím
      const my = ground - 30
      for (let y = -26; y <= 26; y++) for (let x = -26; x <= 26; x++) if (x * x + y * y < 26.4 ** 2) g.set(vx + 14 + x, my + y, MOON)

      // dlažba krypty
      for (let r = 0; r < 4; r++) {
        const y = ground - 3 + r * 7
        const from = wide ? s.x : 0
        for (let x = from; x < g.cols; x++) g.set(x, y, FLOOR)
        if (r < 3) for (let x = from + (r % 2 ? 7 : 16); x < g.cols; x += 19) g.rect(x, y, 1, 7, FLOOR)
      }

      // zdraví ghúla, po smrti zmizí
      shown = Math.max(hp, shown - dt * 0.0022)
      if (dead < 0 || clock - dead < 500) {
        const bar = 30
        const bx = left + w - bar - 7
        const by = ground - 49
        g.rect(bx + 1, by, bar + 4, 1, FRAME)
        g.rect(bx + 1, by + 6, bar + 4, 1, FRAME)
        g.rect(bx, by + 1, 1, 5, FRAME)
        g.rect(bx + bar + 5, by + 1, 1, 5, FRAME)
        g.rect(bx + 3, by + 2, Math.round(bar * shown / 3), 3, LOST)
        const full = Math.round(bar * hp / 3)
        g.rect(bx + 3, by + 2, full, 2, BLOOD[2]!)
        g.rect(bx + 3, by + 4, full, 1, BLOOD[0]!)
      }

      // ghúl
      let push = 0
      if (dead >= 0) {
        const e = clock - dead
        if (e < 2600) drawSheet(g, 'ghoulDeath', Math.floor(e / 100), gx + 2, ground, e > 1900 ? 1 - (e - 1900) / 700 : 1)
        else { dead = -1; hp = shown = 3; born = clock }
      } else if (hurt >= 0 && clock - hurt < 340) {
        push = 2
        drawSheet(g, 'ghoulHurt', Math.floor((clock - hurt) / 85) % frameCount('ghoulHurt'), gx + push, ground)
      } else {
        const seen = born >= 0 ? Math.min(1, (clock - born) / 700) : 1
        drawSheet(g, 'ghoulIdle', Math.floor(clock / 260) % frameCount('ghoulIdle'), gx, ground, seen)
      }

      // upír
      if (slash >= 0) {
        const name = combo % 2 ? 'vampSlash1' : 'vampSlash2'
        const fr = Math.floor((clock - slash) / 75)
        if (fr >= 3 && !landed) {
          landed = true
          if (dead < 0) {
            hp--
            if (hp <= 0) dead = clock
            else hurt = clock
            for (let i = 0; i < 26; i++) {
              drops.push({ x: gx - 16 + Math.random() * 6, y: ground - 20 + Math.random() * 6, vx: 6 + Math.random() * 38, vy: -34 + Math.random() * 34, c: BLOOD[i % 3]! })
            }
          }
        }
        if (fr >= frameCount(name)) slash = -1
        drawSheet(g, name, fr, vx + (fr >= 2 && fr <= 4 ? 3 : 0), ground)
      } else drawSheet(g, 'vampIdle', Math.floor(clock / 300) % frameCount('vampIdle'), vx, ground)

      const k = dt / 1000
      drops = drops.filter((d) => {
        d.vy += 150 * k
        d.x += d.vx * k
        d.y += d.vy * k
        if (d.y > ground + 2) return false
        g.set(d.x, d.y, d.c)
        return true
      })
    }
  }
}
