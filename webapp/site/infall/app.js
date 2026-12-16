// An observer falls freely into a black hole and sends flashes of light; a distant observer receives them.
// Units: r_s = 1 and c = 1. The time T is the one shown by clocks that fall freely from rest far away,
// which is also the time on the clock of the falling observer.
import { $, palette, canvas2d, fit, num, start } from "../toy.js";

Shell.init({ root: "../", active: "infall", title: "Falling in, seen from far away", subtitle: "flashes of light from a falling observer" });

const R0 = 6, ROBS = 8, TMAX = 36;
export const TAUH = (Math.pow(R0, 1.5) - 1) / 1.5, TAUS = Math.pow(R0, 1.5) / 1.5;      // clock readings at the horizon and at r = 0
export const rOf = (tau) => Math.pow(Math.max(0, Math.pow(R0, 1.5) - 1.5 * tau), 2 / 3);  // free fall from rest far away
const F = (r) => r + 2 * Math.sqrt(r) + 2 * Math.log(Math.abs(Math.sqrt(r) - 1));         // T along an outgoing light ray, up to a constant
export function flash(tau) {
  const re = rOf(tau);
  if (re > 1) return { tau, re, out: true, arrive: tau + F(ROBS) - F(re), freq: 1 - 1 / Math.sqrt(re) };
  return { tau, re, out: false, arrive: Infinity, freq: 0, end: tau - F(re) };
}
export const flashes = (tau, dt) => { const o = []; for (let k = 1; k * dt <= tau + 1e-9; k++) o.push(flash(k * dt)); return o; };
const st = { tau: 6, dt: 1, playing: false };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const L = 60, R = W - 150, T = 96, B = H - 70, X = (r) => L + (R - L) * r / (ROBS + 0.6), Y = (t) => B - (B - T) * t / TMAX;
  ctx.save(); ctx.beginPath(); ctx.rect(L, T, W - L, B - T); ctx.clip();
  ctx.fillStyle = pal.alt; ctx.fillRect(X(0), T, X(1) - X(0), B - T);
  ctx.strokeStyle = pal.a; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(X(1), T); ctx.lineTo(X(1), B); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = pal.text; ctx.lineWidth = 2.5; ctx.beginPath(); for (let y = B; y > T; y -= 6) ctx.lineTo(X(0) + 1.5 + ((Math.round((B - y) / 6) % 2) ? 3 : 0), y); ctx.stroke();
  ctx.strokeStyle = pal.dim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(ROBS), T); ctx.lineTo(X(ROBS), B); ctx.stroke();
  // flashes
  for (const f of flashes(st.tau, st.dt)) {
    ctx.strokeStyle = f.out ? pal.warn : pal.b; ctx.globalAlpha = f.out ? 0.35 + 0.65 * f.freq / (1 - 1 / Math.sqrt(R0)) : 0.8; ctx.lineWidth = 1.5; ctx.beginPath();
    const r1 = f.out ? ROBS : 0, n = 80;
    for (let i = 0; i <= n; i++) { const r = f.re + (r1 - f.re) * i / n, t = f.tau + F(Math.max(1e-9, r)) - F(f.re); if (i) ctx.lineTo(X(r), Y(t)); else ctx.moveTo(X(r), Y(t)); }
    ctx.stroke(); ctx.globalAlpha = 1;
    if (f.out && f.arrive < TMAX) { ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(X(ROBS), Y(f.arrive), 3.5, 0, 2 * Math.PI); ctx.fill(); }
    ctx.fillStyle = f.out ? pal.warn : pal.b; ctx.beginPath(); ctx.arc(X(f.re), Y(f.tau), 3, 0, 2 * Math.PI); ctx.fill();
  }
  // the falling observer
  ctx.strokeStyle = pal.faint; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i <= 300; i++) { const t = TAUS * i / 300; if (i) ctx.lineTo(X(rOf(t)), Y(t)); else ctx.moveTo(X(rOf(t)), Y(t)); } ctx.stroke();
  ctx.strokeStyle = pal.text; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= 300; i++) { const t = st.tau * i / 300; if (i) ctx.lineTo(X(rOf(t)), Y(t)); else ctx.moveTo(X(rOf(t)), Y(t)); } ctx.stroke();
  ctx.fillStyle = pal.text; ctx.beginPath(); ctx.arc(X(rOf(st.tau)), Y(st.tau), 6, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(L, T, X(ROBS + 0.6) - L, B - T);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (const r of [0, 1, 2, 4, 6]) ctx.fillText(r === 0 ? "0" : r === 1 ? "r_s" : r + " r_s", X(r), B + 16);
  ctx.fillText("r", (L + X(ROBS)) / 2, B + 36);
  ctx.fillStyle = pal.a; ctx.fillText("horizon", X(1), T - 12);
  ctx.fillStyle = pal.dim; ctx.fillText("distant observer", X(ROBS), T - 12);
  ctx.save(); ctx.translate(20, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText("time", 0, 0); ctx.restore();
  ctx.textAlign = "left"; ctx.fillText("flashes arrive", X(ROBS) + 28, T + 14); ctx.fillText("later and later", X(ROBS) + 28, T + 30);
}

function updateOut() {
  const fl = flashes(st.tau, st.dt), sent = fl.length, got = fl.filter((f) => f.out).length;
  let h = '<table class="ty-tab"><tr><th>flash</th><th>sent at</th><th>from r =</th><th>arrives at</th><th>frequency</th></tr>';
  const show = fl.slice(-7);
  for (const f of show) h += "<tr><td>" + Math.round(f.tau / st.dt) + "</td><td>" + num(f.tau, 3) + "</td><td>" + num(f.re, 3) + " r_s</td><td>" + (f.out ? num(f.arrive, 3) : "never") + "</td><td>" + (f.out ? num(100 * f.freq, 2) + " %" : "–") + "</td></tr>";
  h += "</table>";
  if (st.tau < TAUH) h += '<div class="ty-verdict">The observer is outside, at r = ' + num(rOf(st.tau), 3) + " r_s. All " + sent + " flashes so far will arrive. The horizon is crossed at " + num(TAUH, 3) + " on the falling clock.</div>";
  else h += '<div class="ty-verdict bad">The observer has crossed the horizon, at ' + num(TAUH, 3) + " on their own clock, and reaches r = 0 at " + num(TAUS, 3) + ". Of " + sent + " flashes, " + got + " arrive far away." + (sent > got ? " The others (blue) end at r = 0." : " No flash was sent inside the horizon.") + "</div>";
  $("out").innerHTML = h;
  $("val-tau").textContent = num(st.tau, 3) + " r_s/c"; $("val-dt").textContent = st.dt + " r_s/c";
  $("btn-play").textContent = st.playing ? "Pause" : "Play";
  $("legend").innerHTML = '<span style="color:' + pal.text + '"><i></i>falling observer</span><span style="color:' + pal.warn + '"><i></i>flash that arrives</span><span style="color:' + pal.b + '"><i></i>flash sent inside</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-tau").value = st.tau; $("rng-dt").value = st.dt; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.tau = Math.max(0, Math.min(TAUS - 0.005, st.tau)); sync(); update(); }
let last = 0;
function tick(ts) {
  if (!st.playing) return;
  const d = last ? (ts - last) / 1000 : 0; last = ts;
  if (st.tau >= TAUS - 0.01) { set({ playing: false }); return; }
  set({ tau: st.tau + d * 1.0 });
  requestAnimationFrame(tick);
}
$("rng-tau").addEventListener("input", (e) => set({ tau: parseFloat(e.target.value), playing: false }));
$("rng-dt").addEventListener("input", (e) => set({ dt: parseFloat(e.target.value) }));
$("btn-play").addEventListener("click", () => { const p = !st.playing; if (p && st.tau >= TAUS - 0.02) st.tau = 0; set({ playing: p }); last = 0; if (p) requestAnimationFrame(tick); });
$("btn-reset").addEventListener("click", () => set({ tau: 0, playing: false }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, flash, flashes, rOf, TAUH, TAUS }; // for tests
