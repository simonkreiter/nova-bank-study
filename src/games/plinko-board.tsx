import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Application, Assets, Container, Sprite, Texture } from 'pixi.js'

// The Low6 Plinko board, drawn with PixiJS:
// 3D pegs that ring when a coin hits them, coins with a light trail, a burst in the bucket. Reskinned for Nova:
// cyan pegs, the gold Nova coin, gold point buckets, and two levels (a LVL UP bucket switches to level 2).

export const ROWS = 8
export type Slot = 'LVL' | 'X' | number
export const LEVEL_SLOTS: Record<1 | 2, Slot[]> = {
  1: ['LVL', 5, 'X', 10, 'X', 10, 'X', 5, 'LVL'],
  2: [40, 20, 'X', 30, 'X', 30, 'X', 20, 40],
}
// Level 1 is the cyan board, level 2 the gold board it upgrades to.
const SKINS = {
  1: { peg: 0xbffcff, hot: 0xffffff, glow: '87,234,238', gold: '245,198,107' },
  2: { peg: 0xffd98a, hot: 0xfff6d8, glow: '245,198,107', gold: '255,226,150' },
} as const
const SKIN = SKINS[1]

export const W = 324
export const H = 330
const TOP = 22
const ROW_H = 32.5
const GAP = 34
const SLOT_Y = TOP + (ROWS - 1) * ROW_H + 18
const SLOT_H = 56
const px = (j: number) => W / 2 + (j - 4) * GAP

export type PlinkoHandle = { drop: (target: number) => void }
type Props = { level: 1 | 2; lvlUpLabel: string[]; onPeg?: () => void; onLand?: (slot: number) => void }

// A random path of eight half steps from the centre that ends in the slot .
function pathTo(slot: number): number[] {
  const moves = Array.from({ length: ROWS }, (_, i) => (i < slot ? 0.5 : -0.5)).sort(() => Math.random() - 0.5)
  const out = [4]
  for (const m of moves) out.push(out[out.length - 1] + m)
  return out
}

const R = Math.min(2, window.devicePixelRatio || 1)
// One renderer for every visit, as in the Low6 board: a fresh WebGL context per visit runs into the browser's limit.
let appP: Promise<Application> | null = null
async function sharedApp() {
  if (appP) {
    const a = await appP
    const gl = (a.renderer as unknown as { gl?: WebGLRenderingContext }).gl
    if (!gl?.isContextLost?.()) return a
    try { a.destroy(true) } catch { /* already gone */ }
    appP = null
  }
  const a = new Application()
  appP = a.init({ width: W, height: H, backgroundAlpha: 0, antialias: true, resolution: R, autoDensity: true }).then(() => a)
  return appP
}
function canvas(w: number, h: number) { const c = document.createElement('canvas'); c.width = w * R; c.height = h * R; const g = c.getContext('2d')!; g.scale(R, R); return { c, g } }
function glowTex(size: number, rgb: string) {
  const { c, g } = canvas(size, size); const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, size, size); return Texture.from(c)
}
function ringTex() {
  const s = 64, { c, g } = canvas(s, s); g.strokeStyle = 'rgba(159,247,251,.95)'; g.lineWidth = 3; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 4, 0, Math.PI * 2); g.stroke()
  g.strokeStyle = 'rgba(87,234,238,.45)'; g.lineWidth = 7; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 8, 0, Math.PI * 2); g.stroke(); return Texture.from(c)
}
function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}
// The Nova coin, drawn small: blue-cyan face, white rim, n mark.
function drawCoin(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, gold = false) {
  g.fillStyle = gold ? '#6b4507' : '#0A3D55'; g.beginPath(); g.arc(cx, cy + r * 0.1, r, 0, Math.PI * 2); g.fill()
  const face = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
  if (gold) { face.addColorStop(0, '#fff4d6'); face.addColorStop(0.5, '#f5c66b'); face.addColorStop(1, '#b9811f') }
  else { face.addColorStop(0, '#E8FEFF'); face.addColorStop(0.5, '#6FE6EF'); face.addColorStop(1, '#1A86B8') }
  g.fillStyle = face; g.beginPath(); g.arc(cx, cy, r * 0.94, 0, Math.PI * 2); g.fill()
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = r * 0.07; g.stroke()
  g.strokeStyle = gold ? '#5a3a06' : '#063A4F'; g.lineWidth = r * 0.16; g.lineCap = 'round'
  g.beginPath(); g.moveTo(cx - r * 0.27, cy + r * 0.32); g.lineTo(cx - r * 0.27, cy - r * 0.02)
  g.quadraticCurveTo(cx - r * 0.27, cy - r * 0.27, cx, cy - r * 0.27); g.quadraticCurveTo(cx + r * 0.27, cy - r * 0.27, cx + r * 0.27, cy); g.lineTo(cx + r * 0.27, cy + r * 0.32); g.stroke()
}
function ballTex() { const s = 44, { c, g } = canvas(s, s); drawCoin(g, s / 2, s / 2 - 1, 19, true); return Texture.from(c) }

// The buckets: gold with a coin and the points, dark with a cross, or the cyan LVL UP bucket with chevrons.
function slotsTex(level: 1 | 2, lvl: string[]) {
  const { c, g } = canvas(W, H)
  LEVEL_SLOTS[level].forEach((s, k) => {
    const w = GAP - 5, x = px(k) - w / 2, y = SLOT_Y, cx = x + w / 2
    g.textAlign = 'center'; g.textBaseline = 'middle'
    if (typeof s === 'number') {
      const bg = g.createLinearGradient(0, y, 0, y + SLOT_H); bg.addColorStop(0, '#ffe7a6'); bg.addColorStop(0.55, '#f5c66b'); bg.addColorStop(1, '#c98d27')
      g.fillStyle = bg; rr(g, x, y, w, SLOT_H, 7); g.fill()
      g.strokeStyle = 'rgba(255,244,214,.95)'; g.lineWidth = 1.2; rr(g, x + 0.5, y + 0.5, w - 1, SLOT_H - 1, 7); g.stroke()
      drawCoin(g, cx, y + 15, 8)
      g.fillStyle = '#2a1a02'; g.font = '700 13px "Inter Variable", Inter, sans-serif'; g.fillText(String(s), cx, y + 39)
    } else if (s === 'X') {
      g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, x, y, w, SLOT_H, 7); g.fill()
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; rr(g, x + 0.5, y + 0.5, w - 1, SLOT_H - 1, 7); g.stroke()
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.8; g.lineCap = 'round'; const cy = y + SLOT_H / 2
      g.beginPath(); g.moveTo(cx - 4, cy - 4); g.lineTo(cx + 4, cy + 4); g.moveTo(cx + 4, cy - 4); g.lineTo(cx - 4, cy + 4); g.stroke()
    } else {
      const bg = g.createLinearGradient(0, y, 0, y + SLOT_H); bg.addColorStop(0, '#0f3340'); bg.addColorStop(1, '#071820')
      g.fillStyle = bg; rr(g, x, y, w, SLOT_H, 7); g.fill()
      g.strokeStyle = '#57eaee'; g.lineWidth = 1.6; rr(g, x + 0.8, y + 0.8, w - 1.6, SLOT_H - 1.6, 7); g.stroke()
      g.fillStyle = '#e8feff'; g.font = '800 8px "Inter Variable", Inter, sans-serif'; g.fillText(lvl[0], cx, y + 11); g.fillText(lvl[1], cx, y + 20)
      g.strokeStyle = '#57eaee'; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'
      for (let i = 0; i < 3; i++) { const yy = y + 46 - i * 7; g.globalAlpha = 1 - i * 0.28; g.beginPath(); g.moveTo(cx - 5, yy); g.lineTo(cx, yy - 5); g.lineTo(cx + 5, yy); g.stroke() }
      g.globalAlpha = 1
    }
  })
  return Texture.from(c)
}

type Ball = { path: number[]; start: number; target: number; sprite: Sprite; trail: Sprite[]; landed: boolean; lastSeg: number }

export const PlinkoBoard = forwardRef<PlinkoHandle, Props>(function PlinkoBoard({ level, lvlUpLabel, onPeg, onLand }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const queue = useRef<number[]>([])
  const api = useRef<PlinkoHandle>({ drop: (t) => { queue.current.push(t) } })
  const cb = useRef({ onPeg, onLand }); cb.current = { onPeg, onLand }
  const lv = useRef(level); lv.current = level
  useImperativeHandle(ref, () => ({ drop: (t) => api.current.drop(t) }), [])
  const [gen, setGen] = useState(0)

  useEffect(() => {
    let alive = true
    let app: Application | null = null
    let cleanup = () => {}
    ;(async () => {
      await document.fonts?.load('700 13px "Inter Variable"').catch(() => {})
      const pegT = await Assets.load<Texture>(`${import.meta.env.BASE_URL}art/peg.png`)
      app = await sharedApp()
      if (!alive) return
      host.current?.appendChild(app.canvas)
      app.ticker.start()
      const stage = app.stage
      const balls: Ball[] = []
      const lost = () => {
        for (const b of balls) if (!b.landed) { b.landed = true; cb.current.onLand?.(b.target) }
        setGen((g) => g + 1)
      }
      app.canvas.addEventListener('webglcontextlost', lost)
      const T = { ring: ringTex(), glow: glowTex(64, SKIN.glow), glow2: glowTex(64, SKINS[2].glow), gold: glowTex(64, SKIN.gold), ball: ballTex(), slots1: slotsTex(1, lvlUpLabel), slots2: slotsTex(2, lvlUpLabel) }
      let shown = lv.current

      const pegs: { s: Sprite; glow: Sprite; hit: number; x: number; y: number }[][] = []
      for (let r = 0; r < ROWS; r++) {
        const row: (typeof pegs)[number] = []
        for (let k = 0; k < r + 3; k++) {
          const x = W / 2 + (k - (r + 2) / 2) * GAP, y = TOP + r * ROW_H
          const glow = new Sprite(T.glow); glow.anchor.set(0.5); glow.position.set(x, y); glow.width = glow.height = 28; glow.alpha = 0.55; glow.blendMode = 'add'
          const s = new Sprite(pegT); s.anchor.set(0.5); s.position.set(x, y); s.width = s.height = 12; s.tint = SKINS[shown as 1 | 2].peg; if (shown === 2) glow.texture = T.glow2
          stage.addChild(glow); stage.addChild(s); row.push({ s, glow, hit: 0, x, y })
        }
        pegs.push(row)
      }
      const slots = new Sprite(shown === 1 ? T.slots1 : T.slots2); slots.width = W; slots.height = H; stage.addChild(slots)
      const slotGlow = LEVEL_SLOTS[1].map((_, k) => { const g = new Sprite(T.gold); g.anchor.set(0.5); g.position.set(px(k), SLOT_Y + SLOT_H / 2); g.width = 74; g.height = 96; g.alpha = 0; g.blendMode = 'add'; stage.addChild(g); return { g, t: 0 } })

      const fx = new Container(); stage.addChild(fx)
      for (const t of [T.ball, T.ring]) { const w = new Sprite(t); w.position.set(-200, -200); w.alpha = 0.01; stage.addChild(w) }
      const rings: { s: Sprite; life: number }[] = []
      const sparks: { s: Sprite; vx: number; vy: number; life: number }[] = []
      const ring = (x: number, y: number) => { const s = new Sprite(T.ring); s.anchor.set(0.5); s.position.set(x, y); s.blendMode = 'add'; s.width = s.height = 12; fx.addChild(s); rings.push({ s, life: 1 }) }
      const burst = (x: number, y: number, n: number, speed: number, tex: Texture) => {
        for (let i = 0; i < n; i++) { const s = new Sprite(tex); s.anchor.set(0.5); s.position.set(x, y); s.blendMode = 'add'; s.width = s.height = 6 + Math.random() * 8; const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random()); fx.addChild(s); sparks.push({ s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.6, life: 1 }) }
      }

      const STEP = 0.19
      api.current.drop = (target) => {
        const sprite = new Sprite(T.ball); sprite.anchor.set(0.5); sprite.width = 22; sprite.height = 22; sprite.position.set(px(4), -10)
        const trail = [0, 1, 2].map((j) => { const s = new Sprite(T.gold); s.anchor.set(0.5); s.blendMode = 'add'; s.alpha = 0; s.width = s.height = 20 - j * 4; s.position.set(px(4), -10); fx.addChild(s); return s })
        fx.addChild(sprite)
        balls.push({ path: pathTo(target), start: performance.now() / 1000, target, sprite, trail, landed: false, lastSeg: -1 })
      }
      for (const t of queue.current.splice(0)) api.current.drop(t)

      const tick = () => {
        const dt = Math.min(app!.ticker.deltaMS / 1000, 0.05)
        if (lv.current !== shown) {
          // Level up: new buckets, every peg flashes, every bucket glows.
          shown = lv.current
          slots.texture = shown === 1 ? T.slots1 : T.slots2
          // the new skin rolls down the board row by row, each row flashing as it turns
          pegs.forEach((row, r) => row.forEach((p) => { p.hit = 1 + r * 0.18 }))
          for (const sg of slotGlow) sg.t = 1.2
        }
        for (const row of pegs) for (const p of row) if (p.hit > 0) { p.hit = Math.max(0, p.hit - dt * 3); const k = Math.min(1, p.hit), waiting = p.hit > 1, sk = SKINS[shown as 1 | 2]; if (!waiting) p.glow.texture = shown === 2 ? T.glow2 : T.glow; p.glow.alpha = waiting ? 0.55 : 0.55 + k; p.glow.width = p.glow.height = waiting ? 28 : 28 + k * 20; p.s.tint = waiting ? SKINS[shown === 2 ? 1 : 2].peg : k > 0.5 ? sk.hot : sk.peg }
        for (const sg of slotGlow) if (sg.t > 0) { sg.t = Math.max(0, sg.t - dt * 0.6); sg.g.alpha = Math.min(1, sg.t * 1.5) }
        for (const b of balls) {
          if (b.landed) continue
          const t = (performance.now() / 1000 - b.start) / STEP
          const P = (i: number) => (i >= ROWS ? { x: px(b.path[ROWS]), y: SLOT_Y + SLOT_H / 2 } : { x: px(b.path[i]), y: TOP + i * ROW_H - 10 })
          const seg = Math.min(ROWS, Math.floor(t)), fr = Math.min(1, t - seg)
          let x: number, y: number
          if (seg === 0) { const p = P(0); x = p.x; y = -10 + (p.y + 10) * fr * fr }
          else { const a = P(seg - 1), c = P(seg); x = a.x + (c.x - a.x) * (1 - Math.pow(1 - fr, 1.8)); y = a.y + (c.y - a.y) * fr * fr - Math.sin(fr * Math.PI) * 9 }
          b.trail.forEach((s, j) => { const k = 0.45 + j * 0.15; s.position.set(s.x + (x - s.x) * (1 - k), s.y + (y - s.y) * (1 - k)); s.alpha = 0.5 - j * 0.14 })
          b.sprite.position.set(x, y); b.sprite.rotation += dt * 6
          if (seg !== b.lastSeg && seg >= 1 && seg <= ROWS) {
            b.lastSeg = seg
            const r = seg - 1, row = pegs[r], col = Math.round(b.path[r] - 4 + (r + 2) / 2), p = row[Math.max(0, Math.min(row.length - 1, col))]
            p.hit = 1; ring(p.x, p.y); burst(p.x, p.y - 6, 3, 50, T.glow); cb.current.onPeg?.()
          }
          if (t >= ROWS + 1) {
            b.landed = true; b.trail.forEach((s) => (s.alpha = 0))
            const prize = LEVEL_SLOTS[shown as 1 | 2][b.target] !== 'X'
            slotGlow[b.target].t = prize ? 2 : 0.5
            burst(px(b.target), SLOT_Y + 8, prize ? 24 : 5, prize ? 120 : 40, T.gold)
            cb.current.onLand?.(b.target)
          }
        }
        for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.life -= dt * 2.2; const k = 1 - r.life; r.s.width = r.s.height = 12 + k * 30; r.s.alpha = Math.max(0, r.life); if (r.life <= 0) { r.s.destroy(); rings.splice(i, 1) } }
        for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.life -= dt * 1.7; p.vy += 260 * dt; p.s.x += p.vx * dt; p.s.y += p.vy * dt; p.s.alpha = Math.max(0, p.life); if (p.life <= 0) { p.s.destroy(); sparks.splice(i, 1) } }
        for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; if (b.landed) { b.sprite.alpha -= dt * 0.8; if (b.sprite.alpha <= 0) { b.sprite.destroy(); b.trail.forEach((s) => s.destroy()); balls.splice(i, 1) } } }
      }
      app.ticker.add(tick)
      cleanup = () => {
        app!.canvas.removeEventListener('webglcontextlost', lost)
        app!.ticker.remove(tick); app!.ticker.stop()
        for (const c of stage.removeChildren()) c.destroy({ children: true })
        Object.values(T).forEach((t) => t.destroy(true))
        app!.canvas.remove()
      }
    })()
    return () => { alive = false; cleanup() }
  }, [gen, lvlUpLabel])

  return <div ref={host} style={{ width: W, height: H }} />
})
