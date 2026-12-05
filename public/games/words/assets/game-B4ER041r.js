/* empty css               */
import { A as AudioManager, P as PENTA, S as STAR_NOTES } from "./audio-DerCTl6C.js";
import {
  a as STORE_PREFIX,
  l as levelRules,
  p as pickTheme,
  r as roundWords,
  s as seeded,
  e as effectiveReducedMotion,
  b as loadPrefs,
  c as savePrefs,
  d as Score,
  N as NoThemesError,
  f as systemReducedMotion,
  g as setBlockedExtra,
  h as parseThemes,
  R as Round,
  C as COMBO_MS,
  M as MAX_MULT,
  i as snapLine } from "./rules-DVNSFGxc.js";
import {
  g as ghostGrid,
  s as sparkles,
  m as magnetic,
  r as ripple,
  p as play,
  c as createStage,
  a as setReducedMotion,
  f as fmtTime,
  w as wait,
  M as MARKER_TINTS,
  b as createCategoryIcon,
  d as flyPoints,
  G as GOLD,
  e as shake,
  h as roll,
  i as celebrate,
  j as freezeSprings,
  k as beat,
  l as fillFound,
  n as fillPoints,
  o as setMotionReduced,
  q as skip } from "./feel-DB2wsfyX.js";
import { s as setLang, t, B as BLOCKED_BY_LANG, l as localeOf, n as num } from "./i18n-B-axIuf9.js";
import { l as layout, a as lean, s as sizeBoard } from "./layout-OqNjH9hN.js";
const DEMO = { matchId: "demo-match", at: "demo-token" };
const KEY = `${STORE_PREFIX}.match.v1`;
const PLAYED_KEY = `${STORE_PREFIX}.played.v1`;
const MATCH_SIZE = 8;
const PUZZLE_SECONDS = 45;
const MAX_MISSES = 5;
const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
  }
};
function readMatch(search = location.search) {
  const q = new URLSearchParams(search);
  const matchId = q.get("matchId"), at = q.get("at");
  if (!matchId && !at) {
    const saved = load(KEY, null);
    return saved?.matchId ? { ...saved, demo: false, source: "saved" } : { ...DEMO, demo: true, source: "demo" };
  }
  const m = { matchId: matchId || DEMO.matchId, at: at || DEMO.at };
  save(KEY, m);
  const rest = search.slice(1).split("&").filter((p) => p && !/^(matchId|at)=/.test(p)).join("&");
  try {
    history.replaceState(history.state, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
  } catch {
  }
  return { ...m, demo: false, source: "url", missing: [!matchId && "matchId", !at && "at"].filter(Boolean) };
}
const match = typeof location === "undefined" ? { ...DEMO, demo: true, source: "demo" } : readMatch();
const matchPlayed = () => !match.demo && load(PLAYED_KEY, null) === match.matchId;
const useMatch = () => {
  if (!match.demo) save(PLAYED_KEY, match.matchId);
};
function matchSetup(book2, matchId = match.matchId) {
  const rand = seeded(`match:${matchId}`);
  const rules = levelRules(0, book2.wordsPerRound);
  const theme2 = pickTheme(book2, null, "money", rand);
  const words = roundWords(theme2, 5, rand);
  return { rand, theme: theme2, words, dirs: rules.dirs, tier: rules.tier };
}
const API = {
  /** No backend in the study version. */
  base: ""
  // the study version runs as a demo and never calls a backend
};
if (["localhost", "127.0.0.1"].includes(location.hostname)) {
  const o = new URLSearchParams(location.search).get("api");
  if (o) API.base = o.replace(/\/$/, "");
}
const PENDING_KEY = `${STORE_PREFIX}.pendingScore.v1`;
const apiLog = [];
function note(call, status, detail = "") {
  apiLog.push({ call, status, detail, at: (/* @__PURE__ */ new Date()).toISOString().slice(11, 19) });
  if (apiLog.length > 40) apiLog.shift();
}
const authHeaders = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${match.at}` });
async function finishGame(score2, breakdown = null) {
  if (match.demo) return { ok: true, demo: true };
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ matchId: match.matchId, score: score2, breakdown }));
  } catch {
  }
  try {
    const res = await fetch(`${API.base}/game-finish`, { method: "POST", headers: authHeaders(), body: JSON.stringify(breakdown ? { score: score2, breakdown } : { score: score2 }) });
    note("POST game-finish", res.status, res.ok ? "" : await res.text().catch(() => ""));
    if (!res.ok) return { ok: false, status: res.status };
    try {
      localStorage.removeItem(PENDING_KEY);
    } catch {
    }
    return { ok: true };
  } catch (e) {
    console.warn("[api] game-finish failed", e);
    note("POST game-finish", "no answer", String(e));
    return { ok: false, offline: true };
  }
}
function resendPendingScore() {
  let p = null;
  try {
    p = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "null");
  } catch {
  }
  if (!p || match.demo || p.matchId !== match.matchId) return null;
  return finishGame(p.score, p.breakdown ?? null);
}
async function loadGameState(timeout = 6e3) {
  if (match.demo) return { ok: false, demo: true };
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeout);
  try {
    const res = await fetch(`${API.base}/game-state`, { headers: authHeaders(), signal: ctl.signal });
    note("GET game-state", res.status, res.ok ? "" : await res.text().catch(() => ""));
    if (!res.ok) return { ok: false, status: res.status };
    const body = await res.json();
    const d = body?.data ?? {};
    return { ok: true, state: d.state ?? null, finished: !!d.finished, updatedAt: d.updatedAt ?? null };
  } catch (e) {
    console.warn("[api] game-state (get) failed", e);
    note("GET game-state", "no answer", String(e));
    return { ok: false, offline: true };
  } finally {
    clearTimeout(timer);
  }
}
const gameStateReady = loadGameState();
let saving = false, queued = null;
function saveGameState(state) {
  if (match.demo) return;
  queued = state;
  if (!saving) void flush();
}
async function flush() {
  saving = true;
  while (queued) {
    const body = JSON.stringify(queued);
    queued = null;
    try {
      const res = await fetch(`${API.base}/game-state`, { method: "POST", headers: authHeaders(), body });
      note("POST game-state", res.status, res.ok ? "" : await res.text().catch(() => ""));
      if (!res.ok) console.warn("[api] game-state (post)", res.status);
    } catch (e) {
      console.warn("[api] game-state (post) failed", e);
      note("POST game-state", "no answer", String(e));
    }
  }
  saving = false;
}
function sendMessageToApp(eventName, context = {}) {
  const message = { eventName, context };
  const w = window;
  const tries = [
    () => {
      if (window.parent && window.parent !== window) window.parent.postMessage(message, "*");
    },
    () => w.webkit?.messageHandlers?.message?.postMessage(message),
    () => w.webkit?.messageHandlers?.appMessge?.postMessage(message),
    () => w.Android?.message?.(JSON.stringify(message)),
    () => w.Android?.appMessge?.(JSON.stringify(message))
  ];
  for (const t2 of tries) {
    try {
      t2();
    } catch (e) {
      console.warn("[bridge] a channel failed", eventName, e);
    }
  }
  console.info("[bridge] sent", message);
}
const tell = (eventName, extra = {}) => sendMessageToApp(eventName, { matchId: match.matchId, timestamp: Date.now(), ...extra });
const MATCH_LANG = new URLSearchParams(location.search).get("lang") === "de" ? "de" : "en";
const DEBUG = (() => {
  const v = new URLSearchParams(location.search).get("debug");
  return v !== null && !/^(0|false|no|off)$/i.test(v);
})();
const debugLog = (...args) => {
  if (DEBUG) console.log("%c[Word Search]", "color:#0b6f7b;font-weight:bold", ...args);
};
if (DEBUG) debugLog("debug on: each grid lists its words and where they start.");
const $ = (id) => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`#${id} is missing`);
  return node;
};
const el = {
  viewport: $("viewport"),
  shaker: $("shaker"),
  curtain: $("curtain"),
  screenPlay: $("screen-play"),
  screenResults: $("screen-results"),
  screenEmpty: $("screen-empty"),
  cover: $("tap-start"),
  btnStart: $("btn-start"),
  startNote: $("start-note"),
  btnSound: $("btn-sound"),
  btnFull: $("btn-full"),
  btnHelp: $("btn-help"),
  btnForfeit: $("btn-forfeit"),
  clockPill: $("clock-pill"),
  clockLive: $("clock-live"),
  missesPill: $("misses-pill"),
  missDots: $("miss-dots"),
  foundPill: $("found-pill"),
  foundLive: $("found-live"),
  streak: $("streak"),
  streakCount: $("streak-count"),
  scorePill: $("score-pill"),
  scoreLive: $("score-live"),
  statScore: $("stat-score"),
  statBest: $("stat-best"),
  segments: $("segments"),
  progressLabel: $("progress-label"),
  play: document.querySelector(".play"),
  sheet: $("sheet"),
  board: $("board"),
  cells: $("cells"),
  selPreview: $("sel-preview"),
  marks: $("marks"),
  cursor: $("cursor"),
  wordList: $("word-list"),
  resultsTitle: $("results-title"),
  scoreDetail: $("score-detail"),
  statTime: $("stat-time"),
  statStreak: $("stat-streak"),
  statMisses: $("stat-misses"),
  tiles: $("tiles"),
  btnFinish: $("btn-finish"),
  btnRetry: $("btn-retry"),
  saveText: $("save-text"),
  themeReveal: $("theme-reveal"),
  themeName: $("theme-name"),
  colPoints: $("col-points"),
  colFound: $("col-found"),
  colFoundH: $("col-found-h"),
  colMissed: $("col-missed"),
  colMissedBox: $("col-missed-box"),
  emptyBody: $("empty-body"),
  dialogHelp: $("dialog-help"),
  dialogConfirm: $("dialog-confirm"),
  btnConfirmForfeit: $("btn-confirm-forfeit"),
  live: $("live"),
  liveAssertive: $("live-assertive")
};
const DIALOGS = [el.dialogHelp, el.dialogConfirm];
let prefs = loadPrefs();
setLang(MATCH_LANG);
const audio = new AudioManager(prefs);
ghostGrid($("ghost"), () => !calm() && document.body.dataset.screen === "boot");
sparkles($("sparkles"));
let stage = null;
let book = null;
let theme = null;
let score = new Score();
let scoreShown = 0;
let comboTimer = 0;
let round = null;
let screen = null;
let transitioning = false;
let ready = false;
let gridToken = 0;
let lastFocus = null;
let server = null;
let clockEndsAt = null;
let used = [];
let gameOver = false;
const reduced = () => systemReducedMotion();
const calm = () => effectiveReducedMotion(prefs);
const motion = () => !calm();
const portrait = () => document.body.dataset.orient === "port";
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function say(text, assertive = false) {
  const node = assertive ? el.liveAssertive : el.live;
  node.textContent = "";
  window.setTimeout(() => {
    node.textContent = text;
  }, 30);
}
function centre(node) {
  const r = node.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function panOf(node) {
  const c = centre(node);
  return clamp((c.x / Math.max(1, window.innerWidth) - 0.5) * 1.4, -0.8, 0.8);
}
function applyReducedMotion() {
  const on = calm();
  document.documentElement.dataset.reducedMotion = String(on);
  stage?.setReducedMotion(on);
  setReducedMotion(on);
  setMotionReduced(on);
  document.documentElement.dataset.calm = String(calm());
}
function hitStop(ms = 70) {
  if (!motion()) return;
  document.body.classList.add("hitstop");
  freezeSprings(ms);
  stage?.hitStop(ms);
  window.setTimeout(() => document.body.classList.remove("hitstop"), ms);
}
function vibrate(pattern) {
  try {
    if (prefs.vibration && navigator.vibrate && matchMedia("(pointer: coarse)").matches) navigator.vibrate(pattern);
  } catch {
  }
}
const SCREENS = { play: el.screenPlay, results: el.screenResults, empty: el.screenEmpty };
function enterScreen(which) {
  for (const [k, node2] of Object.entries(SCREENS)) {
    const on = k === which;
    node2.classList.toggle("is-active", on);
    node2.classList.remove("is-leaving");
    if (!on) node2.classList.remove("is-entering");
  }
  const node = SCREENS[which];
  node.classList.remove("is-entering");
  void node.offsetWidth;
  node.classList.add("is-entering");
  screen = which;
  document.body.dataset.screen = which;
  document.body.classList.remove("fx-behind");
  lean(0, 0);
  sizeBoard();
}
const WIPE_MS = 560, WIPE_EASE = "cubic-bezier(.65,0,.35,1)", HOLD_MS = 700;
const slant = (l, r) => `polygon(calc(${l}% + 12.47vh) 0, calc(${r}% + 12.47vh) 0, calc(${r}% - 12.47vh) 100%, calc(${l}% - 12.47vh) 100%)`;
function curtain(covered) {
  const onCovered = () => {
    stage?.clear();
    covered();
  };
  if (!motion()) {
    onCovered();
    return Promise.resolve();
  }
  const [art, ...stripes] = [...el.curtain.children];
  const done = (a) => a.finished.catch(() => void 0);
  const sweep = (edge) => Promise.all([
    ...stripes.map((b, i) => done(b.animate(
      [{ transform: "translateX(-40vw) skewX(-14deg)" }, { transform: "translateX(150vw) skewX(-14deg)" }],
      { duration: WIPE_MS, delay: i * 70, easing: WIPE_EASE, fill: "forwards" }
    ))),
    // the picture's edge sits under the second stripe (1.5% in from its left side), so no gap shows between them
    done(art.animate([{ clipPath: edge(-38.5) }, { clipPath: edge(151.5) }], { duration: WIPE_MS, delay: 70, easing: WIPE_EASE, fill: "forwards" }))
  ]);
  audio.fx("swoosh");
  return sweep((x) => slant(-60, x)).then(async () => {
    onCovered();
    art.animate([{ transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: HOLD_MS + WIPE_MS, easing: "ease-out" });
    await wait(HOLD_MS);
    audio.fx("whoosh");
    await sweep((x) => slant(x, 175));
  });
}
let goChain = Promise.resolve();
function go(which, onCovered) {
  goChain = goChain.then(async () => {
    transitioning = true;
    const from = screen ? SCREENS[screen] : null;
    if (from && motion()) from.classList.add("is-leaving");
    await curtain(() => {
      onCovered?.();
      enterScreen(which);
    });
    transitioning = false;
  });
  return goChain;
}
const openDialogEl = () => DIALOGS.find((d) => !d.hidden && !d.classList.contains("is-closing")) ?? null;
const anyDialogOpen = () => DIALOGS.some((d) => !d.hidden);
let pressedAt = -Infinity;
const justPressed = () => performance.now() - pressedAt < 250;
function openDialog(node) {
  if (!node.hidden) return;
  lastFocus = document.activeElement;
  node.classList.remove("is-closing");
  node.hidden = false;
  window.clearTimeout(comboTimer);
  if (!justPressed()) audio.fx("pop");
  node.querySelector("button:not([hidden]), input")?.focus();
}
function closeDialog(node) {
  if (node.hidden || node.classList.contains("is-closing")) return;
  if (!justPressed()) audio.fx("swoosh");
  node.classList.add("is-closing");
  window.setTimeout(() => {
    node.hidden = true;
    node.classList.remove("is-closing");
  }, reduced() ? 0 : 200);
  if (ready && screen === "play") {
    score.hold(performance.now());
    armCombo();
  }
  lastFocus?.focus({ preventScroll: true });
}
document.addEventListener("keydown", (e) => {
  const open = openDialogEl();
  if (!open) return;
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopImmediatePropagation();
    closeDialog(open);
    return;
  }
  if (e.key !== "Tab") return;
  const items = [...open.querySelectorAll("button, input")].filter((n) => !n.hasAttribute("disabled") && !n.hidden);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});
for (const node of document.querySelectorAll("[data-close-dialog]")) {
  node.addEventListener("click", () => {
    const d = node.closest(".dialog");
    if (d) closeDialog(d);
  });
}
for (const d of DIALOGS) d.addEventListener("pointerdown", (e) => {
  if (e.target === d) closeDialog(d);
});
function syncSound() {
  el.btnSound.setAttribute("aria-pressed", String(!prefs.sound));
  el.btnSound.setAttribute("aria-label", t(prefs.sound ? "sound.mute" : "sound.unmute"));
}
syncSound();
el.btnHelp.addEventListener("click", () => {
  const pausing = screen === "play" && ready && !gameOver;
  $("help-paused").hidden = !pausing;
  if (pausing) pauseClock();
  openDialog(el.dialogHelp);
});
for (const d of [el.dialogHelp, el.dialogConfirm]) new MutationObserver(() => {
  if (el.dialogHelp.hidden && el.dialogConfirm.hidden) resumeClock();
}).observe(d, { attributes: true, attributeFilter: ["hidden"] });
el.btnForfeit.addEventListener("click", () => {
  if (!round || screen !== "play" || gameOver) return;
  if (ready) pauseClock();
  openDialog(el.dialogConfirm);
});
el.btnSound.addEventListener("click", () => {
  prefs = { ...prefs, sound: !prefs.sound };
  savePrefs(prefs);
  audio.applyPrefs(prefs);
  syncSound();
  if (prefs.sound) {
    audio.unlock();
    audio.fx("pop");
  }
});
el.btnFull.addEventListener("click", () => {
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {
  });
  else void document.documentElement.requestFullscreen?.().catch(() => {
  });
});
function feelButton(btn, sound = true) {
  btn.addEventListener("pointerdown", (e) => {
    if (!btn.disabled) {
      pressedAt = performance.now();
      if (sound) audio.fx("press", 1, { pan: panOf(btn) });
      ripple(btn, e);
    }
  });
  btn.addEventListener("pointerup", () => {
    if (!btn.disabled) play(btn, "is-release", 450);
  });
}
for (const btn of document.querySelectorAll(".btn, .icon-btn, .btn-hint")) feelButton(btn);
for (const btn of [el.btnStart, el.btnFinish]) {
  magnetic(btn, 5);
  btn.addEventListener("pointerenter", (e) => {
    if (!btn.disabled && e.pointerType === "mouse") audio.fx("hover", 1, { pan: panOf(btn) });
  });
}
function applyStatic() {
  for (const n of document.querySelectorAll("[data-i18n]")) n.textContent = t(n.dataset.i18n);
  for (const n of document.querySelectorAll("[data-i18n-aria]")) n.setAttribute("aria-label", t(n.dataset.i18nAria));
  for (const n of document.querySelectorAll("[data-i18n-html]")) n.innerHTML = t(n.dataset.i18nHtml, { n: MAX_MISSES, time: fmtTime(PUZZLE_SECONDS) });
  el.board.setAttribute("aria-label", t("board.ariaGeneric"));
  syncSound();
}
function applyLang() {
  setBlockedExtra(BLOCKED_BY_LANG[MATCH_LANG] ?? []);
  audio.setVoiceLang(MATCH_LANG);
  applyStatic();
}
let marks = [];
let cellEls = [];
const cellEl = ([r, c]) => cellEls[r * (round?.current?.size ?? 0) + c];
const penOf = (p, w) => p.words.indexOf(w) % MARKER_TINTS.length;
function paintMark(m) {
  const n = round?.current?.size ?? 1;
  const cs = el.board.clientWidth / n;
  const x0 = (m.a[1] + 0.5) * cs, y0 = (m.a[0] + 0.5) * cs;
  const dx = (m.b[1] - m.a[1]) * cs, dy = (m.b[0] - m.a[0]) * cs;
  m.node.style.width = `${Math.hypot(dx, dy) + cs * 0.78}px`;
  m.node.style.translate = `${x0 - cs * 0.39}px ${y0 - cs * 0.39}px`;
  m.node.style.rotate = `${Math.atan2(dy, dx)}rad`;
}
function paintMarks() {
  marks.forEach(paintMark);
}
function addMark(a, b, cls, pen) {
  const node = document.createElement("div");
  node.className = `mark ${cls}`;
  if (pen !== void 0) node.style.setProperty("--mk", `var(--mk-${pen})`);
  el.marks.append(node);
  const m = { node, a, b };
  marks.push(m);
  paintMark(m);
  return m;
}
function dropMark(m) {
  marks = marks.filter((x) => x !== m);
  m.node.remove();
}
function renderPuzzle(p) {
  gridToken += 1;
  marks = [];
  el.marks.replaceChildren();
  cellEls = p.grid.flatMap((row, r) => row.map((ch, c) => {
    const s = document.createElement("span");
    s.textContent = ch;
    s.style.setProperty("--r", String(r));
    s.style.setProperty("--c", String(c));
    return s;
  }));
  el.cells.replaceChildren(...cellEls);
  el.board.querySelector(".finale-stamp")?.remove();
  el.wordList.replaceChildren(...p.words.map((w, i) => {
    const li = document.createElement("li");
    li.style.setProperty("--i", String(i));
    li.style.setProperty("--mk", `var(--mk-${i % MARKER_TINTS.length})`);
    const t$1 = document.createElement("span");
    t$1.className = "wl-word";
    t$1.textContent = w.item.word;
    li.style.setProperty("--len", String(w.item.word.length));
    li.append(t$1);
    li.setAttribute("aria-label", t(w.found ? "word.found" : "word.aim", { word: w.item.word }));
    return li;
  }));
  for (const w of p.words) if (w.found) addMark(w.cells[0], w.cells.at(-1), "is-found", penOf(p, w));
  for (const [i, w] of p.words.entries()) el.wordList.children[i]?.classList.toggle("is-found", w.found);
  cursor = [Math.floor(p.size / 2), Math.floor(p.size / 2)];
  anchor = null;
  paintPreview(null);
  sizeBoard();
  el.board.classList.remove("is-dealing");
  void el.board.offsetWidth;
  el.board.classList.add("is-dealing");
  const tok = gridToken;
  window.setTimeout(() => {
    if (tok === gridToken) el.board.classList.remove("is-dealing");
  }, (p.size - 1) * 42 + 450);
  el.board.setAttribute("aria-label", t("board.aria", { n: p.size, words: p.words.length }));
  if (DEBUG) console.table(p.words.map((w) => ({ word: w.letters, starts: `row ${w.cells[0][0] + 1}, column ${w.cells[0][1] + 1}`, direction: dirName(w) })));
}
function dirName(w) {
  const [dr, dc] = [w.cells[1][0] - w.cells[0][0], w.cells[1][1] - w.cells[0][1]];
  return `${dr < 0 ? "up" : dr > 0 ? "down" : ""}${dr && dc ? "-" : ""}${dc < 0 ? "left" : dc > 0 ? "right" : ""}`;
}
let drag = null;
function cellAt(x, y) {
  const p = round?.current;
  if (!p) return null;
  const r = el.board.getBoundingClientRect();
  const c = Math.floor((x - r.left) / r.width * p.size), row = Math.floor((y - r.top) / r.height * p.size);
  return [clamp(row, 0, p.size - 1), clamp(c, 0, p.size - 1)];
}
function showSelection(line, prev) {
  for (const s of el.cells.querySelectorAll(".is-in-sel")) s.classList.remove("is-in-sel");
  for (const c of line) cellEl(c)?.classList.add("is-in-sel");
  if (line.length > prev) audio.note(PENTA[Math.min(PENTA.length - 1, line.length - 1)], { gain: 0.06, dur: 0.07 });
  else if (line.length < prev) audio.fx("tick", 0.8);
  paintPreview(line);
}
const clearSel = () => {
  for (const s of el.cells.querySelectorAll(".is-in-sel")) s.classList.remove("is-in-sel");
};
let previewText = "";
function paintPreview(line, note2 = "") {
  const p = round?.current;
  const letters = line && p ? line.map(([r, c]) => p.grid[r][c]) : [];
  const text = note2 || letters.join("");
  el.selPreview.classList.toggle("is-on", !!text);
  el.selPreview.classList.toggle("is-note", !!note2);
  if (text === previewText) return;
  if (note2 || !text.startsWith(previewText) || text.length !== previewText.length + 1) {
    el.selPreview.replaceChildren(...note2 ? [note2] : letters.map((ch) => Object.assign(document.createElement("b"), { textContent: ch })));
  } else {
    el.selPreview.append(Object.assign(document.createElement("b"), { textContent: letters.at(-1), className: "is-new" }));
  }
  previewText = text;
}
el.board.addEventListener("pointerdown", (e) => {
  if (!ready || drag || e.button > 0) return;
  const start = cellAt(e.clientX, e.clientY);
  if (!start) return;
  e.preventDefault();
  if (anchor?.tap && round?.current) {
    const second = { cell: anchor.cell, mark: anchor.mark };
    const line = snapLine(second.cell, start, round.current.size);
    second.mark.b = line.at(-1);
    paintMark(second.mark);
    showSelection(line, 1);
    audio.cutFlavor();
    el.board.setPointerCapture?.(e.pointerId);
    drag = { start, line: [start], mark: second.mark, id: e.pointerId, second };
    return;
  }
  audio.cutFlavor();
  el.board.setPointerCapture?.(e.pointerId);
  if (anchor) {
    dropMark(anchor.mark);
    anchor = null;
  }
  el.cursor.hidden = true;
  drag = { start, line: [start], mark: addMark(start, start, "is-sel"), id: e.pointerId };
  showSelection(drag.line, 0);
  cellEl(start)?.classList.add("is-pop");
  window.setTimeout(() => cellEl(start)?.classList.remove("is-pop"), 420);
});
el.board.addEventListener("pointermove", (e) => {
  if (!round?.current) return;
  if (!drag && anchor?.tap && e.pointerType === "mouse") {
    const to2 = cellAt(e.clientX, e.clientY);
    if (!to2 || to2[0] === anchor.mark.b[0] && to2[1] === anchor.mark.b[1]) return;
    const line2 = snapLine(anchor.cell, to2, round.current.size);
    anchor.mark.b = line2.at(-1);
    paintMark(anchor.mark);
    clearSel();
    for (const c of line2) cellEl(c)?.classList.add("is-in-sel");
    paintPreview(line2);
    return;
  }
  if (!drag || e.pointerId !== drag.id) return;
  const to = cellAt(e.clientX, e.clientY);
  if (!to) return;
  if (drag.second) {
    if (to[0] === drag.start[0] && to[1] === drag.start[1]) return;
    dropMark(drag.second.mark);
    anchor = null;
    const start = drag.start;
    drag = { start, line: [start], mark: addMark(start, start, "is-sel"), id: drag.id };
  }
  const line = snapLine(drag.start, to, round.current.size);
  if (line.length === drag.line.length && line.at(-1)[0] === drag.line.at(-1)[0] && line.at(-1)[1] === drag.line.at(-1)[1]) return;
  const prev = drag.line.length;
  drag.line = line;
  drag.mark.b = line.at(-1);
  paintMark(drag.mark);
  showSelection(line, prev);
});
const endDrag = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  clearSel();
  if (d.second) {
    anchor = null;
    const a = d.second;
    if (e.type !== "pointerup" || !round?.current || a.cell[0] === d.start[0] && a.cell[1] === d.start[1]) {
      dropMark(a.mark);
      paintPreview(null);
      return;
    }
    finishSelection(snapLine(a.cell, d.start, round.current.size), a.mark);
    return;
  }
  if (d.line.length === 1 && e.type === "pointerup" && round?.current) {
    anchor = { cell: d.start, mark: d.mark, tap: true };
    d.mark.node.classList.add("is-anchor");
    cellEl(d.start)?.classList.add("is-in-sel");
    paintPreview(null, t("sel.tapLast"));
    say(t("sel.startSay", { ch: round.current.grid[d.start[0]][d.start[1]] }));
    return;
  }
  finishSelection(d.line, d.mark);
};
el.board.addEventListener("pointerup", endDrag);
el.board.addEventListener("pointercancel", endDrag);
let cursor = [0, 0];
let anchor = null;
function placeCursor() {
  const n = round?.current?.size ?? 1;
  const cs = el.board.clientWidth / n;
  el.cursor.style.transform = `translate(${cursor[1] * cs}px, ${cursor[0] * cs}px)`;
  el.cursor.classList.toggle("is-anchor", !!anchor);
}
el.board.addEventListener("keydown", (e) => {
  const p = round?.current;
  if (!p || !ready) return;
  const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  const mv = moves[e.key];
  if (mv) {
    e.preventDefault();
    cursor = [clamp(cursor[0] + mv[0], 0, p.size - 1), clamp(cursor[1] + mv[1], 0, p.size - 1)];
    el.cursor.hidden = false;
    placeCursor();
    if (anchor) {
      const line = snapLine(anchor.cell, cursor, p.size);
      const prev = Math.hypot(anchor.mark.b[0] - anchor.cell[0], anchor.mark.b[1] - anchor.cell[1]);
      anchor.mark.b = line.at(-1);
      paintMark(anchor.mark);
      showSelection(line, prev + 1);
    } else audio.fx("tick", 1.2);
    say(t("kbd.cell", { ch: p.grid[cursor[0]][cursor[1]], r: cursor[0] + 1, c: cursor[1] + 1 }));
    return;
  }
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    el.cursor.hidden = false;
    if (!anchor) {
      anchor = { cell: cursor, mark: addMark(cursor, cursor, "is-sel") };
      showSelection([cursor], 0);
      say(t("kbd.start", { ch: p.grid[cursor[0]][cursor[1]] }));
    } else {
      const a = anchor;
      anchor = null;
      clearSel();
      finishSelection(snapLine(a.cell, cursor, p.size), a.mark);
    }
    placeCursor();
    return;
  }
  if (e.key === "Escape" && anchor) {
    e.preventDefault();
    dropMark(anchor.mark);
    anchor = null;
    clearSel();
    paintPreview(null);
    placeCursor();
  }
});
let keysShown = false;
el.board.addEventListener("focus", () => {
  if (!ready || drag) return;
  el.cursor.hidden = false;
  placeCursor();
  if (!keysShown && el.board.matches(":focus-visible")) {
    keysShown = true;
    paintPreview(null, t("kbd.hint"));
    window.setTimeout(() => {
      if (previewText.startsWith("←")) paintPreview(null);
    }, 4e3);
  }
});
el.board.addEventListener("blur", () => {
  el.cursor.hidden = true;
});
function finishSelection(line, mark) {
  paintPreview(null);
  if (!round?.current || !ready) {
    dropMark(mark);
    return;
  }
  const res = round.select(line);
  if (res.kind === "ignored") {
    dropMark(mark);
    return;
  }
  if (res.kind === "repeat") {
    dropMark(mark);
    audio.fx("bonk");
    const li = el.wordList.children[round.current.words.indexOf(res.word)];
    if (li) play(li, "is-say", 420);
    return;
  }
  if (res.kind === "almost") {
    almost(mark, res.word, line.length);
    return;
  }
  if (res.kind === "miss") {
    miss(mark);
    return;
  }
  void found(res, mark);
}
function almost(mark, w, done) {
  mark.node.classList.remove("is-sel");
  mark.node.classList.add("is-almost");
  window.setTimeout(() => dropMark(mark), 820);
  const forward = w.cells[0][0] === mark.a[0] && w.cells[0][1] === mark.a[1];
  const next = cellEl((forward ? w.cells : [...w.cells].reverse())[done]);
  next?.classList.remove("is-pop");
  void next?.offsetWidth;
  next?.classList.add("is-pop");
  window.setTimeout(() => next?.classList.remove("is-pop"), 420);
  paintPreview(null, t("almost.note"));
  window.setTimeout(() => {
    if (previewText === t("almost.note")) paintPreview(null);
  }, 1500);
  audio.fx("tick", 1.3);
  say(t("almost.say"));
}
function miss(mark) {
  mark.node.classList.remove("is-sel");
  mark.node.classList.add("is-miss");
  window.setTimeout(() => dropMark(mark), 520);
  audio.fx("wrong");
  vibrate(40);
  say(t("miss.say"));
  window.clearTimeout(comboTimer);
  const lost = score.miss(round.index);
  updateStreak(0);
  showScoreChange(lost, centre(mark.node));
  paintMisses();
  saveMatch();
  if ((round.gridMisses[round.index] ?? 0) >= MAX_MISSES) void endPuzzle("misses");
}
function showScoreChange(delta, from) {
  const target = score.total;
  if (!delta) return;
  flyPoints($("fx-layer"), from, el.scorePill, `${delta > 0 ? "+" : "−"}${Math.abs(delta)}`, () => {
    void roll(el.scoreLive, scoreShown, target, motion() ? 320 : 0, num);
    scoreShown = target;
    play(el.scorePill, delta > 0 ? "is-gain" : "is-loss", 420);
  }, delta < 0 ? "points--loss" : "");
}
function flyToList(w, pen, li, land) {
  const a = cellEl(w.cells[0]), b = cellEl(w.cells.at(-1));
  if (!li || !a || !b || !motion()) {
    land();
    return;
  }
  const cs = a.getBoundingClientRect().height;
  const from = { x: (centre(a).x + centre(b).x) / 2, y: Math.min(centre(a).y, centre(b).y) - cs };
  let to = centre(li);
  const chip = document.createElement("div");
  chip.className = "fly-word";
  chip.textContent = w.item.word;
  chip.style.setProperty("--mk", `var(--mk-${pen})`);
  chip.style.setProperty("--fs", `${Math.round(cs * 0.5)}px`);
  $("fx-layer").append(chip);
  const cw = chip.offsetWidth / 2, ch = chip.offsetHeight / 2;
  const word = li.querySelector(".wl-word") ?? li;
  to = centre(word);
  const s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--s")) || 1;
  const landScale = Math.min(1, parseFloat(getComputedStyle(word).fontSize) * s / (cs * 0.5));
  const at = (x, y, sc) => `translate(${x - cw}px, ${y - ch}px) scale(${sc})`;
  const lift = Math.min(90, Math.abs(to.x - from.x) * 0.25 + 30);
  audio.fx("zip", 1.2);
  const anim = chip.animate([
    { transform: at(from.x, from.y + 10, 0.6), opacity: 0 },
    { transform: at(from.x, from.y, 1), opacity: 1, offset: 0.2 },
    { transform: at((from.x + to.x) / 2, Math.min(from.y, to.y) - lift, 1), opacity: 1, offset: 0.6 },
    { transform: at(to.x, to.y, landScale), opacity: 1 }
  ], { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
  anim.finished.catch(() => void 0).then(() => {
    land();
    chip.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).finished.catch(() => void 0).then(() => chip.remove());
  });
}
async function finale() {
  const p = round?.current;
  if (!p) return;
  const m = motion();
  skip.skippable = true;
  skip.rush = false;
  const kept = new Set(p.words.flatMap((w) => w.cells.map(([r, c]) => r * p.size + c)));
  cellEls.forEach((s, i) => {
    if (kept.has(i)) return;
    s.style.setProperty("--fd", `${Math.round(Math.random() * 450)}ms`);
    s.style.setProperty("--fx", `${Math.round((Math.random() - 0.5) * 90)}px`);
    s.style.setProperty("--fr", `${Math.round((Math.random() - 0.5) * 140)}deg`);
    s.classList.add("is-fall");
  });
  audio.playFinale();
  audio.fx("whoosh");
  if (m) [...PENTA].reverse().forEach((f, i) => window.setTimeout(() => audio.note(f, { gain: 0.045, dur: 0.08 }), i * 60));
  await beat(m ? 1e3 : 400);
  marks.forEach((mk, i) => {
    mk.node.style.setProperty("--sd", `${i * 160}ms`);
    mk.node.classList.remove("is-shine");
    void mk.node.offsetWidth;
    mk.node.classList.add("is-shine");
  });
  for (const [k, w] of p.words.entries()) {
    for (const c of w.cells) {
      const s = cellEl(c);
      s?.classList.remove("is-wave");
      void s?.offsetWidth;
      s?.classList.add("is-wave");
    }
    const a = cellEl(w.cells[0]), b = cellEl(w.cells.at(-1));
    if (a && b) stage?.sparks((centre(a).x + centre(b).x) / 2, (centre(a).y + centre(b).y) / 2, 10, [MARKER_TINTS[penOf(p, w)], 16777215], 0.8);
    audio.note(PENTA[Math.min(PENTA.length - 1, 3 + k * 2)], { gain: 0.1, dur: 0.3, sparkle: true });
    await beat(m ? 160 : 0);
  }
  await beat(m ? 250 : 0);
  const stamp = document.createElement("div");
  stamp.className = "finale-stamp";
  stamp.append(Object.assign(document.createElement("span"), { textContent: "All found!" }));
  el.board.append(stamp);
  window.setTimeout(() => {
    audio.fx("stamp");
    vibrate(35);
    play(el.sheet, "is-bump", 360);
    shake(el.shaker, 0.9);
    stage?.confetti(1.2);
  }, m ? 260 : 0);
  await beat(m ? 1900 : 900);
  skip.skippable = false;
}
function updateStreak(n) {
  const was = el.streak.classList.contains("is-on");
  el.streakCount.textContent = `×${Math.min(n, MAX_MULT)}`;
  el.streak.classList.toggle("is-on", n >= 2);
  document.body.dataset.overdrive = String(n >= 5 ? 3 : n >= 4 ? 2 : n >= 3 ? 1 : 0);
  if (n >= 2) play(el.streak, "is-bump", 400);
  else if (was) play(el.streak, "is-break", 500);
}
function armCombo() {
  window.clearTimeout(comboTimer);
  if (!score.combo) return;
  el.streak.style.setProperty("--combo-ms", `${COMBO_MS}ms`);
  play(el.streak, "is-timing");
  comboTimer = window.setTimeout(() => {
    if (screen !== "play" || !ready) return;
    score.drop();
    updateStreak(0);
    audio.fx("powerdown");
  }, COMBO_MS);
}
function dropCombo() {
  window.clearTimeout(comboTimer);
  score.drop();
  updateStreak(0);
}
function resetScore() {
  window.clearTimeout(comboTimer);
  score = new Score();
  scoreShown = 0;
  el.scoreLive.textContent = "0";
  updateStreak(0);
}
function praiseText(at, text, pen) {
  if (!motion() || !text) return;
  const node = document.createElement("span");
  node.className = "praise";
  node.textContent = text;
  node.style.left = `${at.x}px`;
  node.style.top = `${at.y}px`;
  node.style.setProperty("--mk", `var(--mk-${pen})`);
  $("fx-layer").append(node);
  node.addEventListener("animationend", () => node.remove());
}
const streakPitch = (n) => Math.pow(2, [0, 2, 7, 9, 12, 14][Math.min(n, 5)] / 12);
let speech = Promise.resolve();
async function found(res, mark) {
  const p = round.current;
  const tok = gridToken;
  const pen = penOf(p, res.word);
  const tint = MARKER_TINTS[pen];
  const m = motion();
  const gain = score.find(res.word.letters.length, { diagonal: res.diagonal, backwards: res.backwards, hinted: false }, performance.now(), round.index, res.word.item.word);
  const bonus = res.gridDone ? score.speedBonus(stopClock(), round.index) : 0;
  saveMatch();
  const heat = gain?.combo ?? res.streak;
  hitStop(heat >= 3 ? 90 : 60);
  mark.node.classList.remove("is-sel", "is-anchor");
  mark.node.classList.add("is-fading");
  window.setTimeout(() => dropMark(mark), 340);
  addMark(res.word.cells[0], res.word.cells.at(-1), "is-found", pen);
  for (const c of res.word.cells) cellEl(c)?.classList.remove("is-hinted", "is-hinted2");
  audio.fx("correct", streakPitch(heat));
  vibrate(heat >= 3 ? [20, 40, 30] : 25);
  const step = m ? 300 / res.word.cells.length : 0;
  res.word.cells.forEach((c, i) => window.setTimeout(() => {
    if (tok !== gridToken) return;
    const s = cellEl(c);
    s?.classList.remove("is-wave", "is-pop");
    void s?.offsetWidth;
    s?.classList.add("is-wave");
    if (s) {
      const k = centre(s);
      stage?.sparks(k.x, k.y, 4, [tint, 16777215], 0.5);
    }
    audio.note(PENTA[Math.min(PENTA.length - 1, i + Math.min(heat, 3))], { gain: 0.11, dur: 0.12, sparkle: i === res.word.cells.length - 1 });
  }, step * i));
  const wordMid = () => {
    const a = centre(cellEl(res.word.cells[0])), b = centre(cellEl(res.word.cells.at(-1)));
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  if (gain && gain.combo >= 2) praiseText(wordMid(), t(`praise.${Math.min(gain.combo, 5)}`), pen);
  window.setTimeout(() => {
    if (tok !== gridToken) return;
    const end = cellEl(res.word.cells.at(-1));
    const mult = gain?.mult ?? 1;
    if (end) {
      const c = centre(end);
      stage?.sparks(c.x, c.y, 10 + 4 * mult, [tint, 16777215, GOLD], 0.8 + 0.1 * mult);
      stage?.ring(c.x, c.y, tint, 60 + 10 * mult, 420);
    }
    play(el.sheet, "is-bump", 360);
    if (gain && gain.combo >= 3) shake(el.shaker, 0.2 + 0.08 * Math.min(gain.combo - 3, 3));
    if (gain && end) {
      const target = score.total;
      flyPoints($("fx-layer"), centre(end), el.scorePill, `+${gain.pts}`, () => {
        void roll(el.scoreLive, scoreShown, target, m ? 320 : 0, num);
        scoreShown = target;
        play(el.scorePill, "is-gain", 420);
        audio.fx("coin", 1 + 0.05 * mult);
      }, gain.mult >= 3 ? "points--hot" : "");
    }
  }, m ? 280 : 0);
  const bd = document.querySelector(".backdrop");
  if (bd) {
    bd.style.setProperty("--mk", `var(--mk-${pen})`);
    bd.classList.remove("is-flash");
    void bd.offsetWidth;
    bd.classList.add("is-flash");
  }
  const li = el.wordList.children[p.words.indexOf(res.word)];
  li?.classList.remove("is-hinted");
  window.setTimeout(() => flyToList(res.word, pen, li, () => {
    li?.classList.add("is-found");
    li?.setAttribute("aria-label", t("word.found", { word: res.word.item.word }));
    if (li) {
      const k = centre(li);
      stage?.sparks(k.x, k.y, 10, [tint, 16777215], 0.7);
    }
    audio.fx("stamp");
  }), m ? 300 : 0);
  el.foundLive.textContent = `${round.foundCount}/${round.total}`;
  play(el.foundPill, "is-gain", 420);
  markSegment(round.foundCount - 1);
  if (gain) {
    updateStreak(gain.combo);
    if (res.gridDone) {
      window.clearTimeout(comboTimer);
      el.streak.classList.remove("is-timing");
    } else armCombo();
  }
  say([t("found.say", { word: res.word.item.word }), gain ? gain.mult >= 2 ? t("found.ptsCombo", { pts: gain.pts, mult: gain.mult }) : t("found.pts", { pts: gain.pts }) : "", res.left ? t("found.left", { n: res.left }) : ""].filter(Boolean).join(" "));
  speech = speech.then(() => wait(m ? 650 : 200));
  if (bonus) window.setTimeout(() => {
    if (el.clockPill.isConnected) showScoreChange(bonus, centre(el.clockPill));
  }, m ? 900 : 0);
  speech = speech.then(async () => {
    if (tok !== gridToken && !res.gridDone) return;
    if (res.gridDone) {
      marks.forEach((mk, i) => {
        mk.node.style.setProperty("--sd", `${i * 110}ms`);
        mk.node.classList.remove("is-shine");
        void mk.node.offsetWidth;
        mk.node.classList.add("is-shine");
      });
      if (round.index === round.puzzles.length - 1) return;
      audio.fx("fanfare");
      stage?.confetti(0.7);
      shake(el.shaker, 0.6);
      await wait(260);
    }
  });
  if (res.gridDone) {
    ready = false;
    await speech;
    if (round.index === round.puzzles.length - 1) {
      if (res.roundDone) await finale();
      else await wait(m ? 900 : 300);
      finishRound("done");
      return;
    }
    await wait(m ? 600 : 300);
    nextGrid();
  }
}
function startClock(seconds) {
  clockEndsAt = Date.now() + seconds * 1e3;
  paintClock();
}
function stopClock() {
  const left = clockLeft();
  clockPausedAt = null;
  document.body.classList.remove("is-paused");
  if (round && clockEndsAt !== null) used[round.index] = Math.round(PUZZLE_SECONDS - left);
  clockEndsAt = null;
  paintClock(left);
  return Math.floor(left);
}
let clockPausedAt = null;
const clockLeft = () => clockEndsAt === null ? 0 : Math.max(0, (clockEndsAt - (clockPausedAt ?? Date.now())) / 1e3);
function pauseClock() {
  if (clockEndsAt === null || clockPausedAt !== null) return;
  clockPausedAt = Date.now();
  document.body.classList.add("is-paused");
}
function resumeClock() {
  if (clockPausedAt === null) return;
  if (clockEndsAt !== null) clockEndsAt += Date.now() - clockPausedAt;
  clockPausedAt = null;
  document.body.classList.remove("is-paused");
  saveMatch();
}
let clockShown = -1;
function paintClock(left = clockLeft()) {
  const sec = Math.ceil(left);
  if (sec === clockShown) return;
  clockShown = sec;
  el.clockLive.textContent = fmtTime(sec);
  el.clockPill.classList.toggle("is-low", clockEndsAt !== null && sec <= 10);
  if (clockEndsAt !== null && (sec === 30 || sec === 10)) {
    say(t("clock.say", { n: sec }));
    audio.fx("tick", 1.5);
    play(el.clockPill, "is-bump", 400);
  } else if (clockEndsAt !== null && sec <= 5 && sec > 0) audio.fx("tick", 1.2);
}
function clockLoop() {
  if (clockEndsAt !== null) {
    paintClock();
    if (clockPausedAt === null && clockLeft() <= 0 && ready && screen === "play" && !gameOver) void endPuzzle("time");
  }
  requestAnimationFrame(clockLoop);
}
requestAnimationFrame(clockLoop);
window.setInterval(() => {
  if (document.hidden && clockEndsAt !== null && clockPausedAt === null && clockLeft() <= 0 && ready && !gameOver) void endPuzzle("time");
}, 1e3);
function paintMisses() {
  const n = round?.gridMisses[round.index] ?? 0;
  if (el.missDots.children.length !== MAX_MISSES) el.missDots.replaceChildren(...Array.from({ length: MAX_MISSES }, () => document.createElement("i")));
  [...el.missDots.children].forEach((d, i) => d.classList.toggle("is-on", i < n));
  el.missesPill.setAttribute("aria-label", t("hud.missesAria", { n, max: MAX_MISSES }));
  el.missesPill.classList.toggle("is-danger", n >= MAX_MISSES - 1);
  if (n) play(el.missesPill, "is-bump", 400);
}
async function endPuzzle(reason) {
  if (!round || gameOver || !ready && reason !== "forfeit") return;
  ready = false;
  stopClock();
  dropCombo();
  if (drag) {
    dropMark(drag.mark);
    drag = null;
  }
  if (anchor) {
    dropMark(anchor.mark);
    anchor = null;
  }
  clearSel();
  const p = round.current;
  const last = round.index === round.puzzles.length - 1;
  const left = round.giveUp();
  let lost = 0;
  for (const w of left) {
    lost += score.missedWord(w.letters.length, round.index, w.item.word);
    addMark(w.cells[0], w.cells.at(-1), "is-missed");
    el.wordList.children[p.words.indexOf(w)]?.classList.add("is-missed");
  }
  if (reason === "forfeit") for (let i = round.index + 1; i < round.puzzles.length; i++) for (const w of round.giveUp(i)) lost += score.missedWord(w.letters.length, i, w.item.word);
  paintPreview(null, reason === "time" ? t("puzzle.timeUp") : reason === "misses" ? t("puzzle.tooMany") : t("res.forfeit"));
  audio.fx("powerdown");
  vibrate([30, 60, 30]);
  if (lost) showScoreChange(lost, centre(el.board));
  saveMatch();
  await wait(motion() ? 1800 : 900);
  paintPreview(null);
  if (reason === "forfeit" || last) finishRound(reason);
  else nextGrid();
}
el.btnConfirmForfeit.addEventListener("click", () => {
  closeDialog(el.dialogConfirm);
  audio.stopNarration(300);
  void endPuzzle("forfeit");
});
function buildSegments(n, groups = [n]) {
  el.segments.replaceChildren();
  let k = 0;
  groups.forEach((size, g) => {
    for (let i = 0; i < size; i++, k++) {
      const s = document.createElement("span");
      s.className = `seg is-in${g > 0 && i === 0 ? " seg-gap" : ""}`;
      s.style.setProperty("--i", String(k));
      el.segments.append(s);
    }
  });
  el.segments.setAttribute("aria-valuemax", String(n));
}
function markSegment(i) {
  const s = el.segments.children[i];
  if (s) {
    s.classList.remove("is-current", "is-in");
    s.classList.add("is-good");
    play(s, "is-pop", 520);
  }
  el.segments.setAttribute("aria-valuenow", String(i + 1));
}
function paintProgress() {
  if (!round) return;
  el.progressLabel.textContent = t("progress.puzzle", { theme: theme?.name ?? "", i: round.index + 1, n: round.puzzles.length });
}
async function boot() {
  applyLang();
  void document.fonts?.ready.then(layout);
  layout();
  applyReducedMotion();
  audio.onCaption = (c) => say(c);
  const game = createStage("stage");
  game.events.once("ready", () => {
    stage = game.scene.getScene("stage");
    applyReducedMotion();
    layout();
  });
  try {
    [book, server] = await Promise.all([loadBook(), gameStateReady]);
  } catch (error) {
    el.cover.hidden = true;
    el.emptyBody.textContent = t(error instanceof NoThemesError ? "empty.none" : "empty.load");
    enterScreen("empty");
    if (!(error instanceof NoThemesError)) console.warn(error);
    return;
  }
  if (QA) {
    const w = window;
    w.__wordAnswer = () => round?.current?.words.map((x) => ({ word: x.letters, cells: x.cells, found: x.found })) ?? null;
  }
  if (!match.demo) {
    if (server.ok) tell("AUTH_SUCCESS");
    else if (server.status) tell("AUTH_FAILED", { status: server.status, during: "game-state" });
  }
  const saved = validState(server);
  tell("GAME_LOADED", { resumed: !!saved });
  void resendPendingScore();
  debugLog(`${book.themes.length} themes · match ${match.matchId}${match.demo ? " (demo)" : ""}`);
  showStart();
}
function showStart() {
  for (const node of Object.values(SCREENS)) node.classList.remove("is-active", "is-entering", "is-leaving");
  screen = null;
  document.body.dataset.screen = "boot";
  el.cover.hidden = false;
  el.cover.classList.remove("is-gone");
  const saved = validState(server);
  const played = !saved && isPlayed();
  el.btnStart.disabled = played;
  el.btnStart.hidden = played;
  el.startNote.textContent = t(played ? "start.played" : "start.ready");
  if (!played) el.btnStart.focus({ preventScroll: true });
}
el.btnStart.addEventListener("click", () => {
  if (el.btnStart.disabled || !book) return;
  el.btnStart.disabled = true;
  audio.unlock();
  void audio.startMusic();
  audio.fx("pop");
  el.cover.classList.add("is-gone");
  window.setTimeout(() => {
    el.cover.hidden = true;
  }, reduced() ? 0 : 450);
  const saved = validState(server);
  if (saved) resumeRound(saved);
  else startRound();
});
async function loadBook(lang = MATCH_LANG) {
  const res = await fetch(`data/themes/${lang}.json`, { cache: "no-cache" });
  if (!res.ok) throw new Error(`data/themes/${lang}.json: ${res.status}`);
  return parseThemes(await res.json(), localeOf(lang));
}
const QA = ["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("qa");
const TEST_CLOCK = ["localhost", "127.0.0.1"].includes(location.hostname) ? Number(new URLSearchParams(location.search).get("clock")) || 0 : 0;
const puzzleSeconds = () => TEST_CLOCK || PUZZLE_SECONDS;
async function revealTheme(t$1) {
  const showTheme = (x) => {
    el.themeName.textContent = x.name;
    el.themeName.style.setProperty("--len", String(x.name.length));
    $("theme-icon").replaceChildren(createCategoryIcon(x));
  };
  const m = motion();
  el.themeReveal.hidden = false;
  el.themeReveal.classList.remove("is-landed", "is-out");
  play(el.themeReveal, "is-in", 450);
  const others = book.themes.filter((x) => x !== t$1);
  if (m && others.length) {
    let i = Math.floor(Math.random() * others.length);
    for (let d = 55, k = 0; d < 260; d *= 1.18, k++, i++) {
      showTheme(others[i % others.length]);
      play(el.themeName, "is-flick", d);
      audio.note(PENTA[Math.min(PENTA.length - 1, k)], { gain: 0.04, dur: 0.05 });
      await wait(d);
    }
  }
  showTheme(t$1);
  el.themeReveal.classList.add("is-landed");
  audio.fx("reveal");
  STAR_NOTES.forEach((f, i) => window.setTimeout(() => audio.note(f, { gain: 0.09, dur: 0.4, sparkle: i === 2 }), i * 70));
  const c = centre(el.themeName);
  stage?.sparks(c.x, c.y, 18, [...MARKER_TINTS, 16777215], 1);
  stage?.ring(c.x, c.y, MARKER_TINTS[0], 120, 520);
  say(t("theme.say", { name: t$1.name }));
  await wait(m ? 1e3 : 700);
  el.themeReveal.classList.add("is-out");
  await wait(m ? 280 : 0);
  el.themeReveal.hidden = true;
}
const isPlayed = () => server?.ok ? server.finished : matchPlayed();
function validState(s) {
  const st = s?.ok && !s.finished ? s.state : null;
  return st && st.v === 1 && st.matchId === match.matchId && Array.isArray(st.found) && !st.over ? st : null;
}
function saveMatch(over) {
  if (!round || match.demo) return;
  const found2 = [], missed = [];
  round.puzzles.forEach((p, g) => p.words.forEach((w, i) => {
    if (w.found) found2.push([g, i, w.cells.map((c) => [c[0], c[1]])]);
    else if (w.missed) missed.push([g, i]);
  }));
  saveGameState({
    v: 1,
    matchId: match.matchId,
    index: round.index,
    found: found2,
    missed,
    gridMisses: [...round.gridMisses],
    misses: round.misses,
    score: { total: score.total, bestCombo: score.bestCombo, events: score.events },
    used: [...used],
    timeLeft: clockEndsAt === null ? null : Math.round(clockLeft() * 10) / 10,
    savedAt: Date.now(),
    ...over ? { over } : {}
  });
}
function buildRound() {
  const setup = matchSetup(book, "nova-study");
  theme = setup.theme;
  debugLog(`theme: ${theme.name} · tier ${setup.tier} · ${setup.words.length} words`);
  return new Round(setup.words, setup.rand, 0, void 0, false, setup.dirs, MATCH_SIZE);
}
function resetMatch() {
  gameOver = false;
  used = round.puzzles.map(() => 0);
  resetScore();
  clockEndsAt = null;
  clockShown = -1;
  paintClock(puzzleSeconds());
  paintMisses();
}
function startRound() {
  if (!book) return;
  round = buildRound();
  resetMatch();
  useMatch();
  tell("GAME_STARTED", { theme: theme.id, resumed: false });
  void go("play", () => {
    el.foundLive.textContent = `0/${round.total}`;
    buildSegments(round.total, round.puzzles.map((pz) => pz.words.length));
    renderPuzzle(round.current);
    el.play.classList.add("is-veiled");
    el.progressLabel.textContent = t("progress.first", { n: round.puzzles.length });
  }).then(() => revealTheme(theme)).then(() => {
    el.play.classList.remove("is-veiled");
    paintProgress();
    play(el.progressLabel, "is-bump", 400);
    renderPuzzle(round.current);
    beginGrid();
  });
}
function resumeRound(st) {
  if (!book) return;
  round = buildRound();
  resetMatch();
  useMatch();
  for (const [g, i, cells] of st.found) {
    const w = round.puzzles[g]?.words[i];
    if (w) {
      w.found = true;
      w.cells = cells.map((c) => [c[0], c[1]]);
    }
  }
  for (const [g, i] of st.missed) {
    const w = round.puzzles[g]?.words[i];
    if (w) w.missed = true;
  }
  round.index = Math.min(Math.max(0, st.index), round.puzzles.length - 1);
  round.gridMisses = round.puzzles.map((_, g) => st.gridMisses?.[g] ?? 0);
  round.misses = st.misses ?? 0;
  score.total = st.score?.total ?? 0;
  score.bestCombo = st.score?.bestCombo ?? 0;
  score.events = st.score?.events ?? [];
  scoreShown = score.total;
  el.scoreLive.textContent = num(score.total);
  used = round.puzzles.map((_, g) => st.used?.[g] ?? 0);
  const away = Math.max(0, (Date.now() - (st.savedAt || Date.now())) / 1e3);
  const left = st.timeLeft === null ? puzzleSeconds() : st.timeLeft - away;
  tell("GAME_STARTED", { theme: theme.id, resumed: true });
  paintMisses();
  void go("play", () => {
    el.foundLive.textContent = `${round.foundCount}/${round.total}`;
    buildSegments(round.total, round.puzzles.map((pz) => pz.words.length));
    for (let k = 0; k < round.foundCount; k++) markSegment(k);
    renderPuzzle(round.current);
    paintProgress();
  }).then(() => {
    beginGrid(Math.max(0, left));
    if (left <= 0) void endPuzzle("time");
  });
}
function beginGrid(seconds = puzzleSeconds()) {
  if (screen !== "play" || gameOver) return;
  ready = true;
  score.hold(performance.now());
  armCombo();
  paintMisses();
  startClock(seconds);
  saveMatch();
  el.board.focus({ preventScroll: true });
  el.cursor.hidden = true;
}
function nextGrid() {
  if (!round) return;
  round.advance();
  void curtain(() => {
    paintProgress();
    paintMisses();
    paintClock(puzzleSeconds());
    renderPuzzle(round.current);
  }).then(() => beginGrid());
}
const showEnv = { el, audio, stage: () => stage, motion, portrait, centre };
function finishRound(reason) {
  if (!round || !book || gameOver) return;
  gameOver = true;
  ready = false;
  stopClock();
  window.clearTimeout(comboTimer);
  audio.stopMusic();
  const summary = round.summary();
  const seconds = used.reduce((a, b) => a + b, 0);
  const total = score.total;
  const breakdown = score.events.map(({ name, value, total: t2, timestamp, puzzle, word }) => ({ name, value, total: t2, timestamp, puzzle: puzzle + 1, ...word ? { word } : {} }));
  const allFound = summary.missed.length === 0;
  saveMatch(reason);
  tell("GAME_ENDED", { score: total, breakdown, reason, found: summary.found.length, words: summary.n });
  const busy = (on) => {
    el.btnFinish.disabled = on;
    el.btnFinish.classList.toggle("is-loading", on);
    el.btnFinish.setAttribute("aria-busy", String(on));
  };
  const send = async () => {
    busy(true);
    el.btnRetry.hidden = true;
    el.saveText.textContent = t("save.sending");
    const r = await finishGame(total, breakdown);
    busy(false);
    if (!r.ok && !match.demo) tell("AUTH_FAILED", { status: r.status ?? null, during: "game-finish" });
    if (r.ok && !match.demo && server?.ok) server = { ...server, finished: true };
    el.saveText.textContent = match.demo ? "" : t(r.ok ? "save.saved" : r.offline ? "save.offline" : "save.failed");
    el.btnRetry.hidden = r.ok;
  };
  el.btnRetry.onclick = () => void send();
  const prepare = () => {
    document.body.dataset.mode = "results";
    const titleText = t(allFound ? summary.perfect ? "res.perfect" : "res.all" : reason === "forfeit" ? "res.forfeit" : reason === "time" ? "res.timeUp" : "res.over");
    el.resultsTitle.setAttribute("aria-label", titleText);
    el.resultsTitle.replaceChildren();
    [...titleText].forEach((ch, i) => {
      if (ch === " ") {
        el.resultsTitle.append(" ");
        return;
      }
      const s = document.createElement("span");
      s.className = "cl";
      s.textContent = ch;
      s.style.setProperty("--i", String(i));
      s.setAttribute("aria-hidden", "true");
      el.resultsTitle.append(s);
    });
    el.scoreDetail.replaceChildren(...theme ? [createCategoryIcon(theme)] : [], document.createTextNode(t("res.matchDetail", { theme: theme?.name ?? "", found: summary.found.length, n: summary.n })));
    el.statScore.textContent = "0";
    el.statBest.textContent = "";
    for (const v of [el.statTime, el.statStreak, el.statMisses]) v.textContent = v === el.statTime ? "0:00" : "0";
    fillFound(el.colFound, summary.found.map((i) => i.word));
    fillFound(el.colMissed, summary.missed.map((i) => i.word), true);
    fillPoints(el.colPoints, score.events, total);
    el.colMissedBox.hidden = allFound;
    el.screenResults.querySelector(".results-lists")?.classList.toggle("is-two", !allFound);
    el.btnFinish.classList.remove("is-arrive");
    el.saveText.textContent = t("save.sending");
    el.btnRetry.hidden = true;
    busy(true);
  };
  say(t("res.sayMatch", { found: summary.found.length, n: summary.n, theme: theme?.name ?? "", pts: total }), true);
  void go("results", prepare).then(() => {
    void send();
    return celebrate(showEnv, seconds, summary, total, score.bestCombo, allFound);
  });
}
el.btnFinish.addEventListener("click", () => {
  if (el.btnFinish.disabled) return;
  tell("QUIT_VIEW");
});
document.addEventListener("keydown", (e) => {
  if (anyDialogOpen() || e.ctrlKey || e.metaKey || e.altKey || screen !== "play") return;
  if (e.key.startsWith("Arrow") && document.activeElement !== el.board) {
    e.preventDefault();
    el.board.focus({ preventScroll: true });
    el.cursor.hidden = false;
    placeCursor();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    audio.stopNarration();
    window.clearTimeout(comboTimer);
  } else if (ready && screen === "play") {
    score.hold(performance.now());
    armCombo();
  }
});
Object.assign(window, {
  render_game_to_text: () => JSON.stringify({
    screen,
    ready,
    transitioning,
    gameOver,
    match: match.demo ? "demo" : match.matchId,
    progress: el.progressLabel.textContent,
    clock: el.clockLive.textContent,
    found: round?.foundCount ?? 0,
    total: round?.total ?? 0,
    list: [...el.wordList.children].map((li) => ({ word: li.textContent, found: li.classList.contains("is-found"), missed: li.classList.contains("is-missed") })),
    misses: round?.gridMisses[round.index] ?? 0,
    score: score.total,
    theme: theme?.name ?? null
  }),
  __api: { log: apiLog }
});
void boot();
export {
  paintMarks as a,
  placeCursor as b,
  clamp as c,
  el as e,
  motion as m,
  portrait as p,
  round as r,
  stage as s
};
/* End of assets/game-B4ER041r.js */
