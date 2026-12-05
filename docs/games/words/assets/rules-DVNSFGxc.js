import { C as CONFIG } from "./i18n-B-axIuf9.js";
const STORE_PREFIX = CONFIG.storagePrefix;
const KEY = `${STORE_PREFIX}.prefs.v1`;
const VOLUME_KEYS = ["musicVol", "fxVol", "narrVol"];
const DEFAULTS = {
  sound: true,
  musicVol: 0.3,
  fxVol: 0.8,
  narrVol: 0.8,
  reducedMotion: null,
  vibration: true,
  lang: null
};
function clampVolume(v, fallback = 1) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback;
}
function loadPrefs() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    saved = {};
  }
  const prefs = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS)) {
    if (k in saved) prefs[k] = saved[k];
  }
  for (const k of VOLUME_KEYS) prefs[k] = clampVolume(prefs[k], DEFAULTS[k]);
  return prefs;
}
function savePrefs(prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
  }
}
function systemReducedMotion() {
  return !!(globalThis.matchMedia && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
function effectiveReducedMotion(prefs) {
  return prefs.reducedMotion === null ? systemReducedMotion() : !!prefs.reducedMotion;
}
const PLAYABLE = /[\p{L}\p{N}]/u;
function playable(answer) {
  return [...answer.normalize("NFC")].filter((ch) => PLAYABLE.test(ch));
}
const SPECIAL = { "ß": "SS", "ẞ": "SS", "Ł": "L", "ł": "l", "Ø": "O", "ø": "o", "Æ": "AE", "æ": "ae", "Œ": "OE", "œ": "oe", "Đ": "D", "đ": "d", "ı": "i" };
function gridLetters(answer) {
  return playable(answer).map((ch) => SPECIAL[ch] ?? ch).join("").normalize("NFD").replace(/\p{M}/gu, "").toLocaleUpperCase("en");
}
const collator = new Intl.Collator("en", { sensitivity: "base" });
const sameLetter = (a, b) => collator.compare(a, b) === 0;
function shuffled(list, rand = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const PER_GRID = 5;
const HINTS_PER_ROUND = 3;
const STREAK_MILESTONES = [3, 5];
const MIN_SIZE = 8;
const MAX_SIZE = 14;
const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1]];
const lettersOf = gridLetters;
function chunks(items, per = PER_GRID) {
  const count = Math.ceil(items.length / per);
  const out = [];
  let start = 0;
  for (let g = 0; g < count; g++) {
    const take = Math.ceil((items.length - start) / (count - g));
    out.push(items.slice(start, start + take));
    start += take;
  }
  return out;
}
function sizeFor(words, tight = false) {
  const longest = Math.max(0, ...words.map((w) => lettersOf(w).length));
  if (tight) return Math.max(longest, 7);
  return Math.max(longest, Math.min(MAX_SIZE, Math.max(MIN_SIZE, longest + 1)));
}
const inside = (size, r, c) => r >= 0 && c >= 0 && r < size && c < size;
function buildPuzzle(items, rand = Math.random, tight = false, dirs = DIRS, fixedSize) {
  let size = fixedSize ? Math.max(fixedSize, sizeFor(items.map((i) => i.word), true)) : sizeFor(items.map((i) => i.word), tight);
  for (; ; ) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const p = tryPlace(items, size, rand, dirs);
      if (p) return p;
    }
    size += 1;
  }
}
function tryPlace(items, size, rand, dirs) {
  const grid = Array.from({ length: size }, () => Array(size).fill(""));
  const words = [];
  const order = [...items].sort((a, b) => lettersOf(b.word).length - lettersOf(a.word).length);
  const deal = shuffled(dirs, rand);
  for (const [k, item] of order.entries()) {
    const letters = lettersOf(item.word);
    let placed = null;
    for (let t = 0; t < 200 && !placed; t++) {
      const dir = t < 120 ? deal[k % deal.length] : dirs[Math.floor(rand() * dirs.length)];
      const r0 = Math.floor(rand() * size), c0 = Math.floor(rand() * size);
      const cells = [...letters].map((_, i) => [r0 + dir[0] * i, c0 + dir[1] * i]);
      if (!cells.every(([r, c]) => inside(size, r, c))) continue;
      if (!cells.every(([r, c], i) => grid[r][c] === "" || grid[r][c] === letters[i])) continue;
      if (words.some((w) => overlapCount(w.cells, cells) > 1)) continue;
      placed = { item, letters, cells, dir, found: false, hint: 0 };
    }
    if (!placed) return null;
    placed.cells.forEach(([r, c], i) => {
      grid[r][c] = letters[i];
    });
    words.push(placed);
  }
  const fixed = new Set(words.flatMap((w) => w.cells.map(([r, c]) => r * size + c)));
  for (const row of grid) for (let c = 0; c < size; c++) if (!row[c]) row[c] = ABC[Math.floor(rand() * 26)];
  cleanFiller(grid, fixed, rand);
  words.sort((a, b) => items.indexOf(a.item) - items.indexOf(b.item));
  return { size, grid, words };
}
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BLOCKED = [
  "ASS",
  "ARSE",
  "BUTT",
  "BITCH",
  "BOOB",
  "COCK",
  "CRAP",
  "CUM",
  "CUNT",
  "DAMN",
  "DICK",
  "DIE",
  "FAG",
  "FART",
  "FUCK",
  "HELL",
  "HOE",
  "JIZZ",
  "KILL",
  "KKK",
  "NAZI",
  "NIG",
  "PEE",
  "PENIS",
  "PISS",
  "POO",
  "PORN",
  "PUSSY",
  "RAPE",
  "SEX",
  "SHIT",
  "SLUT",
  "SUCK",
  "TIT",
  "TWAT",
  "WANK",
  "WHORE"
];
let extraBlocked = [];
function setBlockedExtra(words) {
  extraBlocked = words.filter((w) => /^[A-Z]{3,}$/.test(w));
}
function lines(size) {
  const out = [];
  const walk = (r, c, dr, dc) => {
    const line = [];
    for (; inside(size, r, c); r += dr, c += dc) line.push([r, c]);
    if (line.length >= 3) out.push(line);
  };
  for (let i = 0; i < size; i++) {
    walk(i, 0, 0, 1);
    walk(0, i, 1, 0);
  }
  for (let i = 0; i < size; i++) {
    walk(0, i, 1, 1);
    walk(0, i, 1, -1);
    if (i) {
      walk(i, 0, 1, 1);
      walk(i, size - 1, 1, -1);
    }
  }
  return out;
}
function blockedAt(grid) {
  for (const line of lines(grid.length)) {
    const text = line.map(([r, c]) => grid[r][c]).join("");
    for (const w of [...BLOCKED, ...extraBlocked]) {
      for (const probe of [w, [...w].reverse().join("")]) {
        const at = text.indexOf(probe);
        if (at >= 0) return line.slice(at, at + w.length);
      }
    }
  }
  return null;
}
function cleanFiller(grid, fixed, rand = Math.random) {
  const size = grid.length;
  const skip = /* @__PURE__ */ new Set();
  for (let pass = 0; pass < 500; pass++) {
    const hit = blockedAt(grid.map((row, r2) => row.map((ch, c2) => skip.has(`${r2},${c2}`) ? "." : ch)));
    if (!hit) return;
    const free = hit.filter(([r2, c2]) => !fixed.has(r2 * size + c2));
    if (!free.length) {
      for (const [r2, c2] of hit) skip.add(`${r2},${c2}`);
      continue;
    }
    const [r, c] = free[Math.floor(rand() * free.length)];
    grid[r][c] = ABC[Math.floor(rand() * 26)];
  }
}
const overlapCount = (a, b) => a.filter(([r, c]) => b.some(([r2, c2]) => r === r2 && c === c2)).length;
function snapLine(start, to, size) {
  const dr = to[0] - start[0], dc = to[1] - start[1];
  if (!dr && !dc) return [start];
  const ar = Math.abs(dr), ac = Math.abs(dc);
  const step = ar > 2.414 * ac ? [Math.sign(dr), 0] : ac > 2.414 * ar ? [0, Math.sign(dc)] : [Math.sign(dr), Math.sign(dc)];
  let len = step[0] && step[1] ? Math.round((ar + ac) / 2) : Math.max(ar, ac);
  while (len > 0 && !inside(size, start[0] + step[0] * len, start[1] + step[1] * len)) len -= 1;
  return Array.from({ length: len + 1 }, (_, i) => [start[0] + step[0] * i, start[1] + step[1] * i]);
}
const chebyshev = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const stepOf = (cells) => [Math.sign(cells.at(-1)[0] - cells[0][0]), Math.sign(cells.at(-1)[1] - cells[0][1])];
function nearly(w, sel) {
  const [a, b] = [stepOf(sel), w.dir];
  const sameLine = a[0] === b[0] && a[1] === b[1] || a[0] === -b[0] && a[1] === -b[1];
  if (!sameLine || Math.abs(sel.length - w.cells.length) > 1) return false;
  const [s0, s1, w0, w1] = [sel[0], sel.at(-1), w.cells[0], w.cells.at(-1)];
  return chebyshev(s0, w0) <= 1 && chebyshev(s1, w1) <= 1 || chebyshev(s0, w1) <= 1 && chebyshev(s1, w0) <= 1;
}
function startsWith(w, sel) {
  if (sel.length < 2 || sel.length >= w.cells.length) return false;
  const same = (cs) => cs.every(([r, c], i) => r === sel[i][0] && c === sel[i][1]);
  return same(w.cells.slice(0, sel.length)) || same([...w.cells].reverse().slice(0, sel.length));
}
class Round {
  puzzles;
  index = 0;
  streak = 0;
  bestStreak = 0;
  misses = 0;
  /** Wrong slides on each grid (a match forfeits a grid at MAX_MISSES). */
  gridMisses;
  hintsLeft;
  hintsUsed = 0;
  activeMs = 0;
  /** The word the child picked in the list: the next hint helps with it. */
  focus = null;
  /** Since the last word found: a miss or a hint breaks the streak. */
  clean = true;
  /** `fixed`: ready-made grids (the tutorial's) instead of building them from `items`; `tight`: see sizeFor; `dirs`: the directions words may hide in. */
  constructor(items, rand = Math.random, hints = HINTS_PER_ROUND, fixed, tight = false, dirs = DIRS, size) {
    this.hintsLeft = hints;
    this.puzzles = fixed ?? chunks(shuffled(items, rand)).map((group) => buildPuzzle(group, rand, tight, dirs, size));
    this.gridMisses = this.puzzles.map(() => 0);
  }
  get current() {
    return this.puzzles[this.index] ?? null;
  }
  get total() {
    return this.puzzles.reduce((t, p) => t + p.words.length, 0);
  }
  get foundCount() {
    return this.puzzles.reduce((t, p) => t + p.words.filter((w) => w.found).length, 0);
  }
  get finished() {
    return this.foundCount === this.total;
  }
  /** Every word is either found or given up (a match's last puzzle ended). */
  get over() {
    return this.puzzles.every((p) => p.words.every((w) => w.found || w.missed));
  }
  get missedCount() {
    return this.puzzles.reduce((t, p) => t + p.words.filter((w) => w.missed).length, 0);
  }
  /** Ends the current grid: its unfound words are marked missed and returned. */
  giveUp(index = this.index) {
    const left = (this.puzzles[index]?.words ?? []).filter((w) => !w.found && !w.missed);
    for (const w of left) w.missed = true;
    return left;
  }
  /** A drag from `a` to `b` (already snapped to a line). Either end of a word works. */
  select(cells) {
    const p = this.current;
    if (!p || cells.length < 2) return { kind: "ignored" };
    const text = cells.map(([r, c]) => p.grid[r][c]).join("");
    const back = [...text].reverse().join("");
    const word = p.words.find((w) => sameLetter(w.letters, text) || sameLetter(w.letters, back));
    if (word?.found) return { kind: "repeat", word };
    if (word) return this.take(p, word, sameLetter(word.letters, text) ? [...cells] : [...cells].reverse());
    const near = p.words.filter((w) => !w.found && nearly(w, cells));
    if (near.length === 1) return this.take(p, near[0], [...near[0].cells]);
    const part = p.words.find((w) => !w.found && startsWith(w, cells));
    if (part) return { kind: "almost", word: part };
    this.misses += 1;
    this.gridMisses[this.index] = (this.gridMisses[this.index] ?? 0) + 1;
    this.clean = false;
    this.streak = 0;
    return { kind: "miss" };
  }
  take(p, word, cells) {
    word.found = true;
    word.cells = cells;
    const clean = this.clean && word.hint === 0;
    this.clean = true;
    this.streak = clean ? this.streak + 1 : 0;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const milestone = clean && STREAK_MILESTONES.includes(this.streak) ? this.streak : null;
    const [d0, d1] = [word.cells[1][0] - word.cells[0][0], word.cells[1][1] - word.cells[0][1]];
    return {
      kind: "found",
      word,
      backwards: d1 < 0 || d1 === 0 && d0 < 0,
      diagonal: d0 !== 0 && d1 !== 0,
      gridDone: p.words.every((w) => w.found),
      roundDone: this.finished,
      streak: this.streak,
      milestone,
      left: this.total - this.foundCount
    };
  }
  /**
   * Help that keeps going on the same word: its first letter, then its second (which shows the direction),
   * then the whole word traced. A new word is only picked once the one being helped is found or fully shown.
   */
  hint() {
    const p = this.current;
    if (!p || this.hintsLeft <= 0) return null;
    const chosen = this.focus && !this.focus.found && p.words.includes(this.focus) ? this.focus : null;
    const word = chosen ?? p.words.find((w) => !w.found && w.hint > 0 && w.hint < 3) ?? p.words.find((w) => !w.found && w.hint === 0) ?? p.words.find((w) => !w.found);
    if (!word) return null;
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    word.hint = Math.min(3, word.hint + 1);
    this.clean = false;
    return word;
  }
  /** The next grid, once every word of this one is found (or given up). */
  advance() {
    if (this.index < this.puzzles.length - 1) this.index += 1;
    return !this.over;
  }
  summary() {
    const items = this.puzzles.flatMap((p) => p.words.map((w) => w.item));
    const words = this.puzzles.flatMap((p) => p.words);
    return {
      n: items.length,
      items,
      found: words.filter((w) => w.found).map((w) => w.item),
      missed: words.filter((w) => !w.found).map((w) => w.item),
      misses: this.misses,
      hintsUsed: this.hintsUsed,
      bestStreak: this.bestStreak,
      activeMs: this.activeMs,
      perfect: this.misses === 0 && this.hintsUsed === 0
    };
  }
}
const MIN_LETTERS = 3;
const MAX_LETTERS = 10;
const MAX_NAME = 24;
class NoThemesError extends Error {
}
const slug = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function parseThemes(raw, locale = "en") {
  const data = raw ?? {};
  const per = Math.round(Number(data.wordsPerRound));
  const wordsPerRound = Number.isFinite(per) ? Math.min(30, Math.max(3, per)) : 10;
  const themes = [];
  for (const t of Array.isArray(data.themes) ? data.themes : []) {
    const full = typeof t?.name === "string" ? t.name.trim().replace(/\s+/g, " ") : "";
    const name = full.length <= MAX_NAME ? full : full.slice(0, MAX_NAME + 1).replace(/\s+\S*$/, "") || full.slice(0, MAX_NAME);
    if (!name || !Array.isArray(t.words)) continue;
    const id = typeof t.id === "string" && slug(t.id) ? slug(t.id) : slug(name);
    const seen = /* @__PURE__ */ new Set();
    const words = [];
    for (const w of t.words) {
      const shown = typeof w === "string" ? w.replace(/[^\p{L}\p{N} '’-]/gu, "").trim().replace(/\s+/g, " ").toLocaleUpperCase(locale) : "";
      const letters = lettersOf(shown);
      if (!/^[A-Z]+$/.test(letters) || letters.length < MIN_LETTERS || letters.length > MAX_LETTERS || seen.has(letters)) continue;
      seen.add(letters);
      words.push(shown);
    }
    if (words.length >= 3) themes.push({ id, name, ...typeof t.emoji === "string" && t.emoji ? { emoji: t.emoji } : {}, words });
  }
  if (!themes.length) throw new NoThemesError("No themes to play.");
  return { wordsPerRound, themes };
}
function pickTheme(book, previous = null, asked = null, rand = Math.random) {
  const want = asked?.toLowerCase();
  const named = want && book.themes.find((t) => t.id === want || t.name.toLowerCase() === want);
  if (named) return named;
  const pool = book.themes.length > 1 ? book.themes.filter((t) => t.id !== previous) : book.themes;
  return pool[Math.floor(rand() * pool.length)];
}
function roundWords(theme, n, rand = Math.random) {
  return shuffled(theme.words, rand).slice(0, n).map((word) => ({ id: `${theme.id}:${lettersOf(word)}`.toLowerCase(), word }));
}
const COMBO_MS = CONFIG.comboSeconds * 1e3;
const MAX_MULT = 5;
const SCORING = {
  /** A wrong slide. */
  miss: -10,
  /** Each letter of a word still unfound when its puzzle ends (time up, too many misses, forfeit). */
  missedPerLetter: -5,
  /** Each second left on the puzzle's clock when all its words are found. */
  speedPerSecond: 2
};
class Score {
  total = 0;
  combo = 0;
  bestCombo = 0;
  /** Every change to the total, oldest first (the breakdown for the backend). */
  events = [];
  last = -Infinity;
  /** Adds `value` (never below 0 in all) and logs it; returns what was really added. */
  add(name, value, puzzle, word) {
    const before = this.total;
    this.total = Math.max(0, before + Math.round(value));
    const real = this.total - before;
    this.events.push({ name, value: real, total: this.total, timestamp: Date.now(), puzzle, ...word ? { word } : {} });
    return real;
  }
  find(letters, how, now, puzzle = 0, word) {
    this.combo = now - this.last <= COMBO_MS ? this.combo + 1 : 1;
    this.last = now;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const mult = Math.min(this.combo, MAX_MULT);
    const base = letters * 10 + (how.diagonal ? letters * 5 : 0) + (how.backwards ? letters * 5 : 0);
    const pts = Math.round((how.hinted ? base / 2 : base) * mult);
    this.add("ADD_SCORE_WORD", pts, puzzle, word);
    return { pts, combo: this.combo, mult };
  }
  /** A wrong slide: points off (and the combo ends). Returns the points really taken (0 or less). */
  miss(puzzle = 0) {
    this.drop();
    return this.add("ADD_SCORE_MISS", SCORING.miss, puzzle);
  }
  /** A word left unfound when its puzzle ended. */
  missedWord(letters, puzzle = 0, word) {
    return this.add("ADD_SCORE_MISSED_WORD", letters * SCORING.missedPerLetter, puzzle, word);
  }
  /** A puzzle cleared with `seconds` left on its clock. */
  speedBonus(seconds, puzzle = 0) {
    return seconds > 0 ? this.add("ADD_SCORE_TIME_BONUS", Math.floor(seconds) * SCORING.speedPerSecond, puzzle) : 0;
  }
  drop() {
    this.combo = 0;
    this.last = -Infinity;
  }
  /** A pause the player did not choose (a new grid, a hidden tab): the combo's clock starts again. */
  hold(now) {
    if (this.combo) this.last = now;
  }
}
function levelRules(index, wordsPerRound) {
  return { words: Math.min(5, wordsPerRound), dirs: [DIRS[0], DIRS[2]], hints: HINTS_PER_ROUND, label: "Across and down", tier: 0 };
}
function seeded(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = h + 1831565813 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export {
  COMBO_MS as C,
  MAX_MULT as M,
  NoThemesError as N,
  Round as R,
  SCORING as S,
  STORE_PREFIX as a,
  loadPrefs as b,
  savePrefs as c,
  Score as d,
  effectiveReducedMotion as e,
  systemReducedMotion as f,
  setBlockedExtra as g,
  parseThemes as h,
  snapLine as i,
  levelRules as l,
  pickTheme as p,
  roundWords as r,
  seeded as s
};
/* End of assets/rules-DVNSFGxc.js */
