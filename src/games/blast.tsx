import { useEffect, useRef } from 'react'
import { Application, Assets, Container, Sprite, Texture } from 'pixi.js'

// The level-up explosion, drawn with PixiJS over the whole screen: a core flash, shockwave rings, light streaks,
// Nova coins thrown out with gravity and a 3D flip, and glowing sparks with drag. Two waves, about two seconds.

const R = Math.min(2, window.devicePixelRatio || 1)

function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size * R
  const g = c.getContext('2d')!
  g.scale(R, R)
  return { c, g }
}
function glow(size: number, stops: [number, string][]) {
  const { c, g } = canvas(size)
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  for (const [at, colour] of stops) gr.addColorStop(at, colour)
  g.fillStyle = gr
  g.fillRect(0, 0, size, size)
  return Texture.from(c)
}
function ring(size: number) {
  const { c, g } = canvas(size)
  g.strokeStyle = 'rgba(255,240,200,1)'
  g.lineWidth = 5
  g.shadowColor = 'rgba(245,198,107,1)'
  g.shadowBlur = 16
  g.beginPath()
  g.arc(size / 2, size / 2, size / 2 - 14, 0, Math.PI * 2)
  g.stroke()
  return Texture.from(c)
}
function streak() {
  const w = 256, h = 24
  const c = document.createElement('canvas')
  c.width = w * R
  c.height = h * R
  const g = c.getContext('2d')!
  g.scale(R, R)
  const gr = g.createLinearGradient(0, 0, w, 0)
  gr.addColorStop(0, 'rgba(255,255,255,0)')
  gr.addColorStop(0.55, 'rgba(255,236,180,.9)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gr
  g.beginPath()
  g.ellipse(w / 2, h / 2, w / 2, h / 2 - 4, 0, 0, Math.PI * 2)
  g.fill()
  return Texture.from(c)
}

// One renderer kept for every level-up: destroying a second Pixi app breaks the batcher the board shares.
let appP: Promise<Application> | null = null
function blastApp() {
  if (!appP) {
    const app = new Application()
    appP = app.init({ width: window.innerWidth, height: window.innerHeight, backgroundAlpha: 0, antialias: true, resolution: R, autoDensity: true }).then(() => app)
  }
  return appP
}

type Particle = { s: Sprite; vx: number; vy: number; life: number; decay: number; drag: number; gravity: number; spin: number; flip: number; size: number; kind: 'coin' | 'spark' }

export function LevelUpBlast() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    let cleanup = () => {}
    ;(async () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const app = await blastApp()
      const coinT = await Assets.load<Texture>(`${import.meta.env.BASE_URL}art/nova-coin-3d.webp`)
      if (!alive) return
      app.renderer.resize(width, height)
      host.current?.appendChild(app.canvas)
      app.ticker.start()

      const T = {
        core: glow(256, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,236,180,.9)'], [0.6, 'rgba(245,198,107,.35)'], [1, 'rgba(245,198,107,0)']]),
        spark: glow(32, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,226,150,.9)'], [1, 'rgba(245,170,60,0)']]),
        cyan: glow(32, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(159,247,251,.9)'], [1, 'rgba(87,234,238,0)']]),
        ring: ring(256),
        streak: streak(),
      }
      const cx = width / 2
      const cy = height * 0.42
      const back = new Container()
      const front = new Container()
      app.stage.addChild(back, front)

      const core = new Sprite(T.core)
      core.anchor.set(0.5)
      core.position.set(cx, cy)
      core.blendMode = 'add'
      back.addChild(core)

      const rings: { s: Sprite; t: number; delay: number; to: number }[] = []
      const streaks: { s: Sprite; t: number; delay: number; len: number }[] = []
      const parts: Particle[] = []

      function wave(power: number, delay: number) {
        for (let i = 0; i < 2; i++) {
          const s = new Sprite(T.ring)
          s.anchor.set(0.5)
          s.position.set(cx, cy)
          s.blendMode = 'add'
          s.alpha = 0
          back.addChild(s)
          rings.push({ s, t: 0, delay: delay + i * 0.14, to: (Math.max(width, height) / 256) * 2.2 * power })
        }
        const count = Math.round(14 * power)
        for (let i = 0; i < count; i++) {
          const s = new Sprite(T.streak)
          s.anchor.set(0, 0.5)
          s.position.set(cx, cy)
          s.rotation = (i / count) * Math.PI * 2 + Math.random() * 0.2
          s.blendMode = 'add'
          s.alpha = 0
          back.addChild(s)
          streaks.push({ s, t: 0, delay, len: (0.9 + Math.random() * 0.8) * power })
        }
        window.setTimeout(() => {
          if (!alive) return
          const coins = Math.round(34 * power)
          for (let i = 0; i < coins; i++) {
            const angle = Math.random() * Math.PI * 2
            const speed = (380 + Math.random() * 620) * power
            const size = 20 + Math.random() * 30
            const s = new Sprite(coinT)
            s.anchor.set(0.5)
            s.position.set(cx, cy)
            s.width = s.height = size
            front.addChild(s)
            parts.push({ s, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 260, life: 1, decay: 0.5 + Math.random() * 0.25, drag: 1.6, gravity: 900, spin: (Math.random() - 0.5) * 12, flip: Math.random() * 10, size, kind: 'coin' })
          }
          const sparks = Math.round(90 * power)
          for (let i = 0; i < sparks; i++) {
            const angle = Math.random() * Math.PI * 2
            const speed = (200 + Math.random() * 900) * power
            const size = 6 + Math.random() * 18
            const s = new Sprite(i % 4 === 0 ? T.cyan : T.spark)
            s.anchor.set(0.5)
            s.position.set(cx, cy)
            s.width = s.height = size
            s.blendMode = 'add'
            front.addChild(s)
            parts.push({ s, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, decay: 0.7 + Math.random() * 0.8, drag: 2.6, gravity: 220, spin: 0, flip: 0, size, kind: 'spark' })
          }
        }, delay * 1000)
      }

      wave(1, 0)
      wave(0.6, 0.38)
      let time = 0

      const tick = () => {
        const dt = Math.min(app.ticker.deltaMS / 1000, 0.05)
        time += dt
        // core: a hard white pop that settles into a warm glow and breathes
        const pop = time < 0.12 ? time / 0.12 : Math.max(0.35, 1 - (time - 0.12) * 1.4)
        core.scale.set((1.2 + pop * 2.6) * (1 + Math.sin(time * 6) * 0.04))
        core.alpha = Math.min(1, pop + 0.1)
        for (const r of rings) {
          r.t += dt
          const k = Math.max(0, (r.t - r.delay) / 0.9)
          if (k <= 0) continue
          const e = 1 - Math.pow(1 - Math.min(1, k), 3)
          r.s.scale.set(0.1 + e * r.to)
          r.s.alpha = Math.max(0, 1 - k)
        }
        for (const st of streaks) {
          st.t += dt
          const k = Math.max(0, (st.t - st.delay) / 0.7)
          if (k <= 0) continue
          st.s.scale.set(Math.min(1, k * 2.5) * 2.4 * st.len, 1.4 * (1 - Math.min(1, k)) + 0.2)
          st.s.alpha = Math.max(0, 1 - k)
        }
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]
          p.vx -= p.vx * p.drag * dt
          p.vy -= p.vy * p.drag * dt
          p.vy += p.gravity * dt
          p.s.x += p.vx * dt
          p.s.y += p.vy * dt
          p.life -= p.decay * dt
          if (p.kind === 'coin') {
            p.flip += dt * 9
            p.s.rotation += p.spin * dt
            p.s.width = p.size * Math.abs(Math.cos(p.flip)) + 2
            p.s.height = p.size
            p.s.alpha = Math.min(1, p.life * 2)
          } else {
            const k = Math.max(0, p.life)
            p.s.width = p.s.height = p.size * (0.4 + k)
            p.s.alpha = k
          }
          if (p.life <= 0) {
            p.s.destroy()
            parts.splice(i, 1)
          }
        }
      }
      app.ticker.add(tick)
      cleanup = () => {
        app.ticker.remove(tick)
        app.ticker.stop()
        for (const child of app.stage.removeChildren()) child.destroy({ children: true })
        Object.values(T).forEach((t) => t.destroy(true))
        app.canvas.remove()
      }
    })()
    return () => {
      alive = false
      cleanup()
    }
  }, [])

  return <div ref={host} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }} />
}
