import "./i18n-B-axIuf9.js";
const manifest = {
  "events": [
    {
      "event": "welcome",
      "priority": 3,
      "rule": "Once, on the Tap to start cover, as the menu opens.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "welcome_01",
          "text": "Hello there. Get cozy, the words are waiting.",
          "tagged": "[softly] Hello there. Get cozy, the words are waiting.",
          "file": "welcome_01.mp3",
          "caption": "Hello there. Get cozy, the words are waiting."
        },
        {
          "id": "welcome_02",
          "text": "Welcome back. A new theme, whenever you're ready.",
          "tagged": "[warmly] Welcome back. A new theme, whenever you're ready.",
          "file": "welcome_02.mp3",
          "caption": "Welcome back. A new theme, whenever you're ready."
        }
      ]
    },
    {
      "event": "tutIntro",
      "priority": 3,
      "rule": "Tutorial: the practice grid appears.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_intro_01",
          "text": "Let me show you how it works. It's easy.",
          "tagged": "[warmly] Let me show you how it works. It's easy.",
          "file": "tut_intro_01.mp3",
          "caption": "Let me show you how it works. It's easy."
        }
      ]
    },
    {
      "event": "tutList",
      "priority": 3,
      "rule": "Tutorial: the hand points at the word list.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_list_01",
          "text": "This is your list. Every word here is hiding in the grid.",
          "tagged": "[softly] This is your list. Every word here is hiding in the grid.",
          "file": "tut_list_01.mp3",
          "caption": "This is your list. Every word here is hiding in the grid."
        }
      ]
    },
    {
      "event": "tutStart",
      "priority": 3,
      "rule": "Tutorial: the hand points at the first letter of the first practice word.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_start_01",
          "text": "See this letter? Our first word starts here.",
          "tagged": "[softly] See this letter? Our first word starts here.",
          "file": "tut_start_01.mp3",
          "caption": "See this letter? Our first word starts here."
        }
      ]
    },
    {
      "event": "tutSwipe",
      "priority": 3,
      "rule": "Tutorial: the hand shows the slide from the first letter to the last.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_swipe_01",
          "text": "Touch the first letter, and slide gently to the last one.",
          "tagged": "[calm] Touch the first letter, and slide gently to the last one.",
          "file": "tut_swipe_01.mp3",
          "caption": "Touch the first letter, and slide gently to the last one."
        }
      ]
    },
    {
      "event": "tutWrongStart",
      "priority": 3,
      "rule": "Tutorial: the child started somewhere else than the hand.",
      "cooldownMs": 2600,
      "chance": 1,
      "lines": [
        {
          "id": "tut_wrong_start_01",
          "text": "Not quite there. Follow my finger.",
          "tagged": "[gently] Not quite there. Follow my finger.",
          "file": "tut_wrong_start_01.mp3",
          "caption": "Not quite there. Follow my finger."
        },
        {
          "id": "tut_wrong_start_02",
          "text": "Over here.",
          "tagged": "[softly] Over here.",
          "file": "tut_wrong_start_02.mp3",
          "caption": "Over here."
        }
      ]
    },
    {
      "event": "tutWrongEnd",
      "priority": 3,
      "rule": "Tutorial: the child let go before the last letter, or slid the wrong way.",
      "cooldownMs": 2600,
      "chance": 1,
      "lines": [
        {
          "id": "tut_wrong_end_01",
          "text": "Almost. Slide a little further.",
          "tagged": "[gently] Almost. Slide a little further.",
          "file": "tut_wrong_end_01.mp3",
          "caption": "Almost. Slide a little further."
        },
        {
          "id": "tut_wrong_end_02",
          "text": "Keep going, all the way to the end.",
          "tagged": "[softly] Keep going, all the way to the end.",
          "file": "tut_wrong_end_02.mp3",
          "caption": "Keep going, all the way to the end."
        }
      ]
    },
    {
      "event": "tutFound",
      "priority": 3,
      "rule": "Tutorial: the first practice word is found (once it has landed in the list).",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_found_01",
          "text": "Lovely. That's your first word.",
          "tagged": "[warmly] Lovely. That's your first word.",
          "file": "tut_found_01.mp3",
          "caption": "Lovely. That's your first word."
        }
      ]
    },
    {
      "event": "tutDirections",
      "priority": 3,
      "rule": "Tutorial: before the second practice word, which hides upwards.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_directions_01",
          "text": "Words can hide across, up and down, on a slant, and even backwards.",
          "tagged": "[calm] Words can hide across, up and down, on a slant, and even backwards.",
          "file": "tut_directions_01.mp3",
          "caption": "Words can hide across, up and down, on a slant, and even backwards."
        }
      ]
    },
    {
      "event": "tutAlone",
      "priority": 3,
      "rule": "Tutorial: the child finds the second practice word alone (the hand only marks the list).",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_alone_01",
          "text": "Now try this one on your own.",
          "tagged": "[softly] Now try this one on your own.",
          "file": "tut_alone_01.mp3",
          "caption": "Now try this one on your own."
        }
      ]
    },
    {
      "event": "tutHint",
      "priority": 3,
      "rule": "Tutorial: the hand points at the hint button.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_hint_01",
          "text": "Can't find it? This button shows where it starts.",
          "tagged": "[calm] Can't find it? This button shows where it starts.",
          "file": "tut_hint_01.mp3",
          "caption": "Can't find it? This button shows where it starts."
        }
      ]
    },
    {
      "event": "tutDone",
      "priority": 3,
      "rule": "Tutorial: both practice words found; the real round starts next.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "tut_done_01",
          "text": "Well done. You're all set.",
          "tagged": "[warmly] Well done. You're all set.",
          "file": "tut_done_01.mp3",
          "caption": "Well done. You're all set."
        }
      ]
    },
    {
      "event": "ready",
      "priority": 2,
      "rule": "First grid of a round.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "ready_01",
          "text": "Take your time. Enjoy the search.",
          "tagged": "[softly] Take your time. Enjoy the search.",
          "file": "ready_01.mp3",
          "caption": "Take your time. Enjoy the search."
        },
        {
          "id": "ready_02",
          "text": "The words are hiding in there. No rush.",
          "tagged": "[calm] The words are hiding in there. No rush.",
          "file": "ready_02.mp3",
          "caption": "The words are hiding in there. No rush."
        }
      ]
    },
    {
      "event": "newGrid",
      "priority": 2,
      "rule": "A later grid of the same round (not every time).",
      "cooldownMs": 0,
      "chance": 0.35,
      "lines": [
        {
          "id": "grid_01",
          "text": "A fresh new grid.",
          "tagged": "[softly] A fresh new grid.",
          "file": "grid_01.mp3",
          "caption": "A fresh new grid."
        },
        {
          "id": "grid_02",
          "text": "Here comes the next one.",
          "tagged": "[calm] Here comes the next one.",
          "file": "grid_02.mp3",
          "caption": "Here comes the next one."
        },
        {
          "id": "grid_03",
          "text": "New grid. Nice and easy.",
          "tagged": "[calm] New grid. Nice and easy.",
          "file": "grid_03.mp3",
          "caption": "New grid. Nice and easy."
        }
      ]
    },
    {
      "event": "halfway",
      "priority": 2,
      "rule": "First word found past half of the round (rounds of 6+ words).",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "halfway_01",
          "text": "Halfway there. Nicely done.",
          "tagged": "[warmly] Halfway there. Nicely done.",
          "file": "halfway_01.mp3",
          "caption": "Halfway there. Nicely done."
        }
      ]
    },
    {
      "event": "lastWord",
      "priority": 2,
      "rule": "One word left in the round.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "last_01",
          "text": "Just one more.",
          "tagged": "[softly] Just one more.",
          "file": "last_01.mp3",
          "caption": "Just one more."
        },
        {
          "id": "last_02",
          "text": "The last word is waiting for you.",
          "tagged": "[calm] The last word is waiting for you.",
          "file": "last_02.mp3",
          "caption": "The last word is waiting for you."
        }
      ]
    },
    {
      "event": "gridDone",
      "priority": 2,
      "rule": "Every word of a grid found (not the last grid).",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "grid_done_01",
          "text": "All found in this one.",
          "tagged": "[warmly] All found in this one.",
          "file": "grid_done_01.mp3",
          "caption": "All found in this one."
        },
        {
          "id": "grid_done_02",
          "text": "Grid complete. Lovely.",
          "tagged": "[pleased] Grid complete. Lovely.",
          "file": "grid_done_02.mp3",
          "caption": "Grid complete. Lovely."
        }
      ]
    },
    {
      "event": "correct",
      "priority": 1,
      "rule": "A word found (once it has landed in the list); sound and motion carry most of the praise.",
      "cooldownMs": 8e3,
      "chance": 0.35,
      "lines": [
        {
          "id": "correct_02",
          "text": "Got it.",
          "tagged": "[softly] Got it.",
          "file": "correct_02.mp3",
          "caption": "Got it."
        },
        {
          "id": "correct_03",
          "text": "Nice find.",
          "tagged": "[warmly] Nice find.",
          "file": "correct_03.mp3",
          "caption": "Nice find."
        },
        {
          "id": "correct_05",
          "text": "Good eye.",
          "tagged": "[pleased] Good eye.",
          "file": "correct_05.mp3",
          "caption": "Good eye."
        },
        {
          "id": "correct_06",
          "text": "That one too.",
          "tagged": "[softly] That one too.",
          "file": "correct_06.mp3",
          "caption": "That one too."
        },
        {
          "id": "correct_07",
          "text": "Found it.",
          "tagged": "[calm] Found it.",
          "file": "correct_07.mp3",
          "caption": "Found it."
        },
        {
          "id": "correct_08",
          "text": "Smooth.",
          "tagged": "[pleased] Smooth.",
          "file": "correct_08.mp3",
          "caption": "Smooth."
        },
        {
          "id": "correct_09",
          "text": "Lovely find.",
          "tagged": "[warmly] Lovely find.",
          "file": "correct_09.mp3",
          "caption": "Lovely find."
        },
        {
          "id": "correct_10",
          "text": "Another one.",
          "tagged": "[softly] Another one.",
          "file": "correct_10.mp3",
          "caption": "Another one."
        }
      ]
    },
    {
      "event": "correctHype",
      "priority": 1,
      "rule": "A word found during a streak of 3+ (praise lines share one 6 s gap).",
      "cooldownMs": 8e3,
      "chance": 0.3,
      "lines": [
        {
          "id": "hype_01",
          "text": "You're in the flow.",
          "tagged": "[warmly] You're in the flow.",
          "file": "hype_01.mp3",
          "caption": "You're in the flow."
        },
        {
          "id": "hype_02",
          "text": "Beautifully done.",
          "tagged": "[pleased] Beautifully done.",
          "file": "hype_02.mp3",
          "caption": "Beautifully done."
        },
        {
          "id": "hype_03",
          "text": "One after another.",
          "tagged": "[softly] One after another.",
          "file": "hype_03.mp3",
          "caption": "One after another."
        },
        {
          "id": "hype_04",
          "text": "Such a good eye.",
          "tagged": "[warmly] Such a good eye.",
          "file": "hype_04.mp3",
          "caption": "Such a good eye."
        },
        {
          "id": "hype_05",
          "text": "Cool and steady. Love it.",
          "tagged": "[calm] Cool and steady. Love it.",
          "file": "hype_05.mp3",
          "caption": "Cool and steady. Love it."
        }
      ]
    },
    {
      "event": "backwards",
      "priority": 1,
      "rule": "A word found that hides backwards (at most once per grid).",
      "cooldownMs": 6e3,
      "chance": 0.3,
      "lines": [
        {
          "id": "backwards_01",
          "text": "That one was hiding backwards.",
          "tagged": "[amused] That one was hiding backwards.",
          "file": "backwards_01.mp3",
          "caption": "That one was hiding backwards."
        },
        {
          "id": "backwards_02",
          "text": "Back to front, and you still found it.",
          "tagged": "[softly] Back to front, and you still found it.",
          "file": "backwards_02.mp3",
          "caption": "Back to front, and you still found it."
        }
      ]
    },
    {
      "event": "diagonal",
      "priority": 1,
      "rule": "A word found that hides on a diagonal (at most once per grid).",
      "cooldownMs": 6e3,
      "chance": 0.3,
      "lines": [
        {
          "id": "diagonal_01",
          "text": "A diagonal one. Nice.",
          "tagged": "[pleased] A diagonal one. Nice.",
          "file": "diagonal_01.mp3",
          "caption": "A diagonal one. Nice."
        },
        {
          "id": "diagonal_02",
          "text": "Corner to corner. Good catch.",
          "tagged": "[warmly] Corner to corner. Good catch.",
          "file": "diagonal_02.mp3",
          "caption": "Corner to corner. Good catch."
        }
      ]
    },
    {
      "event": "streak3",
      "priority": 2,
      "rule": "Third word in a row with no wrong slide and no hint.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "streak3_01",
          "text": "Three in a row.",
          "tagged": "[warmly] Three in a row.",
          "file": "streak3_01.mp3",
          "caption": "Three in a row."
        },
        {
          "id": "streak3_02",
          "text": "Three in a row. You're finding your rhythm.",
          "tagged": "[pleased] Three in a row. You're finding your rhythm.",
          "file": "streak3_02.mp3",
          "caption": "Three in a row. You're finding your rhythm."
        }
      ]
    },
    {
      "event": "streak5",
      "priority": 2,
      "rule": "Fifth word in a row with no wrong slide and no hint.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "streak5_01",
          "text": "Five in a row. Wonderful.",
          "tagged": "[warmly] Five in a row. Wonderful.",
          "file": "streak5_01.mp3",
          "caption": "Five in a row. Wonderful."
        }
      ]
    },
    {
      "event": "miss",
      "priority": 1,
      "rule": "A slide that is not a word of the list.",
      "cooldownMs": 5e3,
      "chance": 0.3,
      "lines": [
        {
          "id": "miss_01",
          "text": "Not that one. Take another look.",
          "tagged": "[gently] Not that one. Take another look.",
          "file": "miss_01.mp3",
          "caption": "Not that one. Take another look."
        },
        {
          "id": "miss_02",
          "text": "Hmm, not quite.",
          "tagged": "[softly] Hmm, not quite.",
          "file": "miss_02.mp3",
          "caption": "Hmm, not quite."
        },
        {
          "id": "miss_03",
          "text": "No worries. Try another spot.",
          "tagged": "[gently] No worries. Try another spot.",
          "file": "miss_03.mp3",
          "caption": "No worries. Try another spot."
        }
      ]
    },
    {
      "event": "hint",
      "priority": 1,
      "rule": "A hint shows where a word starts.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "hint_01",
          "text": "Start right there.",
          "tagged": "[softly] Start right there.",
          "file": "hint_01.mp3",
          "caption": "Start right there."
        },
        {
          "id": "hint_02",
          "text": "Here's a little help.",
          "tagged": "[warmly] Here's a little help.",
          "file": "hint_02.mp3",
          "caption": "Here's a little help."
        }
      ]
    },
    {
      "event": "extraHint",
      "priority": 2,
      "rule": "A child stuck on a grid is nudged towards the hint (said at most every 30 s).",
      "cooldownMs": 3e4,
      "chance": 1,
      "lines": [
        {
          "id": "extra_01",
          "text": "Stuck? The hint button can help.",
          "tagged": "[gently] Stuck? The hint button can help.",
          "file": "extra_01.mp3",
          "caption": "Stuck? The hint button can help."
        },
        {
          "id": "extra_02",
          "text": "Need a clue? Try the hint.",
          "tagged": "[softly] Need a clue? Try the hint.",
          "file": "extra_02.mp3",
          "caption": "Need a clue? Try the hint."
        }
      ]
    },
    {
      "event": "finish",
      "priority": 3,
      "rule": "Results: the round is over (every word is always found; three stars).",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "finish_01",
          "text": "You found them all. Well done.",
          "tagged": "[warmly] You found them all. Well done.",
          "file": "finish_01.mp3",
          "caption": "You found them all. Well done."
        },
        {
          "id": "finish_02",
          "text": "Every word, found. What a lovely round.",
          "tagged": "[pleased] Every word, found. What a lovely round.",
          "file": "finish_02.mp3",
          "caption": "Every word, found. What a lovely round."
        }
      ]
    },
    {
      "event": "finishPerfect",
      "priority": 3,
      "rule": "Results: every word found with no wrong slide and no hint.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "finish_perfect_01",
          "text": "A perfect round. Not a single slip.",
          "tagged": "[warmly] A perfect round. Not a single slip.",
          "file": "finish_perfect_01.mp3",
          "caption": "A perfect round. Not a single slip."
        }
      ]
    },
    {
      "event": "almost",
      "priority": 1,
      "rule": "A slide that is the right start of a word, let go too early (not a mistake).",
      "cooldownMs": 5e3,
      "chance": 1,
      "lines": [
        {
          "id": "tut_wrong_end_01",
          "text": "Almost. Slide a little further.",
          "tagged": "[gently] Almost. Slide a little further.",
          "file": "tut_wrong_end_01.mp3",
          "caption": "Almost. Slide a little further."
        },
        {
          "id": "tut_wrong_end_02",
          "text": "Keep going, all the way to the end.",
          "tagged": "[softly] Keep going, all the way to the end.",
          "file": "tut_wrong_end_02.mp3",
          "caption": "Keep going, all the way to the end."
        }
      ]
    },
    {
      "event": "playAgain",
      "priority": 3,
      "rule": "Play again pressed.",
      "cooldownMs": 0,
      "chance": 1,
      "lines": [
        {
          "id": "again_01",
          "text": "Let's play another.",
          "tagged": "[warmly] Let's play another.",
          "file": "again_01.mp3",
          "caption": "Let's play another."
        }
      ]
    }
  ]
};
const idleAudio = () => globalThis.window?.GameAudioIdle;
const DUCK_LEVEL = 0.22;
const MUSIC_URL = "audio/music/northern-lights.mp3";
const FINALE_URL = "";
const NARRATOR_DIR = "audio/narrator/";
const volumeGain = (v) => {
  const n = Math.min(1, Math.max(0, Number(v) || 0));
  return n * n;
};
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
const STAR_NOTES = [1046.5, 1318.51, 1567.98];
new Map(
  manifest.events.map((e) => [e.event, e])
);
class AudioManager {
  prefs;
  ctx = null;
  master;
  comp;
  gMusic;
  musicFilter;
  heat = 0;
  gFx;
  gNarr;
  musicSource = null;
  musicBuffer = null;
  musicWanted = false;
  finaleBuffer = null;
  finaleSource = null;
  narrBuffers = /* @__PURE__ */ new Map();
  /** The language of the recordings played (English for a language without its own narrator). */
  voiceLang = "en";
  /** The narrator's recordings are not in the folder: lines show their captions only. */
  voiceOff = false;
  narrPlaying = null;
  lastLineByEvent = /* @__PURE__ */ new Map();
  /** Lines of each event not heard yet in this cycle. */
  bags = /* @__PURE__ */ new Map();
  lastEventAt = /* @__PURE__ */ new Map();
  duckers = /* @__PURE__ */ new Set();
  hidden = false;
  /** Set by the host so every narration caption reaches the live region. */
  onCaption = null;
  constructor(prefs) {
    this.prefs = { ...prefs };
    document.addEventListener("visibilitychange", () => {
      this.hidden = document.hidden;
    });
    idleAudio()?.onPause(() => this.stopNarration());
    idleAudio()?.onWake(() => {
      if (this.musicWanted) void this.startMusic();
    });
  }
  // ---------- setup ----------
  /** Must run inside a real user gesture (the Play press). Safe to call repeatedly. */
  unlock() {
    try {
      try {
        navigator.audioSession && (navigator.audioSession.type = "playback");
      } catch {
      }
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        const c = new AC();
        this.ctx = c;
        this.master = c.createGain();
        this.master.connect(idleAudio()?.output(c) ?? c.destination);
        this.comp = c.createDynamicsCompressor();
        this.comp.threshold.value = -14;
        this.comp.connect(this.master);
        this.gMusic = c.createGain();
        this.gFx = c.createGain();
        this.gNarr = c.createGain();
        this.musicFilter = c.createBiquadFilter();
        this.musicFilter.type = "lowpass";
        this.musicFilter.frequency.value = 2e4;
        this.musicFilter.Q.value = 0.7;
        this.gMusic.connect(this.musicFilter);
        this.musicFilter.connect(this.comp);
        this.gFx.connect(this.comp);
        this.gNarr.connect(this.comp);
        this.applyPrefs(this.prefs, true);
        void this.preloadNarration();
      }
      this.resume();
      const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      const src = this.ctx.createBufferSource();
      src.buffer = b;
      src.connect(this.ctx.destination);
      src.start(0);
      void this.loadMusic();
      return true;
    } catch (e) {
      console.warn("[audio] unlock failed", e);
      return false;
    }
  }
  resume() {
    if (this.ctx && this.ctx.state !== "running" && !this.hidden && !idleAudio()?.paused) this.ctx.resume().catch(() => {
    });
  }
  applyPrefs(prefs, immediate = false) {
    this.prefs = { ...prefs };
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const ramp = immediate ? 0 : 0.08;
    const on = prefs.sound ? 1 : 0;
    const set = (g, v) => {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(v, t, Math.max(1e-3, ramp));
    };
    const duck = this.duckers.size ? DUCK_LEVEL : 1;
    set(this.gMusic, volumeGain(prefs.musicVol) * on * duck);
    set(this.gFx, volumeGain(prefs.fxVol) * on * (this.duckers.size ? 0.4 : 1));
    set(this.gNarr, volumeGain(prefs.narrVol) * on);
    if (prefs.sound && this.musicWanted) void this.startMusic();
  }
  // ---------- music ----------
  async loadMusic() {
    if (!this.ctx || this.musicBuffer) return;
    const load = async (url) => {
      if (!url) return null;
      try {
        const res = await fetch(url);
        return res.ok ? await this.ctx.decodeAudioData(await res.arrayBuffer()) : null;
      } catch {
        return null;
      }
    };
    void load(FINALE_URL).then((b) => {
      this.finaleBuffer = b;
    });
    this.musicBuffer = await load(MUSIC_URL);
    if (this.musicWanted) void this.startMusic();
  }
  async startMusic() {
    this.musicWanted = true;
    this.stopFinale();
    if (!this.ctx || !this.prefs.sound) return;
    if (!this.musicBuffer || this.musicSource) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.musicBuffer;
    src.loop = true;
    src.connect(this.gMusic);
    src.start(0);
    this.musicSource = src;
  }
  /** Results always stop the music, and it stays stopped until a new round or the menu. */
  stopMusic() {
    this.musicWanted = false;
    if (this.musicSource) {
      try {
        this.musicSource.stop();
      } catch {
      }
      this.musicSource.disconnect();
      this.musicSource = null;
    }
  }
  /** The round's last bars: the loop fades out under the finale track, which then runs on into the results. */
  playFinale() {
    this.musicWanted = false;
    const c = this.ctx;
    const loop = this.musicSource;
    this.musicSource = null;
    if (c && loop) {
      const fade = c.createGain();
      loop.disconnect();
      loop.connect(fade).connect(this.gMusic);
      fade.gain.setTargetAtTime(0, c.currentTime, 0.12);
      loop.stop(c.currentTime + 0.8);
    }
    if (!c || !this.finaleBuffer || !this.prefs.sound) return;
    this.stopFinale();
    const src = c.createBufferSource();
    src.buffer = this.finaleBuffer;
    src.connect(this.gMusic);
    src.start(0);
    this.finaleSource = src;
  }
  stopFinale() {
    if (!this.finaleSource) return;
    try {
      this.finaleSource.stop();
    } catch {
    }
    this.finaleSource.disconnect();
    this.finaleSource = null;
  }
  duck(on, reason) {
    if (on) this.duckers.add(reason);
    else this.duckers.delete(reason);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const target = volumeGain(this.prefs.musicVol) * (this.prefs.sound ? 1 : 0) * (this.duckers.size ? DUCK_LEVEL : 1);
    this.gMusic.gain.cancelScheduledValues(t);
    this.gMusic.gain.setTargetAtTime(target, t, 0.08);
    const fx = volumeGain(this.prefs.fxVol) * (this.prefs.sound ? 1 : 0) * (this.duckers.size ? 0.4 : 1);
    this.gFx.gain.cancelScheduledValues(t);
    this.gFx.gain.setTargetAtTime(fx, t, 0.05);
  }
  // ---------- synthesized effects ----------
  /**
   * Every SFX is synthesized, so the build ships no effect files and nothing can 404.
   * `pitch` scales every frequency: the round raises it with the streak so consecutive
   * hits climb, which is most of what makes a streak feel like a streak.
   */
  fx(name, pitch = 1, opt = {}) {
    const c = this.ctx;
    if (!c || !this.prefs.sound || c.state !== "running") return;
    const now = c.currentTime + 4e-3 + (opt.delay ?? 0);
    const pan = opt.pan ?? 0;
    const out = (node) => {
      if (pan && c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = Math.max(-1, Math.min(1, pan));
        node.connect(p);
        p.connect(this.gFx);
      } else node.connect(this.gFx);
    };
    const tone = (freq, start, dur, type = "sine", peak = 0.5, glideTo, attack = 8e-3) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq * pitch, now + start);
      if (glideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, glideTo * pitch), now + start + dur);
      g.gain.setValueAtTime(1e-4, now + start);
      g.gain.exponentialRampToValueAtTime(peak, now + start + attack);
      g.gain.exponentialRampToValueAtTime(1e-4, now + start + dur);
      o.connect(g);
      out(g);
      o.start(now + start);
      o.stop(now + start + dur + 0.03);
    };
    const noise = (start, dur, peak = 0.25, type = "highpass", freq = 800, sweepTo) => {
      const n = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, n, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, now + start);
      if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, now + start + dur);
      const g = c.createGain();
      g.gain.value = peak;
      src.connect(f);
      f.connect(g);
      out(g);
      src.start(now + start);
    };
    const semi = Math.pow(2, (opt.semi ?? 0) / 12);
    switch (name) {
      case "hover":
        tone(1320, 0, 0.05, "sine", 0.05);
        break;
      case "press":
        tone(780, 0, 0.05, "sine", 0.2, 520);
        noise(0, 0.025, 0.07, "highpass", 2500);
        break;
      case "thock":
        tone(190, 0, 0.07, "sine", 0.32, 120);
        noise(0, 0.03, 0.1, "lowpass", 900);
        break;
      case "clack": {
        const sp = opt.speed ?? 0.5;
        tone(1e3 + 1400 * sp, 0, 0.035, "triangle", 0.08 + 0.1 * sp, 800 + 900 * sp);
        noise(0, 0.02, 0.05 + 0.08 * sp, "highpass", 3e3);
        break;
      }
      case "boot":
        tone(180, 0, 0.22, "sawtooth", 0.07, 900);
        noise(0, 0.18, 0.05, "bandpass", 600, 4e3);
        break;
      case "deal":
        noise(0, 0.22, 0.09, "bandpass", 500, 2600);
        tone(330, 0.02, 0.1, "sine", 0.06, 520);
        break;
      case "powerdown":
        tone(700, 0, 0.18, "triangle", 0.1, 90);
        break;
      case "scramble":
        for (let i = 0; i < 5; i++) tone(900 + Math.random() * 900, i * 0.035, 0.03, "square", 0.03);
        break;
      case "lock":
        tone(1760, 0, 0.05, "sine", 0.08);
        tone(2640, 0.03, 0.08, "sine", 0.05);
        break;
      case "correct":
        tone(1046.5, 0, 0.22, "triangle", 0.22);
        tone(2093, 0, 0.12, "sine", 0.06);
        noise(0.01, 0.14, 0.05, "bandpass", 2400, 8e3);
        break;
      case "snap":
        tone(110, 0, 0.18, "sine", 0.4, 52);
        tone(340, 0, 0.1, "triangle", 0.28, 130);
        noise(0, 0.035, 0.16, "lowpass", 2400);
        tone(1318 * semi, 0.03, 0.24, "sine", 0.08);
        tone(1976 * semi, 0.06, 0.2, "sine", 0.04);
        break;
      case "repel":
        tone(220, 0, 0.14, "sawtooth", 0.1, 520);
        noise(0.12, 0.16, 0.2, "highpass", 1800);
        tone(160, 0.13, 0.22, "square", 0.08, 70);
        break;
      case "wrong":
        tone(466, 0, 0.14, "triangle", 0.18, 392);
        tone(349, 0.09, 0.18, "triangle", 0.14, 330);
        break;
      case "tension": {
        const notes = [698.46, 739.99, 830.61, 932.33, 987.77];
        const f = notes[Math.min(4, (opt.step ?? 1) - 1)];
        tone(f, 0, 0.45, "triangle", 0.08);
        tone(f * 1.007, 0, 0.45, "sine", 0.04);
        tone(200, 0, 0.08, "triangle", 0.1, 150);
        break;
      }
      case "resolve":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.02 + i * 0.035, 0.8, "triangle", 0.05));
        break;
      // a beak on wood: a dry knock with a short woody body
      case "peck":
        noise(0, 0.035, 0.32 * pitch, "bandpass", 1900 * pitch, 900);
        tone(340 * pitch, 0, 0.05, "triangle", 0.22, 180);
        break;
      // a little bird chirp: two quick rising whistles
      case "chirp":
        tone(2600 * pitch, 0, 0.06, "sine", 0.07, 3600 * pitch);
        tone(2900 * pitch, 0.08, 0.07, "sine", 0.06, 4e3 * pitch);
        break;
      case "flip":
        noise(0, 0.08, 0.1, "bandpass", 1200, 4e3);
        tone(520, 0, 0.06, "triangle", 0.08, 300);
        break;
      case "bonk":
        tone(300, 0, 0.07, "triangle", 0.16, 220);
        break;
      case "reveal":
        tone(440, 0, 0.3, "sine", 0.13);
        tone(554, 0.16, 0.38, "sine", 0.11);
        break;
      case "tick":
        tone(1050, 0, 0.035, "sine", 0.08);
        break;
      case "count":
        tone(1400, 0, 0.03, "sine", 0.04);
        break;
      case "whoosh":
        noise(0, 0.32, 0.09, "bandpass", 700, 2600);
        break;
      case "swoosh":
        noise(0, 0.3, 0.05, "bandpass", 400, 1400);
        break;
      case "riser":
        noise(0, 0.16, 0.06, "bandpass", 500, 4200);
        tone(300, 0, 0.16, "sine", 0.025, 900);
        break;
      case "zip":
        tone(420, 0, 0.12, "sine", 0.045, 1700);
        noise(0, 0.1, 0.025, "highpass", 3e3);
        break;
      case "pop":
        tone(620, 0, 0.05, "sine", 0.18, 1250);
        noise(0, 0.03, 0.08, "highpass", 2e3);
        break;
      case "ping": {
        const f = 1046.5 * semi;
        tone(f, 0, 0.3, "sine", 0.09);
        tone(f * 2.01, 0, 0.18, "sine", 0.03);
        break;
      }
      case "coin":
        tone(1318.5, 0, 0.06, "sine", 0.08);
        tone(1975.5, 0.05, 0.14, "sine", 0.06);
        break;
      case "land":
        tone(110 * semi, 0, 0.18, "sine", 0.42, 52);
        tone(340, 0, 0.1, "triangle", 0.3, 130);
        noise(0, 0.035, 0.16, "lowpass", 2400);
        tone(1318 * semi, 0.03, 0.24, "sine", 0.08);
        tone(1976 * semi, 0.06, 0.2, "sine", 0.04);
        if (opt.gold) {
          [2637, 3136, 3951].forEach((f, i) => tone(f * semi, 0.09 + i * 0.05, 0.35, "sine", 0.03));
          noise(0.05, 0.5, 0.02, "highpass", 7e3);
        }
        break;
      case "thump":
        tone(58, 0, 0.3, "sine", 0.55, 38);
        break;
      case "heart":
        tone(72, 0, 0.13, "sine", 0.45, 48);
        tone(64, 0.17, 0.12, "sine", 0.32, 44);
        break;
      case "shatter":
        noise(0, 0.22, 0.1, "highpass", 3e3);
        [2637, 3520, 2960, 3951].forEach((f, i) => tone(f, i * 0.03, 0.18, "sine", 0.025));
        break;
      case "stamp":
        tone(150, 0, 0.2, "sine", 0.25, 90);
        noise(0, 0.06, 0.18, "lowpass", 1800);
        tone(330, 0, 0.08, "triangle", 0.12, 200);
        break;
      case "streak":
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.065, 0.16, "triangle", 0.11));
        break;
      case "results":
        [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.9, "sine", 0.08, void 0, 0.03));
        break;
      case "perfect":
        [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.075, 0.5, "triangle", 0.08));
        noise(0.3, 0.9, 0.025, "highpass", 6e3);
        break;
      case "fanfare":
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.07, 0.42, "triangle", 0.18));
        noise(0.3, 0.6, 0.05, "highpass", 5e3);
        break;
    }
  }
  /** A soft musical note (staggered entrances, count-ups, stars), with an octave shimmer. */
  note(freq, opts = {}) {
    const c = this.ctx;
    if (!c || !this.prefs.sound || c.state !== "running" || !freq) return;
    const { gain = 0.07, dur = 0.28, sparkle = false, pan = 0, delay = 0 } = opts;
    const t = c.currentTime + 4e-3 + delay;
    const voice = (f, start, d, type, peak) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t + start);
      g.gain.setValueAtTime(1e-4, t + start);
      g.gain.exponentialRampToValueAtTime(peak, t + start + 6e-3);
      g.gain.exponentialRampToValueAtTime(1e-4, t + start + d);
      o.connect(g);
      if (pan && c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = pan;
        g.connect(p);
        p.connect(this.gFx);
      } else g.connect(this.gFx);
      o.start(t + start);
      o.stop(t + start + d + 0.03);
    };
    voice(freq, 0, dur, "triangle", gain);
    voice(freq * 2, 0, dur * 0.6, "sine", gain * 0.25);
    if (sparkle) [2, 3, 4].forEach((m, i) => voice(freq * m, 0.08 * (i + 1), 0.6, "sine", gain * 0.2));
  }
  /** 0..1: the last seconds muffle the music; 0 lifts it again (immediately on a clutch save). */
  setHeat(level, immediate = false) {
    if (!this.ctx || !this.musicFilter) return;
    const h = Math.max(0, Math.min(1, level));
    if (Math.abs(h - this.heat) < 0.01 && !immediate) return;
    this.heat = h;
    const f = h <= 0 ? 2e4 : 3200 - 2500 * h;
    const t = this.ctx.currentTime;
    const p = this.musicFilter.frequency;
    p.cancelScheduledValues(t);
    p.setValueAtTime(p.value, t);
    if (immediate) p.setValueAtTime(f, t);
    else p.exponentialRampToValueAtTime(f, t + 0.3);
  }
  // ---------- narration ----------
  async preloadNarration() {
    return;
  }
  /** Switches the recordings to another language's folder (public/audio/narrator/<lang>/) and loads them. */
  setVoiceLang(lang) {
    if (lang === this.voiceLang) return;
    this.voiceLang = lang;
    this.stopNarration();
    this.narrBuffers.clear();
    this.voiceOff = false;
    if (this.ctx) void this.preloadNarration();
  }
  /** One fetch per file: a line asked for while it is still downloading waits for it instead of staying silent. */
  loadNarrationFile(file) {
    const ctx = this.ctx;
    if (!ctx) return Promise.resolve(null);
    const key = `${this.voiceLang}/${file}`;
    let p = this.narrBuffers.get(key);
    if (!p) {
      p = fetch(`${NARRATOR_DIR}${this.voiceLang}/${file}`).then((res) => res.ok ? res.arrayBuffer() : null).then((data) => data ? ctx.decodeAudioData(data) : null).catch(() => null);
      this.narrBuffers.set(key, p);
    }
    return p;
  }
  /**
   * Plays one narration line for an event, honouring priority, cooldown and chance.
   * Returns the caption that was shown (or null when nothing played), never a promise the
   * caller has to wait on.
   */
  narrate(event, opts = {}) {
    return null;
  }
  /** Lines asked for whose file is still loading: they count as speaking, so a wait for silence waits for them. */
  narrPending = 0;
  narrGen = 0;
  /** A line stopped with a fade is still heard until then: nothing new starts over its tail. */
  fadeEnd = 0;
  async playNarrationLine(line, priority) {
    if (this.voiceOff) return;
    const gen = this.narrGen;
    const buf = await this.loadNarrationFile(line.file);
    if (!buf || !this.ctx) return;
    const tail = this.fadeEnd - performance.now();
    if (tail > 0) await new Promise((r) => window.setTimeout(r, tail));
    if (gen !== this.narrGen) return;
    if (this.narrPlaying) {
      if (this.narrPlaying.priority > priority) return;
      try {
        this.narrPlaying.source.stop();
      } catch {
      }
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lineGain = this.ctx.createGain();
    src.connect(lineGain);
    lineGain.connect(this.gNarr);
    this.narrPlaying = { source: src, priority, gain: lineGain };
    this.duck(true, "narration");
    src.onended = () => {
      if (this.narrPlaying?.source !== src) return;
      this.narrPlaying = null;
      this.duck(false, "narration");
    };
    try {
      src.start(0);
    } catch {
      this.narrPlaying = null;
      this.duck(false, "narration");
    }
  }
  /** A flavour line (praise, a miss) gives way to what the child just did. */
  cutFlavor(fadeMs = 120) {
    if (this.narrPlaying && this.narrPlaying.priority <= 1) this.stopNarration(fadeMs);
  }
  get narrating() {
    return this.narrPlaying !== null || this.narrPending > 0 || performance.now() < this.fadeEnd;
  }
  /**
   * Stops the current narration line. With `fadeMs` it fades out instead of cutting, because a
   * line about a screen the player has already left is no longer relevant, but a hard cut is
   * jarring. The line is released at once, so the next one can start while this one fades.
   */
  stopNarration(fadeMs = 0) {
    this.narrGen += 1;
    const cur = this.narrPlaying;
    if (cur) {
      this.narrPlaying = null;
      if (fadeMs > 0 && this.ctx) {
        this.fadeEnd = performance.now() + fadeMs + 50;
        const t = this.ctx.currentTime;
        cur.gain.gain.cancelScheduledValues(t);
        cur.gain.gain.setValueAtTime(cur.gain.gain.value, t);
        cur.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
        try {
          cur.source.stop(t + fadeMs / 1e3 + 0.05);
        } catch {
        }
      } else {
        try {
          cur.source.stop();
        } catch {
        }
      }
    }
    this.duck(false, "narration");
  }
}
export {
  AudioManager as A,
  PENTA as P,
  STAR_NOTES as S
};
/* End of assets/audio-DerCTl6C.js */
