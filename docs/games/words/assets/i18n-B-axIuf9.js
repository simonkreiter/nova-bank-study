import { e as en } from "./lang-en-C9GpM-YW.js";
import { p as pt } from "./lang-pt-BQAYdS_J.js";
import { e as es } from "./lang-es-CAJyWTgx.js";
import { f as fr } from "./lang-fr-D4nbFiKZ.js";
import { d as de } from "./lang-de-BMLNrFvB.js";
import { i as it } from "./lang-it-BdJM3jmk.js";
import { n as nl } from "./lang-nl-CZUnBxsY.js";
import { p as pl } from "./lang-pl-D9wlxgUy.js";
import { t as tr } from "./lang-tr-B5lkE6KH.js";
import { i as id } from "./lang-id-C-aO_nFI.js";
const DEFAULTS = {
  storagePrefix: "auroraWords",
  language: "auto",
  languages: ["en", "pt", "es", "fr", "de", "it", "nl", "pl", "tr", "id"],
  dailyChallenge: true,
  comboSeconds: 8
};
function read() {
  const raw = globalThis.AURORA_CONFIG ?? {};
  const known = DEFAULTS.languages;
  const languages = Array.isArray(raw.languages) ? raw.languages.filter((l) => known.includes(l)) : [];
  const seconds = Number(raw.comboSeconds);
  return {
    storagePrefix: typeof raw.storagePrefix === "string" && /^[\w.-]{1,40}$/.test(raw.storagePrefix) ? raw.storagePrefix : DEFAULTS.storagePrefix,
    language: typeof raw.language === "string" ? raw.language : DEFAULTS.language,
    languages: languages.length ? languages : known,
    dailyChallenge: typeof raw.dailyChallenge === "boolean" ? raw.dailyChallenge : DEFAULTS.dailyChallenge,
    comboSeconds: Number.isFinite(seconds) ? Math.min(30, Math.max(2, seconds)) : DEFAULTS.comboSeconds
  };
}
const CONFIG = read();
const LANGS = ["en", "pt", "es", "fr", "de", "it", "nl", "pl", "tr", "id"];
const DICTS = { en, pt, es, fr, de, it, nl, pl, tr, id };
const LOCALES = { pt: "pt-BR" };
const localeOf = (l) => LOCALES[l] ?? l;
const isLang = (x) => typeof x === "string" && LANGS.includes(x);
let lang = "en";
LANGS.filter((l) => CONFIG.languages.includes(l));
function setLang(l) {
  lang = isLang(l) ? l : "en";
  if (typeof document !== "undefined") document.documentElement.lang = localeOf(lang);
}
function t(key, vars) {
  let s = DICTS[lang][key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, () => num(v));
  return s;
}
const fmts = /* @__PURE__ */ new Map();
function num(v) {
  if (typeof v !== "number") return v;
  let f = fmts.get(lang);
  if (!f) {
    f = new Intl.NumberFormat(localeOf(lang));
    fmts.set(lang, f);
  }
  return f.format(v);
}
const BLOCKED_BY_LANG = {
  pt: ["PUTA", "PUTO", "CARALHO", "MERDA", "FODA", "FODER", "CU", "BOSTA", "PORRA", "BUCETA", "PIRU", "VIADO", "CACETE", "CORNO", "MACACO"],
  es: ["PUTA", "PUTO", "MIERDA", "COJON", "COJONES", "CULO", "PENE", "POLLA", "JODER", "MARICA", "CARAJO", "PUTAS", "CAGAR", "ZORRA"],
  fr: ["PUTE", "MERDE", "CON", "CONNE", "BITE", "CUL", "SALOPE", "ENCULE", "PUTAIN", "CHIER", "FOUTRE", "NIQUE", "PD"],
  de: ["SCHEISSE", "ARSCH", "FICKEN", "FICK", "HURE", "WICHSER", "SCHWUL", "FOTZE", "SCHLAMPE", "PIMMEL", "KACKE", "PISSE", "NUTTE"],
  it: ["CAZZO", "MERDA", "PUTTANA", "STRONZO", "FIGA", "TROIA", "CULO", "SCOPARE", "PORCA", "MINCHIA", "FROCIO", "BORDELLO"],
  nl: ["KUT", "LUL", "KLOOTZAK", "HOER", "SHIT", "TERING", "TYFUS", "POEP", "PIK", "NEUKEN", "FLIKKER", "KANKER", "SLET"],
  pl: ["KURWA", "CHUJ", "DUPA", "PIERDOLIC", "SKURWYSYN", "CIPA", "SRAC", "JEBAC", "SUKA", "PEDAL", "SPIERDALAJ", "DZIWKA"],
  tr: ["SIKTIR", "ORSPU", "AMCIK", "PIC", "GOT", "YARRAK", "SIKMEK", "PEZEVENK", "AMINA", "SIKIM", "GAVAT", "IBNE", "KAHPE"],
  id: ["BANGSAT", "KONTOL", "MEMEK", "NGENTOT", "TAI", "SIALAN", "JANCOK", "PELACUR", "BAJINGAN", "BRENGSEK"]
};
export {
  BLOCKED_BY_LANG as B,
  CONFIG as C,
  localeOf as l,
  num as n,
  setLang as s,
  t
};
/* End of assets/i18n-B-axIuf9.js */
