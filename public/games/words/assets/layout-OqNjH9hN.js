import { e as el, m as motion, c as clamp, s as stage, r as round, p as portrait, a as paintMarks, b as placeCursor } from "./game-B4ER041r.js";
const LAYOUT = { land: { minW: 900, minH: 600, short: 720 }, port: { minW: 340, minH: 640 } };
function layout() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const port = vw / vh < 0.82;
  const min = port ? LAYOUT.port : LAYOUT.land;
  const grow = port ? 1 : Math.max(1, Math.min(1.3, vw / 1150, vh / 760));
  const z = Math.min(grow, vw / min.minW, vh / min.minH);
  el.viewport.style.width = `${vw / z}px`;
  el.viewport.style.height = `${vh / z}px`;
  el.viewport.style.transform = z !== 1 ? `scale(${z.toFixed(4)})` : "";
  document.documentElement.style.setProperty("--s", z.toFixed(4));
  document.body.dataset.orient = port ? "port" : "land";
  document.body.classList.toggle("is-short", !port && vh / z < LAYOUT.land.short);
  if (stage) stage.uiScale = z;
  sizeBoard();
}
function sizeBoard() {
  const p = round?.current;
  if (!p) return;
  const W = el.play.clientWidth, H = el.play.clientHeight;
  if (!W || !H) return;
  const sheetPad = portrait() ? 16 : 24;
  const gap = parseFloat(getComputedStyle(el.play).rowGap) || 16;
  const room = Math.min(W - sheetPad - 4, H - el.wordList.offsetHeight - 2 * gap - 16 - sheetPad, 620);
  const cs = Math.max(16, Math.floor(room / p.size));
  el.board.style.setProperty("--n", String(p.size));
  el.board.style.setProperty("--bs", `${cs * p.size}px`);
  el.play.style.setProperty("--board-size", `${cs * p.size}px`);
  paintMarks();
  placeCursor();
}
window.addEventListener("resize", layout);
function lean(x, y) {
  const on = motion() && ["boot", "menu", "categories", "campaign"].includes(document.body.dataset.screen ?? "");
  const root = document.documentElement.style;
  root.setProperty("--px", on ? clamp(x, -1, 1).toFixed(3) : "0");
  root.setProperty("--py", on ? clamp(y, -1, 1).toFixed(3) : "0");
}
window.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") lean(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
});
window.addEventListener("deviceorientation", (e) => {
  if (e.gamma !== null && e.beta !== null) lean(e.gamma / 25, (e.beta - 45) / 25);
});
export {
  lean as a,
  layout as l,
  sizeBoard as s
};
/* End of assets/layout-OqNjH9hN.js */
