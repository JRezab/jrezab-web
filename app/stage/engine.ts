// Displej, na kterém stojí celá stránka: mřížka bodů, scény a přeskládání bodů mezi nimi.

export interface Box { x: number, y: number, w: number, h: number }

export interface Frame {
  g: Grid
  /** část mřížky vyhrazená scéně (vedle textu, na mobilu celý panel) */
  s: Box
  /** ms od chvíle, kdy scéna naběhla */
  t: number
  dt: number
  wide: boolean
  /** omezený pohyb: kreslí se jediný klidový snímek */
  calm: boolean
  /** kurzor v souřadnicích mřížky */
  pointer: { x: number, y: number } | null
  /** levý horní roh jména na úvodu, jen na širokém displeji */
  anchor: { x: number, y: number } | null
}

export interface Scene {
  /** scéna se posouvá s textem (úvod), ostatní stojí */
  scrolls?: boolean
  /** poloměr bodu v násobcích buňky, výchozí 0,45; od 0,5 se body slévají */
  dot?: number
  enter?(): void
  draw(f: Frame): void
  /** tlačítko u textu; true = nový obraz se poskládá z bodů starého */
  act?(id: string): boolean | undefined
}

export class Grid {
  cols = 0
  rows = 0
  buf = new Uint8Array(0)
  colors = ['']
  private index = new Map<string, number>()

  resize(cols: number, rows: number) {
    this.cols = cols
    this.rows = rows
    this.buf = new Uint8Array(cols * rows)
  }

  clear() { this.buf.fill(0) }

  color(c: string) {
    let i = this.index.get(c)
    if (i === undefined) {
      i = this.colors.push(c) - 1
      this.index.set(c, i)
    }
    return i
  }

  set(x: number, y: number, c: string) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < this.cols && y < this.rows) this.buf[y * this.cols + x] = this.color(c)
  }

  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c)
  }

  /** obrázek z řádků textu, „.“ a mezera jsou prázdné */
  art(rows: string[], x: number, y: number, c: string | Record<string, string>, flip = false) {
    const w = Math.max(...rows.map(r => r.length))
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i]!
        if (k === '.' || k === ' ') continue
        const col = typeof c === 'string' ? c : c[k]
        if (col) this.set(x + (flip ? w - 1 - i : i), y + j, col)
      }
    })
  }
}

interface Dot { x: number, y: number, c: number }
interface Flight { from: Dot[], to: Dot[], delay: Float32Array, start: number }

const FLY = 620
const SPREAD = 260
const FPS = 1000 / 32
const CALM_T = 9000

const ease = (p: number) => p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2

export interface StageOptions {
  /** prvek, do kterého se na široké obrazovce kreslí jméno */
  anchor: () => HTMLElement | null
  calm: boolean
}

export class DotStage {
  private ctx: CanvasRenderingContext2D
  private g = new Grid()
  private dots = new Map<number, HTMLCanvasElement>()
  private cell = 10
  private dpr = 1
  private pad = 0
  private wide = true
  private box: Box = { x: 0, y: 0, w: 0, h: 0 }
  private anchorAt: { x: number, y: number } | null = null
  private current = ''
  private born = 0
  private last = 0
  private flight: Flight | null = null
  private raf = 0
  private mouse: { x: number, y: number } | null = null

  constructor(private canvas: HTMLCanvasElement, private scenes: Record<string, Scene>, private opts: StageOptions) {
    this.ctx = canvas.getContext('2d')!
    this.resize()
    this.raf = requestAnimationFrame(this.tick)
  }

  destroy() { cancelAnimationFrame(this.raf) }

  resize() {
    const vw = document.documentElement.clientWidth
    const r = this.canvas.getBoundingClientRect()
    const w = r.width
    const h = r.height
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.wide = vw >= 1024
    // na šířku se musí vejít celé jméno (120 bodů), na mobilu jeho delší půlka (71)
    this.cell = this.wide ? Math.max(7, Math.floor(vw / 128)) : Math.max(4, Math.floor(Math.min(w / 75, h / 62)))
    document.documentElement.style.setProperty('--cell', this.cell + 'px')
    this.canvas.width = Math.round(w * this.dpr)
    this.canvas.height = Math.round(h * this.dpr)
    const cols = Math.floor(w / this.cell)
    const rows = Math.ceil(h / this.cell)
    this.pad = this.wide ? 0 : Math.floor((w - cols * this.cell) / 2)
    this.g.resize(cols, rows)
    const nav = Math.ceil((this.wide ? 72 : 48) / this.cell)
    const x = this.wide ? Math.round(cols * 0.45) : 0
    this.box = { x, y: nav, w: cols - x, h: rows - nav - (this.wide ? 0 : 1) }
    const a = this.wide ? this.opts.anchor() : null
    if (a) {
      const b = a.getBoundingClientRect()
      this.anchorAt = { x: Math.round(b.left / this.cell), y: Math.round((b.top + window.scrollY) / this.cell) }
    } else this.anchorAt = null
    this.dots.clear()
    this.flight = null
    // změna velikosti plátno smaže; bez okamžitého překreslení by problikl prázdný snímek
    if (this.current) this.paint(performance.now())
  }

  point(e: PointerEvent | null) { this.mouse = e && { x: e.clientX, y: e.clientY } }

  show(id: string) {
    if (id === this.current) return
    this.swap(() => {
      if (this.scenes[id]?.dot !== this.scenes[this.current]?.dot) this.dots.clear()
      this.current = id
      this.scenes[id]?.enter?.()
    }, !this.current)
  }

  act(id: string, action: string) {
    const scene = this.scenes[id]
    if (!scene?.act) return
    if (id !== this.current) { scene.act(action); return }
    const before = this.snapshot(performance.now())
    if (scene.act(action)) this.swap(() => {}, false, before)
    else if (this.opts.calm) this.paint(performance.now())
  }

  /** Změní obraz a nechá body doletět ze starých míst na nová. */
  private swap(change: () => void, instant: boolean, before?: Dot[]) {
    const now = performance.now()
    const from = before ?? (instant ? [] : this.snapshot(now))
    change()
    this.born = this.last = now
    if (this.opts.calm || instant || !from.length) {
      this.flight = null
      if (this.opts.calm) this.paint(now)
      return
    }
    this.drawScene(0, 0)
    const to = this.lit(0)
    if (!to.length) return
    const shift = this.shift
    if (shift) for (const d of from) d.y -= shift
    // body se párují po sloupcích, aby obraz přetekl jedním směrem a nezamotal se
    const order = (a: Dot, b: Dot) => a.x - b.x || a.y - b.y
    from.sort(order)
    to.sort(order)
    const n = Math.max(from.length, to.length)
    const spread = (l: Dot[]) => Array.from({ length: n }, (_, i) => l[Math.floor(i * l.length / n)]!)
    const delay = Float32Array.from({ length: n }, () => Math.random() * SPREAD)
    this.flight = { from: spread(from), to: spread(to), delay, start: now }
    this.born = now + FLY + SPREAD
  }

  private get shift() { return this.scenes[this.current]?.scrolls && this.wide ? -window.scrollY / this.cell : 0 }

  private lit(shift: number) {
    const out: Dot[] = []
    const { buf, cols } = this.g
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push({ x: i % cols, y: Math.floor(i / cols) + shift, c: buf[i]! })
    return out
  }

  /** Co právě svítí, i uprostřed přeletu. */
  private snapshot(now: number): Dot[] {
    const shift = this.shift
    if (!this.flight) return this.current ? this.lit(shift) : []
    const { from, to, delay, start } = this.flight
    return from.map((a, i) => {
      const p = ease(Math.min(1, Math.max(0, (now - start - delay[i]!) / FLY)))
      const b = to[i]!
      return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p + shift, c: p < 0.5 ? a.c : b.c }
    })
  }

  private drawScene(t: number, dt: number) {
    this.g.clear()
    const pointer = this.mouse && !this.opts.calm
      ? { x: (this.mouse.x - this.pad) / this.cell, y: this.mouse.y / this.cell - this.shift }
      : null
    this.scenes[this.current]?.draw({
      g: this.g, s: this.box, t, dt, wide: this.wide, calm: this.opts.calm, pointer, anchor: this.anchorAt
    })
  }

  private dot(c: number) {
    let el = this.dots.get(c)
    if (!el) {
      const size = Math.round(this.cell * this.dpr)
      el = document.createElement('canvas')
      el.width = el.height = size
      const x = el.getContext('2d')!
      x.fillStyle = this.g.colors[c]!
      x.beginPath()
      x.arc(size / 2, size / 2, size * (this.scenes[this.current]?.dot ?? 0.45), 0, Math.PI * 2)
      x.fill()
      this.dots.set(c, el)
    }
    return el
  }

  private put(x: number, y: number, c: number) {
    const k = this.cell * this.dpr
    this.ctx.drawImage(this.dot(c), Math.round(x * k + this.pad * this.dpr), Math.round(y * k))
  }

  private paint(now: number) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    if (this.flight) {
      for (const d of this.snapshot(now)) this.put(d.x, d.y, d.c)
      return
    }
    this.drawScene(this.opts.calm ? CALM_T : now - this.born, this.opts.calm ? 0 : Math.min(100, now - this.last))
    this.last = now
    const { buf, cols } = this.g
    const shift = this.shift
    for (let i = 0; i < buf.length; i++) if (buf[i]) this.put(i % cols, Math.floor(i / cols) + shift, buf[i]!)
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick)
    if (!this.current) return
    if (this.opts.calm) {
      // bez animací stačí překreslit při posunu úvodu
      if (this.scenes[this.current]?.scrolls) this.paint(now)
      return
    }
    if (this.flight && now > this.flight.start + FLY + SPREAD) {
      this.flight = null
      this.last = now
    }
    if (this.flight || this.scenes[this.current]?.scrolls || now - this.last >= FPS - 2) this.paint(now)
  }
}
