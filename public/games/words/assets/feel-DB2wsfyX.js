import * as Phaser from "phaser";
import { n as num, t } from "./i18n-B-axIuf9.js";
import { S as SCORING } from "./rules-DVNSFGxc.js";
const GOLD = 16761402;
const MARKER_TINTS = [6220500, 8246268, 12891645, 16361684, 16639626];
const mid = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
class StageScene extends Phaser.Scene {
  reducedMotion = false;
  dpr = 1;
  /** The UI's own scale (logical px -> CSS px), so effects grow with the stage. */
  uiScale = 1;
  live = /* @__PURE__ */ new Set();
  freezeTimer = 0;
  constructor() {
    super("stage");
  }
  setReducedMotion(on) {
    this.reducedMotion = on;
  }
  setOverdrive(_level) {
  }
  create() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.makeTextures();
  }
  px(v) {
    return v * this.uiScale;
  }
  track(o) {
    this.live.add(o);
    this.wake();
    return o;
  }
  drop(o) {
    this.live.delete(o);
    this.tweens.killTweensOf(o);
    o.destroy();
  }
  /** Removes every effect at once: a new grid or screen never inherits falling confetti. */
  clear() {
    for (const o of [...this.live]) this.drop(o);
  }
  // ------------------------------------------------------------ idle sleep
  // Nothing on the canvas: the game loop goes to sleep (no redraw, no rAF work) until an effect
  // starts. Cheap laptops (Chromebooks) feel this most.
  emptySince = 0;
  wake() {
    if (!this.game.loop.running) this.game.loop.wake(true);
    this.emptySince = 0;
  }
  update(time) {
    if (this.live.size || this.tweens.getTweens().length || this.freezeTimer) {
      this.emptySince = 0;
      return;
    }
    if (!this.emptySince) {
      this.emptySince = time;
      return;
    }
    if (time - this.emptySince > 250) this.game.loop.sleep();
  }
  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const tex = (key, w, h, draw) => {
      if (this.textures.exists(key)) return;
      g.clear();
      draw();
      g.generateTexture(key, w, h);
    };
    tex("dot", 32, 32, () => {
      for (let i = 16; i > 0; i--) {
        g.fillStyle(16777215, (1 - i / 16) * 0.22 + (i < 5 ? 0.6 : 0));
        g.fillCircle(16, 16, i);
      }
    });
    tex("core", 16, 16, () => {
      g.fillStyle(16777215, 1).fillCircle(8, 8, 8);
    });
    tex("chip", 14, 7, () => {
      g.fillStyle(16777215, 1).fillRoundedRect(0, 0, 14, 7, 2);
    });
    tex("spark", 24, 6, () => {
      g.fillStyle(16777215, 1).fillRoundedRect(0, 0, 24, 6, 3);
    });
    tex("star", 24, 24, () => {
      g.fillStyle(16777215, 1);
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 5 : 12;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        pts.push({ x: 12 + Math.cos(a) * r, y: 12 + Math.sin(a) * r });
      }
      g.fillPoints(pts, true);
    });
    tex("hex", 20, 20, () => {
      g.fillStyle(16777215, 1);
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + i * Math.PI / 3;
        pts.push({ x: 10 + Math.cos(a) * 10, y: 10 + Math.sin(a) * 10 });
      }
      g.fillPoints(pts, true);
    });
    g.destroy();
  }
  // ------------------------------------------------------------ time
  /** Hit-stop: every tween and particle freezes for a beat, then the world resumes. */
  hitStop(ms) {
    if (this.reducedMotion || ms <= 0) return;
    this.tweens.timeScale = 0;
    this.time.timeScale = 0;
    for (const o of this.live) if (o instanceof Phaser.GameObjects.Particles.ParticleEmitter) o.timeScale = 0;
    window.clearTimeout(this.freezeTimer);
    this.wake();
    this.freezeTimer = window.setTimeout(() => {
      this.freezeTimer = 0;
      this.tweens.timeScale = 1;
      this.time.timeScale = 1;
      for (const o of this.live) if (o instanceof Phaser.GameObjects.Particles.ParticleEmitter) o.timeScale = 1;
    }, ms);
  }
  zap(from, getTo, color, onHit, duration = 260) {
    if (this.reducedMotion) {
      onHit?.();
      return;
    }
    const a = mid(from);
    const g = this.track(this.add.graphics()).setDepth(27).setBlendMode(Phaser.BlendModes.ADD);
    const N = 14, jag = this.px(14);
    const offs = Array.from({ length: N + 1 }, (_, i) => i === 0 || i === N ? 0 : Phaser.Math.FloatBetween(-1, 1) * jag * Math.sin(Math.PI * i / N));
    const pts = (b) => {
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      return offs.map((o, i) => ({ x: a.x + dx * i / N + nx * o, y: a.y + dy * i / N + ny * o }));
    };
    const stroke = (p, from0, to1, w, c, al) => {
      const i0 = Math.max(0, Math.floor(from0 * N)), i1 = Math.min(N, Math.ceil(to1 * N));
      if (i1 <= i0) return;
      g.lineStyle(w, c, al).beginPath().moveTo(p[i0].x, p[i0].y);
      for (let i = i0 + 1; i <= i1; i++) g.lineTo(p[i].x, p[i].y);
      g.strokePath();
    };
    const st = { t: 0 };
    let hit = false;
    this.tweens.add({
      targets: st,
      t: 1.6,
      duration: duration * 1.6,
      ease: "Linear",
      onUpdate: () => {
        const p = pts(mid(getTo())), head = Math.min(1, st.t), tail = Math.max(0, st.t - 0.55);
        const fade = st.t > 1 ? 1 - (st.t - 1) / 0.6 : 1;
        g.clear();
        stroke(p, tail, head, this.px(10), color, 0.35 * fade);
        stroke(p, tail, head, this.px(5), color, 0.8 * fade);
        stroke(p, Math.max(tail, head - 0.35), head, this.px(2.2), 16777215, fade);
        if (!hit && st.t >= 1) {
          hit = true;
          const b = mid(getTo());
          this.sparks(b.x, b.y, 12, [color, 16777215], 0.8);
          this.ring(b.x, b.y, color, 46, 320);
          onHit?.();
        }
      },
      onComplete: () => {
        if (!hit) onHit?.();
        this.drop(g);
      }
    });
  }
  // ------------------------------------------------------------ energy
  /** A small energy orb that arcs from one rect into another, trailing light. */
  energy(getFrom, getTo, color, onArrive, duration = 560, lift = 70) {
    if (this.reducedMotion) {
      onArrive?.();
      return;
    }
    const a0 = mid(getFrom());
    const orb = this.track(this.add.image(a0.x, a0.y, "dot")).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(30).setScale(this.px(1.5));
    const core = this.track(this.add.image(a0.x, a0.y, "core")).setDepth(31).setScale(this.px(0.6));
    const trail = this.track(this.add.particles(0, 0, "dot", {
      speed: { min: 4, max: 20 },
      scale: { start: this.px(0.7), end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [color, 16777215],
      lifespan: 340,
      frequency: 12,
      blendMode: "ADD"
    }));
    trail.setDepth(29);
    trail.startFollow(orb);
    const st = { t: 0 };
    const side = Math.random() < 0.5 ? -1 : 1;
    this.tweens.add({
      targets: st,
      t: 1,
      duration,
      ease: "Sine.easeInOut",
      onUpdate: () => {
        const a = mid(getFrom()), b = mid(getTo());
        const cx = (a.x + b.x) / 2 + side * this.px(60), cy = Math.min(a.y, b.y) - this.px(lift);
        const t2 = st.t, u = 1 - t2;
        const x = u * u * a.x + 2 * u * t2 * cx + t2 * t2 * b.x;
        const y = u * u * a.y + 2 * u * t2 * cy + t2 * t2 * b.y;
        orb.setPosition(x, y).setScale(this.px(1.5 - 0.6 * t2));
        core.setPosition(x, y);
      },
      onComplete: () => {
        this.drop(orb);
        this.drop(core);
        trail.stop();
        this.time.delayedCall(360, () => this.drop(trail));
        const b = mid(getTo());
        this.ring(b.x, b.y, color, 34, 260);
        onArrive?.();
      }
    });
  }
  // ------------------------------------------------------------ bursts
  /** Sparks: additive streaks that fly out and fade, with a white core. */
  sparks(x, y, count, tints, power = 1) {
    if (this.reducedMotion) return;
    const e = this.track(this.add.particles(x, y, "spark", {
      speed: { min: this.px(140) * power, max: this.px(360) * power },
      angle: { min: 0, max: 360 },
      rotate: { onEmit: (p) => Phaser.Math.RadToDeg(Math.atan2(p?.velocityY ?? 0, p?.velocityX ?? 1)) },
      scale: { start: this.px(0.9), end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 320, max: 620 },
      tint: tints,
      blendMode: "ADD",
      emitting: false
    }));
    e.setDepth(25);
    e.explode(count);
    this.time.delayedCall(800, () => this.drop(e));
  }
  /** Confetti-ish shapes flung from a point, with gravity. */
  burst(x, y, color, strength = 1) {
    if (this.reducedMotion) return;
    const n = Math.round(18 * strength);
    for (let i = 0; i < n; i++) {
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const sp = this.px(Phaser.Math.FloatBetween(90, 250)) * (0.75 + strength * 0.25);
      const key = i % 5 === 0 ? "star" : i % 3 === 0 ? "hex" : "chip";
      const p = this.track(this.add.image(x, y, key)).setTint(i % 4 === 0 ? 16777215 : i % 3 === 0 ? GOLD : color).setScale(this.px(Phaser.Math.FloatBetween(0.45, 1))).setAngle(Phaser.Math.Between(0, 360)).setDepth(24);
      const tx = x + Math.cos(a) * sp, ty = y + Math.sin(a) * sp;
      this.tweens.add({ targets: p, x: tx, duration: Phaser.Math.Between(520, 820), ease: "Cubic.easeOut" });
      this.tweens.add({
        targets: p,
        y: { from: y, to: ty + this.px(70) },
        angle: p.angle + Phaser.Math.Between(-260, 260),
        alpha: 0,
        scale: 0.05,
        duration: Phaser.Math.Between(520, 820),
        ease: "Quad.easeIn",
        onComplete: () => this.drop(p)
      });
    }
    this.sparks(x, y, Math.round(10 * strength), [color, 16777215], 1);
    this.ring(x, y, color);
  }
  /** One glowing dot of the comet that follows a finger dragging across the wheel. */
  trail(x, y) {
    if (this.reducedMotion) return;
    const d = this.track(this.add.image(x, y, "dot")).setTint(GOLD).setBlendMode(Phaser.BlendModes.ADD).setDepth(26).setScale(this.px(1.1)).setAlpha(0.9);
    this.tweens.add({ targets: d, scale: 0, alpha: 0, duration: 300, ease: "Quad.easeOut", onComplete: () => this.drop(d) });
  }
  /** A heart breaking: shards fly out and fall, spinning. */
  shatter(x, y, color) {
    if (this.reducedMotion) return;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + Phaser.Math.FloatBetween(-1.3, 1.3);
      const sp = this.px(Phaser.Math.FloatBetween(30, 70));
      const p = this.track(this.add.image(x, y, i % 3 ? "chip" : "hex")).setTint(i % 4 ? color : 16777215).setScale(this.px(Phaser.Math.FloatBetween(0.45, 0.8))).setAngle(Phaser.Math.Between(0, 360)).setDepth(24);
      this.tweens.add({ targets: p, x: x + Math.cos(a) * sp, duration: 700, ease: "Cubic.easeOut" });
      this.tweens.add({
        targets: p,
        y: { from: y, to: y + Math.sin(a) * sp + this.px(80) },
        angle: p.angle + Phaser.Math.Between(-300, 300),
        alpha: 0,
        duration: 700,
        ease: "Quad.easeIn",
        onComplete: () => this.drop(p)
      });
    }
  }
  ring(x, y, color, radius = 120, duration = 480) {
    if (this.reducedMotion) return;
    const g = this.track(this.add.circle(x, y, this.px(10)).setStrokeStyle(this.px(4), color, 0.9).setDepth(23));
    this.tweens.add({
      targets: g,
      radius: this.px(radius),
      alpha: 0,
      duration,
      ease: "Cubic.easeOut",
      onUpdate: () => g.setStrokeStyle(this.px(4) * g.alpha + 0.5, color, g.alpha),
      onComplete: () => this.drop(g)
    });
  }
  /** Antonym: sparks and two shockwaves driven apart along the line between the words. */
  split(x, y, color, horizontal = true) {
    if (this.reducedMotion) return;
    for (const dir of [-1, 1]) {
      const g = this.track(this.add.circle(x, y, this.px(8)).setStrokeStyle(this.px(3), color, 0.9).setDepth(23));
      this.tweens.add({
        targets: g,
        x: horizontal ? x + dir * this.px(180) : x,
        y: horizontal ? y : y + dir * this.px(130),
        radius: this.px(54),
        alpha: 0,
        duration: 460,
        ease: "Cubic.easeOut",
        onUpdate: () => g.setStrokeStyle(this.px(3) * g.alpha + 0.5, color, g.alpha),
        onComplete: () => this.drop(g)
      });
      const e = this.track(this.add.particles(x, y, "spark", {
        speed: { min: this.px(220), max: this.px(420) },
        angle: horizontal ? dir < 0 ? { min: 160, max: 200 } : { min: -20, max: 20 } : dir < 0 ? { min: 250, max: 290 } : { min: 70, max: 110 },
        rotate: { onEmit: (p) => Phaser.Math.RadToDeg(Math.atan2(p?.velocityY ?? 0, p?.velocityX ?? 1)) },
        scale: { start: this.px(0.9), end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 280, max: 520 },
        tint: [color, 16777215],
        blendMode: "ADD",
        emitting: false
      }));
      e.setDepth(25);
      e.explode(12);
      this.time.delayedCall(700, () => this.drop(e));
    }
  }
  /** Synonym: sparks pulled into the centre, then a soft ring. */
  converge(x, y, color) {
    if (this.reducedMotion) return;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      const r = this.px(Phaser.Math.Between(110, 170));
      const p = this.track(this.add.image(x + Math.cos(a) * r, y + Math.sin(a) * r, "dot")).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setScale(this.px(0.7)).setAlpha(0).setDepth(25);
      this.tweens.add({ targets: p, x, y, alpha: { from: 0.95, to: 0.3 }, scale: this.px(0.25), duration: 260, delay: i * 6, ease: "Cubic.easeIn", onComplete: () => this.drop(p) });
    }
    this.time.delayedCall(250, () => this.ring(x, y, color, 90, 380));
  }
  /** Confetti cannons from both bottom corners, in the highlighter colours. */
  confetti(strength = 1) {
    if (this.reducedMotion) return;
    const W = this.scale.width, H = this.scale.height;
    const per = Math.round(60 * strength);
    const fire = (x, angle) => {
      const e = this.track(this.add.particles(x, H + 10, "chip", {
        speed: { min: H * 1.05, max: H * 1.75 },
        angle,
        gravityY: H * 1.5,
        scale: { min: this.px(0.6), max: this.px(1.3) },
        rotate: { start: 0, end: 720 },
        alpha: { start: 1, end: 0.85 },
        lifespan: 2600,
        tint: [...MARKER_TINTS, 16777215],
        emitting: false
      }));
      e.setDepth(32);
      e.explode(per);
      const s = this.track(this.add.particles(x, H + 10, "star", {
        speed: { min: H * 0.95, max: H * 1.5 },
        angle,
        gravityY: H * 1.4,
        scale: { min: this.px(0.5), max: this.px(1) },
        rotate: { start: 0, end: 360 },
        lifespan: 2600,
        tint: [GOLD, 16777215],
        emitting: false
      }));
      s.setDepth(32);
      s.explode(Math.round(per / 5));
      this.time.delayedCall(2800, () => {
        this.drop(e);
        this.drop(s);
      });
    };
    fire(W * 0.06, { min: -82, max: -58 });
    fire(W * 0.94, { min: -122, max: -98 });
  }
}
function createStage(parent) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    transparent: true,
    banner: false,
    // a zero-sized canvas makes WebGL throw "Framebuffer: Incomplete Attachment" on resize
    scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%", min: { width: 320, height: 240 } },
    input: { mouse: false, touch: false, keyboard: false },
    audio: { noAudio: true },
    render: { antialias: true, powerPreference: "low-power" },
    fps: { target: 60, smoothStep: true },
    scene: [StageScene]
  });
}
let reduced$1 = false;
function setReducedMotion(on) {
  reduced$1 = on;
}
function ripple(btn, ev) {
  if (reduced$1) return;
  const r = btn.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.className = "ripple";
  dot.style.left = `${ev ? ev.clientX - r.left : r.width / 2}px`;
  dot.style.top = `${ev ? ev.clientY - r.top : r.height / 2}px`;
  btn.append(dot);
  window.setTimeout(() => dot.remove(), 600);
}
function magnetic(btn, strength = 7) {
  btn.addEventListener("pointermove", (e) => {
    if (reduced$1 || btn.disabled) return;
    const r = btn.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    btn.style.setProperty("--mx", `${(x * strength).toFixed(1)}px`);
    btn.style.setProperty("--my", `${(y * strength * 0.5).toFixed(1)}px`);
  });
  const reset = () => {
    btn.style.setProperty("--mx", "0px");
    btn.style.setProperty("--my", "0px");
  };
  btn.addEventListener("pointerleave", reset);
  btn.addEventListener("pointerdown", reset);
}
function shake(target, strength = 1) {
  if (reduced$1) return;
  const start = performance.now();
  const total = 240 * Math.min(1.5, strength);
  const amp = 6.5 * strength;
  const step = () => {
    const t2 = (performance.now() - start) / total;
    if (t2 >= 1) {
      target.style.translate = "";
      return;
    }
    const d = (1 - t2) ** 2;
    target.style.translate = `${((Math.random() * 2 - 1) * amp * d).toFixed(2)}px ${((Math.random() * 2 - 1) * amp * d).toFixed(2)}px`;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function punch(target) {
  if (reduced$1) return;
  target.classList.remove("is-punch");
  void target.offsetWidth;
  target.classList.add("is-punch");
}
function flyPoints(layer, from, to, text, onLand, extraClass = "") {
  if (reduced$1) {
    onLand();
    return;
  }
  const el = document.createElement("span");
  el.className = `points ${extraClass}`.trim();
  el.textContent = text;
  el.style.left = `${from.x}px`;
  el.style.top = `${from.y}px`;
  layer.append(el);
  const t2 = to.getBoundingClientRect();
  const dx = t2.left + t2.width / 2 - from.x;
  const dy = t2.top + t2.height / 2 - from.y;
  const anim = el.animate([
    { transform: "translate(0,0) scale(.6)", opacity: 0, easing: "cubic-bezier(.2,.9,.3,1.3)" },
    { transform: "translate(0,-46px) scale(1.25)", opacity: 1, offset: 0.25, easing: "ease-out" },
    { transform: "translate(0,-56px) scale(1)", opacity: 1, offset: 0.45, easing: "cubic-bezier(.5,0,.75,0)" },
    { transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0.2 }
  ], { duration: 900 });
  anim.onfinish = () => {
    el.remove();
    onLand();
  };
}
let reduced = false;
function setMotionReduced(on) {
  reduced = on;
}
const wait = (ms) => new Promise((r) => window.setTimeout(r, ms));
function play(el, cls, ms) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  if (ms) {
    const h = el;
    h._t ??= {};
    window.clearTimeout(h._t[cls]);
    h._t[cls] = window.setTimeout(() => el.classList.remove(cls), ms);
  }
}
function freezeSprings(ms) {
  if (!reduced) performance.now() + ms;
}
function roll(el, from, to, ms, format = String, onStep) {
  return new Promise((resolve) => {
    if (reduced || ms <= 0 || from === to) {
      el.textContent = format(to);
      onStep?.(to, 1);
      resolve();
      return;
    }
    const t0 = performance.now();
    let shown = from;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (v !== shown) {
        shown = v;
        el.textContent = format(v);
        onStep?.(v, k);
      }
      if (k < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}
const skip = { skippable: false, rush: false };
const rushers = /* @__PURE__ */ new Set();
function beat(ms) {
  if (skip.rush || ms <= 0) return Promise.resolve();
  return new Promise((done) => {
    const go = () => {
      window.clearTimeout(t2);
      rushers.delete(go);
      done();
    };
    const t2 = window.setTimeout(go, ms);
    rushers.add(go);
  });
}
document.addEventListener("pointerdown", () => {
  if (!skip.skippable || skip.rush) return;
  skip.rush = true;
  for (const go of [...rushers]) go();
}, true);
function fmtTime(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
async function celebrate(env, seconds, summary, total, bestCombo, allFound) {
  const { el, audio, centre } = env;
  const stage = env.stage();
  const m = env.motion();
  skip.skippable = true;
  skip.rush = false;
  audio.fx("results");
  await beat(m ? 550 : 0);
  let tickAt = 0;
  await roll(el.statScore, 0, total, skip.rush || !m ? 0 : 900, num, () => {
    if (performance.now() - tickAt > 70) {
      tickAt = performance.now();
      audio.fx("count");
    }
  });
  play(el.statScore, "is-land", 420);
  {
    const c = centre(el.statScore);
    stage?.sparks(c.x, c.y, 16, [GOLD, 16773808, 16777215], 1);
  }
  await beat(m ? 300 : 0);
  const tiles = [
    [el.statTime, seconds, fmtTime],
    [el.statStreak, bestCombo, String],
    [el.statMisses, summary.misses, String]
  ];
  for (const [node, value, format] of tiles) {
    void roll(node, 0, value, m ? 520 : 0, format);
    play(node.parentElement, "is-land", 420);
    audio.fx("count");
    await beat(m ? 140 : 0);
  }
  await beat(m ? 420 : 0);
  punch(el.shaker);
  if (allFound) {
    audio.fx("perfect");
    if (!env.portrait()) {
      document.body.classList.add("fx-behind");
      stage?.confetti(1.4);
    }
  }
  await beat(m ? 700 : 0);
  skip.skippable = false;
  play(el.btnFinish, "is-arrive");
  el.btnFinish.focus({ preventScroll: true });
}
function fillPoints(list, events, total) {
  const sum = (name) => events.filter((e) => e.name === name).reduce((t2, e) => t2 + e.value, 0);
  const count = (name) => events.filter((e) => e.name === name).length;
  const speed = events.filter((e) => e.name === "ADD_SCORE_TIME_BONUS");
  const seconds = speed.reduce((t2, e) => t2 + Math.round(e.value / SCORING.speedPerSecond), 0);
  const words = (n) => n === 1 ? t("pts.oneWord") : t("pts.nWords", { n });
  const rows = [
    ["pts.words", words(count("ADD_SCORE_WORD")), sum("ADD_SCORE_WORD")],
    ["pts.speed", seconds ? t("pts.secLeft", { n: seconds }) : "–", sum("ADD_SCORE_TIME_BONUS")],
    ["pts.misses", `${count("ADD_SCORE_MISS")}`, sum("ADD_SCORE_MISS")],
    ["pts.missed", words(count("ADD_SCORE_MISSED_WORD")), sum("ADD_SCORE_MISSED_WORD")]
  ];
  const row = (label, detail, value, cls, i) => {
    const li = document.createElement("li");
    li.className = cls;
    li.style.setProperty("--i", String(i));
    li.append(
      Object.assign(document.createElement("span"), { className: "pts-label", textContent: label }),
      Object.assign(document.createElement("span"), { className: "pts-detail", textContent: detail }),
      Object.assign(document.createElement("b"), { className: "pts-value", textContent: value })
    );
    return li;
  };
  const signed = (n) => n > 0 ? `+${num(n)}` : n < 0 ? `−${num(-n)}` : "0";
  list.replaceChildren(
    ...rows.map(([key, detail, value], i) => row(t(key), detail, signed(value), value > 0 ? "is-plus" : value < 0 ? "is-minus" : "is-zero", i)),
    row(t("pts.total"), "", num(total), "is-total", rows.length)
  );
}
function fillFound(list, words, missed = false) {
  list.replaceChildren(...words.map((word, i) => {
    const li = document.createElement("li");
    const b = document.createElement("span");
    b.className = missed ? "word-chip word-chip--missed" : "word-chip";
    if (!missed) b.style.setProperty("--mk", `var(--mk-${i % MARKER_TINTS.length})`);
    b.style.setProperty("--i", String(i));
    b.textContent = word;
    li.append(b);
    return li;
  }));
}
function createCategoryIcon(t2) {
  const icon = document.createElement("span");
  icon.className = "category-art";
  icon.setAttribute("aria-hidden", "true");
  const fallback = (text) => {
    icon.classList.add("category-emoji");
    icon.textContent = text;
  };
  if (t2.emoji) {
    fallback(t2.emoji);
    return icon;
  }
  const url = `./art/categories/${t2.id}.webp`;
  const probe = new Image();
  probe.onload = () => {
    icon.style.backgroundImage = `url("${url}")`;
  };
  probe.onerror = () => fallback("✦");
  probe.src = url;
  return icon;
}
const COLS = 11;
const ROWS = 8;
const HIDDEN = [
  ["WORD", 1, 1, 0, 1],
  ["FIND", 7, 0, 0, 1],
  ["LOOK", 0, 9, 1, 0],
  ["SEARCH", 2, 2, 1, 1]
];
const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1]];
const PENS = 5;
function ghostGrid(host, active) {
  const grid = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))));
  for (const [w, r, c, dr, dc] of HIDDEN) [...w].forEach((ch, i) => {
    grid[r + dr * i][c + dc * i] = ch;
  });
  host.style.setProperty("--cols", String(COLS));
  host.style.setProperty("--rows", String(ROWS));
  const cells = grid.flat().map((ch) => Object.assign(document.createElement("span"), { textContent: ch }));
  host.append(...cells);
  let pen = 0;
  const stroke = () => {
    if (!active() || document.hidden) return;
    let r, c, dr, dc, len;
    if (Math.random() < 0.5) {
      const h = HIDDEN[Math.floor(Math.random() * HIDDEN.length)];
      [, r, c, dr, dc] = h;
      len = h[0].length;
    } else {
      [dr, dc] = DIRS[Math.floor(Math.random() * DIRS.length)];
      len = 3 + Math.floor(Math.random() * 3);
      r = dr < 0 ? len - 1 + Math.floor(Math.random() * (ROWS - len + 1)) : Math.floor(Math.random() * (ROWS - (dr ? len - 1 : 0)));
      c = Math.floor(Math.random() * (COLS - len + 1));
    }
    const lit = Array.from({ length: len }, (_, i) => cells[(r + dr * i) * COLS + c + dc * i]);
    const mark = document.createElement("i");
    mark.style.setProperty("--r", String(r + dr * (len - 1) / 2));
    mark.style.setProperty("--c", String(c + dc * (len - 1) / 2));
    mark.style.setProperty("--len", String((len - 1) * Math.hypot(dr, dc) + 1));
    mark.style.setProperty("--a", `${Math.atan2(dr, dc)}rad`);
    mark.style.setProperty("--mk", `var(--mk-${pen++ % PENS})`);
    host.append(mark);
    lit.forEach((s) => s.classList.add("is-lit"));
    window.setTimeout(() => {
      mark.remove();
      lit.forEach((s) => s.classList.remove("is-lit"));
    }, 3200);
  };
  window.setInterval(stroke, 1100);
}
const TINTS = ["255, 214, 120", "120, 240, 255", "255, 140, 220", "190, 150, 255", "255, 255, 255"];
function place(s) {
  const star = Math.random() < 0.45;
  s.className = star ? "sparkle sparkle--star" : "sparkle";
  s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
  s.style.top = `${(Math.pow(Math.random(), 0.75) * 96 + 2).toFixed(2)}%`;
  s.style.setProperty("--sz", `${(star ? 26 + Math.random() * 22 : 7 + Math.random() * 7).toFixed(1)}px`);
  s.style.setProperty("--tint", TINTS[Math.floor(Math.random() * TINTS.length)]);
  s.style.setProperty("--rise", `${(-12 - Math.random() * 34).toFixed(0)}px`);
  s.style.setProperty("--sway", `${((Math.random() - 0.5) * 24).toFixed(0)}px`);
}
function sparkles(host) {
  const count = matchMedia("(orientation: portrait)").matches ? 26 : 44;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("i");
    place(s);
    s.style.setProperty("--dur", `${(7 + Math.random() * 6).toFixed(2)}s`);
    s.style.animationDelay = `${(-Math.random() * 13).toFixed(2)}s`;
    s.addEventListener("animationiteration", () => place(s));
    host.append(s);
  }
}
export {
  GOLD as G,
  MARKER_TINTS as M,
  setReducedMotion as a,
  createCategoryIcon as b,
  createStage as c,
  flyPoints as d,
  shake as e,
  fmtTime as f,
  ghostGrid as g,
  roll as h,
  celebrate as i,
  freezeSprings as j,
  beat as k,
  fillFound as l,
  magnetic as m,
  fillPoints as n,
  setMotionReduced as o,
  play as p,
  skip as q,
  ripple as r,
  sparkles as s,
  wait as w
};
/* End of assets/feel-DB2wsfyX.js */
