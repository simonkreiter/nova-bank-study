/* Shared game audio policy. Real input only; fade 30–60 s, then pause.
 * A separate output gain preserves user volume, mute, ducking and screen intent.
 */
(() => {
  'use strict';
  if (window.GameAudioIdle) return;
  const LIMIT = 60000, FADE = 30000;
  const contexts = new Map(), media = new Set(), pauseListeners = new Set(), wakeListeners = new Set();
  let lastInput = performance.now(), awaySince = null, paused = false, timer = 0, point = null;
  const now = () => performance.now();
  const deadline = () => Math.min(lastInput + LIMIT, awaySince === null ? Infinity : awaySince + LIMIT);
  const level = () => paused ? 0 : Math.max(0, Math.min(1, (deadline() - now()) / FADE));
  const safe = fn => { try { const p = fn(); if (p && p.catch) p.catch(() => {}); } catch {} };
  function scheduleGain(ctx, gain, waking = false) {
    const t = ctx.currentTime, remaining = Math.max(0, deadline() - now()) / 1000;
    const g = gain.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
    else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); }
    if (paused) { g.setValueAtTime(0, t); return; }
    if (waking) {
      g.linearRampToValueAtTime(1, t + .6);
      g.setValueAtTime(1, t + Math.max(.6, remaining - FADE / 1000));
    } else {
      g.setValueAtTime(level(), t);
      if (remaining > FADE / 1000) g.setValueAtTime(1, t + remaining - FADE / 1000);
    }
    g.linearRampToValueAtTime(0, t + remaining);
  }
  function pause() {
    if (paused) return;
    paused = true;
    for (const [ctx, gain] of contexts) { scheduleGain(ctx, gain); safe(() => ctx.suspend()); }
    for (const el of media) safe(() => el.pause());
    safe(() => window.speechSynthesis?.cancel());
    for (const fn of pauseListeners) safe(fn);
  }
  function arm(waking = false) {
    clearTimeout(timer);
    if (deadline() <= now()) { pause(); return; }
    for (const [ctx, gain] of contexts) scheduleGain(ctx, gain, waking);
    timer = setTimeout(pause, Math.max(0, deadline() - now()));
  }
  function wake() {
    if (document.hidden) return;
    const wasPaused = paused, wasLow = level() < 1;
    paused = false; awaySince = null; lastInput = now();
    arm(wasPaused || wasLow);
    for (const ctx of contexts.keys()) if (ctx.state === 'suspended') safe(() => ctx.resume());
    if (wasPaused) for (const fn of wakeListeners) safe(fn);
  }
  function activity(e) {
    if (e.isTrusted === false || document.hidden || awaySince !== null) return;
    if (e.type === 'pointermove') {
      const next = [e.clientX, e.clientY];
      if (!point) { point = next; return; }
      if (Math.hypot(next[0] - point[0], next[1] - point[1]) < 4) return;
      point = next;
    }
    if (!paused && level() === 1 && now() - lastInput < 500) return;
    wake();
  }
  function visibility(e) {
    if (document.hidden || e.type === 'blur' || !document.hasFocus()) {
      if (awaySince === null) awaySince = now();
      arm();
    } else wake();
  }
  const policy = {
    get paused() { if (!paused && deadline() <= now()) pause(); return paused; },
    get level() { return level(); },
    /** Route explicit game outputs here; never patches browser prototypes. */
    output(ctx) {
      if (!contexts.has(ctx)) {
        const gate = ctx.createGain(); gate.gain.value = level(); gate.connect(ctx.destination);
        contexts.set(ctx, gate); scheduleGain(ctx, gate);
        if (paused) safe(() => ctx.suspend());
      }
      return contexts.get(ctx);
    },
    watchMedia(el) { media.add(el); if (paused) safe(() => el.pause()); return el; },
    onPause(fn) { pauseListeners.add(fn); return () => pauseListeners.delete(fn); },
    onWake(fn) { wakeListeners.add(fn); return () => wakeListeners.delete(fn); },
    snapshot() { return { paused: policy.paused, level: +level().toFixed(3), remainingMs: Math.max(0, Math.round(deadline() - now())), away: awaySince !== null, contexts: [...contexts.keys()].map(c => c.state) }; },
  };
  window.GameAudioIdle = policy;
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'])
    window.addEventListener(type, activity, { capture: true, passive: true });
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('blur', visibility);
  window.addEventListener('focus', visibility);
  window.addEventListener('pagehide', pause);
  // Some embedded browsers change hasFocus without delivering blur/focus reliably.
  // Reconcile state without treating a still-focused page as fresh student input.
  setInterval(() => {
    const absent = document.hidden || !document.hasFocus();
    if (absent && awaySince === null) { awaySince = now(); arm(); }
    else if (!absent && awaySince !== null) wake();
  }, 1000);
  arm();
})();
/* End of audio-idle.js */
