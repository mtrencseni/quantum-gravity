// The interior of a black hole at one moment (one value of r): a tube with a spherical cross-section.
import { $, palette, canvas2d, fit, num, start } from "../toy.js";

Shell.init({ root: "../", active: "tube", title: "Interior of a black hole", subtitle: "a tube that gets thinner and longer" });

const c = 299792458, RS = 2953.25, YEAR = 3.15576e7, VSUN = 1.4120e27;   // r_s of one solar mass in m, volume of the Sun in m^3
export const stretch = (x) => Math.sqrt(1 / x - 1);                       // length along the tube per unit of c t, at r = x r_s
export const shape = (x) => x * x * stretch(x);                           // volume per unit, without constant factors
export const volume = (x, years) => 4 * Math.PI * RS * RS * shape(x) * c * years * YEAR;
const st = { x: 0.75, logAge: 6 };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());
const plot = canvas2d($("plot"), $("plot"), () => drawPlot());
const age = (lg) => { const y = Math.pow(10, lg); return y >= 1 ? num(y, 2) + " years" : num(y * 365.25, 2) + " days"; };

function tubeShape(ctx, x0, x1, cy, h, fill, stroke) {
  const e = Math.max(2, 0.3 * h);
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x0, cy - h); ctx.lineTo(x1, cy - h); ctx.ellipse(x1, cy, e, h, 0, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x0, cy + h); ctx.ellipse(x0, cy, e, h, 0, Math.PI / 2, -Math.PI / 2, false); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x0, cy, e, h, 0, 0, 2 * Math.PI); ctx.stroke();
}

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const L = 60, R = W - 60, cy = H * 0.5, hmax = Math.min(120, H * 0.2);
  // the length on the screen follows the stretch factor and, weakly, the age, so that both sliders are visible
  const ageF = 0.35 + 0.65 * (st.logAge + 3) / 13, len = Math.min(R - L, (R - L) * 0.42 * stretch(st.x) * ageF + 30), h = Math.max(1.5, hmax * st.x);
  const x0 = (L + R) / 2 - len / 2, x1 = x0 + len;
  tubeShape(ctx, x0, x1, cy, h, pal.alt, pal.dim);
  const xc = x0 + len * 0.5, e = Math.max(2, 0.3 * h), pink = "#CC3DA4";
  ctx.fillStyle = pal.dark ? "rgba(204,61,164,0.35)" : "rgba(204,61,164,0.2)"; ctx.strokeStyle = pink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(xc, cy, e, h, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  const GREEN = "#009E73", ORANGE = "#D55E00";
  ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(x0 + len * 0.18, cy, 5, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(x0 + len * 0.82, cy, 5, 0, 2 * Math.PI); ctx.fill();
  // the cross-section as a sphere
  const sy = cy - hmax - 80, sr = Math.max(3, 40 * st.x);
  ctx.fillStyle = pal.dark ? "rgba(204,61,164,0.35)" : "rgba(204,61,164,0.2)"; ctx.beginPath(); ctx.arc(xc, sy, sr, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(xc, sy, sr, sr * 0.3, 0, 0, 2 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xc, sy + sr + 4); ctx.lineTo(xc, cy - h - 4); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = pal.text; ctx.textAlign = "center"; ctx.fillText("the cross-section is a sphere", xc, sy - sr - 30); ctx.fillText("of radius r = " + num(st.x, 2) + " r_s", xc, sy - sr - 14);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  ctx.fillText("position along the tube, t", (L + R) / 2, cy + hmax + 46);
  ctx.strokeStyle = pal.faint; ctx.beginPath(); ctx.moveTo(L, cy + hmax + 28); ctx.lineTo(R, cy + hmax + 28); ctx.stroke();
  ctx.fillStyle = GREEN; ctx.textAlign = "right"; ctx.fillText("one place", x0 + len * 0.18 + 8, cy + hmax + 12);
  ctx.fillStyle = ORANGE; ctx.textAlign = "left"; ctx.fillText("another place", x0 + len * 0.82 - 8, cy + hmax + 12);
}

function drawPlot() {
  const { ctx, W, H } = plot;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.font = "11px Inter, sans-serif"; ctx.textBaseline = "middle";
  const L = 14, R = W - 14, T = 12, B = H - 22, vmax = shape(0.75) * 1.08;
  const X = (x) => L + (R - L) * x, Y = (v) => B - (B - T) * v / vmax;
  ctx.strokeStyle = pal.border; ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(R, B); ctx.stroke();
  ctx.strokeStyle = pal.b; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 1; i < 200; i++) { const x = i / 200; if (i > 1) ctx.lineTo(X(x), Y(shape(x))); else ctx.moveTo(X(x), Y(shape(x))); } ctx.stroke();
  ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(X(st.x), Y(shape(st.x)), 5, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = pal.dim; ctx.textAlign = "left"; ctx.fillText("r = 0", L, B + 12); ctx.textAlign = "right"; ctx.fillText("horizon, r = r_s", R, B + 12);
  ctx.textAlign = "center"; ctx.fillText("¾ r_s", X(0.75), B + 12);
}

function updateOut() {
  const years = Math.pow(10, st.logAge), V = volume(st.x, years), row = (k, v) => "<tr><td>" + k + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">' + row("Radius of the cross-section", num(st.x * RS, 3) + " m") + row("Stretch of lengths along the tube", num(stretch(st.x), 3) + " times");
  h += row("Length of the tube", num(stretch(st.x) * c * years * YEAR, 3) + " m") + row("Volume", num(V, 3) + " m³") + row("Volume, in volumes of the Sun", num(V / VSUN, 3)) + "</table>";
  h += '<div class="ty-verdict">Seen from outside, the black hole is a sphere of radius 2.95 km at every age.</div>';
  $("out").innerHTML = h;
  $("val-r").textContent = st.x.toFixed(2); $("val-a").textContent = age(st.logAge);
  fit($("side"), $("col"));
}
function sync() { $("rng-r").value = st.x; $("rng-a").value = st.logAge; }
function update() { draw(); drawPlot(); updateOut(); }
function set(o) { Object.assign(st, o); st.x = Math.max(0.02, Math.min(0.98, st.x)); sync(); update(); }
$("rng-r").addEventListener("input", (e) => set({ x: parseFloat(e.target.value) }));
$("rng-a").addEventListener("input", (e) => set({ logAge: parseFloat(e.target.value) }));
$("btn-max").addEventListener("click", () => set({ x: 0.75 }));
$("btn-young").addEventListener("click", () => set({ logAge: -2 }));
$("btn-old").addEventListener("click", () => set({ logAge: Math.log10(1.38e10) }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, stretch, shape, volume }; // for tests
