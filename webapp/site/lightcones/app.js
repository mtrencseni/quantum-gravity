// A spacetime diagram of a black hole with light cones, and the path of an observer with a rocket.
// Units: r_s = 1 and c = 1. The time T is the one shown by clocks that fall freely from rest far away.
import { $, palette, canvas2d, fit, num, start } from "../toy.js";

Shell.init({ root: "../", active: "lightcones", title: "Falling into a black hole", subtitle: "light cones, the horizon and the path of an observer with a rocket" });

const RSC = 9.8504e-6;                 // r_s / c for one solar mass, in seconds
const fall = (r) => 1 / Math.sqrt(r);  // speed of the freely falling clocks, toward smaller r
// The path of an observer who moves with the speed beta relative to the freely falling clocks (positive: outward).
export function path(r0, T0, beta, rmax = 6, Tmax = 60) {
  const pts = [[r0, T0]], dT = 0.002, g = Math.sqrt(1 - beta * beta);
  let r = r0, T = T0, tau = 0, tauCross = r0 <= 1 ? 0 : null, end = "none";
  while (true) {
    const k1 = beta - fall(r), rm = Math.max(1e-6, r + 0.5 * dT * k1), k2 = beta - fall(rm);
    const rn = r + dT * k2;
    if (rn <= 0.002) { tau += g * dT * (r / (r - rn)); r = 0; T += dT; pts.push([0, T]); end = "singularity"; break; }
    if (tauCross === null && rn <= 1) tauCross = tau;
    r = rn; T += dT; tau += g * dT;
    if (pts.length < 40000 && Math.round(T / dT) % 10 === 0) pts.push([r, T]);
    if (r > rmax) { end = "escapes"; break; }
    if (T - T0 > Tmax) { end = "hovers"; break; }
  }
  return { pts, tau, tauCross, end };
}
const st = { r0: 3.2, T0: 0.4, beta: 0 };
let pal = {}, geo = null;
const view = canvas2d($("canvas"), $("view"), () => draw());

function wedge(ctx, X, Y, r, T, len, fill, stroke, lw) {
  const s = fall(r), e = [[-1 - s, 1], [1 - s, 1]].map(([a, b]) => { const n = Math.hypot(a, b); return [r + len * a / n, T + len * b / n]; });
  ctx.beginPath(); ctx.moveTo(X(r), Y(T)); ctx.lineTo(X(e[0][0]), Y(e[0][1])); ctx.lineTo(X(e[1][0]), Y(e[1][1])); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(X(e[0][0]), Y(e[0][1])); ctx.lineTo(X(r), Y(T)); ctx.lineTo(X(e[1][0]), Y(e[1][1])); ctx.stroke();
}

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const L = 60, R = W - 30, T = 96, B = H - 70, RMAX = 4.4, sc = (R - L) / RMAX, TMAX = (B - T) / sc;
  const X = (r) => L + r * sc, Y = (t) => B - t * sc;
  geo = { L, B, sc, RMAX, TMAX };
  ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
  ctx.fillStyle = pal.alt; ctx.fillRect(X(0), T, X(1) - X(0), B - T);
  const soft = pal.dark ? "rgba(230,150,70,0.16)" : "rgba(213,94,0,0.13)";
  for (let t = 0.3; t < TMAX; t += 1.25) for (const r of [0.12, 0.4, 0.7, 1, 1.45, 2.0, 2.7, 3.4, 4.1]) wedge(ctx, X, Y, r, t, 0.5, soft, pal.b, 1);
  ctx.strokeStyle = pal.a; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(X(1), T); ctx.lineTo(X(1), B); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = pal.text; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let y = B; y > T; y -= 6) { ctx.lineTo(X(0) + 1.5 + ((Math.round((B - y) / 6) % 2) ? 3 : 0), y); } ctx.stroke();
  const p = path(st.r0, st.T0, st.beta, RMAX + 0.3, TMAX + 2);
  ctx.strokeStyle = pal.warn; ctx.lineWidth = 3; ctx.beginPath();
  p.pts.forEach(([r, t], i) => { if (i) ctx.lineTo(X(r), Y(t)); else ctx.moveTo(X(r), Y(t)); }); ctx.stroke();
  const hard = pal.dark ? "rgba(255,120,60,0.30)" : "rgba(213,94,0,0.28)";
  let next = st.T0;
  for (const [r, t] of p.pts) if (t >= next && r > 0.02) { wedge(ctx, X, Y, r, t, 0.55, hard, pal.warn, 1.5); next = t + 0.9; }
  ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(X(st.r0), Y(st.T0), 6, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(L, T, R - L, B - T);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (let r = 0; r <= 4; r++) ctx.fillText(r === 0 ? "0" : r === 1 ? "r_s" : r + " r_s", X(r), B + 16);
  ctx.fillText("r", (L + R) / 2, B + 36);
  ctx.fillStyle = pal.a; ctx.fillText("horizon", X(1), T - 12);
  ctx.fillStyle = pal.dim; ctx.save(); ctx.translate(20, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText("time", 0, 0); ctx.restore();
  ctx.save(); ctx.translate(X(0) - 12, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText("singularity, r = 0", 0, 0); ctx.restore();
}

function updateOut() {
  const p = path(st.r0, st.T0, st.beta), row = (k, v) => "<tr><td>" + k + "</td><td>" + v + "</td></tr>";
  const us = (x) => num(x, 3) + " r_s/c = " + num(x * RSC * 1e6, 3) + " µs";
  let h = '<table class="ty-tab">' + row("Start", "r = " + num(st.r0, 3) + " r_s, " + (st.r0 > 1 ? "outside" : st.r0 === 1 ? "on the horizon" : "inside"));
  h += row("Speed against the free fall", (st.beta > 0 ? "+" : "") + num(st.beta, 2) + " c" + (st.beta === 0 ? " (free fall)" : st.beta > 0 ? " (outward)" : " (inward)"));
  if (p.end === "singularity") {
    h += row("Time on the observer's clock until r = 0", us(p.tau));
    if (st.r0 > 1) h += row("Of this, after crossing the horizon", us(p.tau - p.tauCross));
  }
  h += "</table>";
  if (p.end === "singularity" && st.r0 <= 1) h += '<div class="ty-verdict bad">The observer started inside the horizon and reaches r = 0, whatever the setting of the rocket. The longest possible time is π/2 r_s/c = 15 µs for one solar mass.</div>';
  else if (p.end === "singularity") h += '<div class="ty-verdict bad">The observer crosses the horizon and reaches r = 0. To stay outside from this start, the rocket has to give more than ' + num(1 / Math.sqrt(st.r0), 2) + " c against the free fall.</div>";
  else if (p.end === "escapes") h += '<div class="ty-verdict">The rocket is strong enough: the observer moves away from the black hole.</div>';
  else h += '<div class="ty-verdict">The observer stays outside for the whole time shown.</div>';
  $("out").innerHTML = h;
  $("val-b").textContent = (st.beta > 0 ? "+" : "") + st.beta.toFixed(2) + " c";
  $("legend").innerHTML = '<span style="color:' + pal.warn + '"><i></i>path of the observer</span><span style="color:' + pal.b + '"><i></i>light cones</span><span style="color:' + pal.a + '"><i class="dash"></i>horizon</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-b").value = st.beta; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.r0 = Math.max(0.05, Math.min(4.3, st.r0)); st.beta = Math.max(-0.99, Math.min(0.99, st.beta)); sync(); update(); }
$("rng-b").addEventListener("input", (e) => set({ beta: parseFloat(e.target.value) }));
$("btn-free").addEventListener("click", () => set({ beta: 0 }));
$("btn-out").addEventListener("click", () => set({ beta: 0.99 }));
$("btn-inw").addEventListener("click", () => set({ beta: -0.99 }));
$("btn-far").addEventListener("click", () => set({ r0: 3.2, T0: 0.4 }));
$("btn-near").addEventListener("click", () => set({ r0: 1.05, T0: 0.4 }));
$("btn-inside").addEventListener("click", () => set({ r0: 0.9, T0: 0.4 }));
$("canvas").addEventListener("pointerdown", (e) => {
  if (!geo) return;
  const b = $("canvas").getBoundingClientRect(), r = (e.clientX - b.left - geo.L) / geo.sc, t = (geo.B - (e.clientY - b.top)) / geo.sc;
  if (r > 0 && r < geo.RMAX && t >= 0 && t < geo.TMAX) set({ r0: r, T0: t });
});
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, path }; // for tests
