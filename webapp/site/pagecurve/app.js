// Mass, temperature and entropies during the evaporation of a black hole, with Hawking's curve and the Page curve.
import { $, palette, canvas2d, fit, num, start } from "../toy.js";

Shell.init({ root: "../", active: "pagecurve", title: "Evaporation and the Page curve", subtitle: "the entropy of the radiation of a black hole" });

// x is the time divided by the evaporation time. All quantities are relative to their initial values.
export const evap = (x) => {
  const m = Math.cbrt(1 - x), sbh = m * m, hawking = 1 - sbh;
  return { m, temp: 1 / m, sbh, hawking, page: Math.min(hawking, sbh) };
};
const XPAGE = 1 - Math.pow(2, -1.5);
const st = { x: 0.3 };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const L = 70, R = W - 150, T = 110, B = H - 90;
  const X = (x) => L + (R - L) * x, Y = (v) => B - (B - T) * v;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(L, T, R - L, B - T);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  ctx.fillText("formation", X(0), B + 16); ctx.fillText("end of the evaporation", X(1), B + 16); ctx.fillText("time", (L + R) / 2, B + 36);
  ctx.textAlign = "right"; ctx.fillText("0", L - 8, Y(0)); ctx.fillText("S₀", L - 8, Y(1)); ctx.fillText("S₀/2", L - 8, Y(0.5));
  ctx.save(); ctx.translate(18, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("entropy", 0, 0); ctx.restore();
  const curve = (key, color, dash, width) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
    for (let i = 0; i <= 400; i++) { const x = i / 400, v = evap(x)[key]; if (i) ctx.lineTo(X(x), Y(v)); else ctx.moveTo(X(x), Y(v)); }
    ctx.stroke(); ctx.setLineDash([]);
  };
  curve("sbh", pal.dim, [], 1.5); curve("hawking", pal.b, [6, 5], 2); curve("page", pal.a, [], 3);
  ctx.strokeStyle = pal.faint; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(XPAGE), T); ctx.lineTo(X(XPAGE), B); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center"; ctx.fillText("Page time", X(XPAGE), T - 12);
  const e = evap(st.x);
  ctx.strokeStyle = pal.warn; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(st.x), T); ctx.lineTo(X(st.x), B); ctx.stroke();
  for (const [v, col] of [[e.sbh, pal.dim], [e.hawking, pal.b], [e.page, pal.a]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(st.x), Y(v), 5, 0, 2 * Math.PI); ctx.fill(); }
  ctx.textAlign = "left"; ctx.fillStyle = pal.dim; ctx.fillText("black hole", X(1) + 8, Y(0.08));
  ctx.fillStyle = pal.b; ctx.fillText("radiation, Hawking", X(1) + 8, Y(1)); ctx.fillStyle = pal.a; ctx.fillText("radiation, Page", X(1) + 8, Y(0));
  // the black hole itself: the radius is proportional to the mass
  const cx = R + 75, cy = T + (B - T) * 0.45, r0 = 46;
  ctx.strokeStyle = pal.faint; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, r0, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = pal.dark ? "#000" : "#111"; ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, r0 * e.m), 0, 2 * Math.PI); ctx.fill();
  if (pal.dark) { ctx.strokeStyle = pal.dim; ctx.stroke(); }
  ctx.fillStyle = pal.dim; ctx.textAlign = "center"; ctx.fillText("size now", cx, cy + r0 + 16);
}

function updateOut() {
  const e = evap(st.x), row = (k, v) => "<tr><td>" + k + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Time, of the evaporation time", num(100 * st.x, 3) + " %") + row("Mass, of the initial mass", num(100 * e.m, 3) + " %");
  h += row("Temperature, of the initial one", num(e.temp, 3) + " times") + row("Entropy of the black hole", num(e.sbh, 3) + " S₀");
  h += row("Entropy of the radiation, Hawking", num(e.hawking, 3) + " S₀") + row("Entropy of the radiation, Page", num(e.page, 3) + " S₀") + "</table>";
  if (Math.abs(st.x - XPAGE) < 1e-3) h += '<div class="ty-verdict">At the Page time the two curves meet at half of the initial entropy.</div>';
  else if (st.x < XPAGE) h += '<div class="ty-verdict">Before the Page time the two curves agree. The radiation is entangled with the black hole.</div>';
  else h += '<div class="ty-verdict bad">After the Page time Hawking\'s curve is above the entropy of the black hole that is left. If the evaporation is unitary and the black hole is a typical quantum system, the radiation follows the Page curve: the later quanta are entangled with the earlier ones.</div>';
  $("out").innerHTML = h;
  $("val-t").textContent = num(100 * st.x, 3) + " %";
  fit($("side"), $("col"));
}
function sync() { $("rng-t").value = st.x; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.x = Math.max(0, Math.min(0.999, st.x)); sync(); update(); }
$("rng-t").addEventListener("input", (e) => set({ x: parseFloat(e.target.value) }));
$("btn-start").addEventListener("click", () => set({ x: 0 }));
$("btn-page").addEventListener("click", () => set({ x: XPAGE }));
$("btn-late").addEventListener("click", () => set({ x: 0.95 }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, evap, XPAGE }; // for tests
