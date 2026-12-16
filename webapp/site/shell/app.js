// The argument for the entropy bound: a shell falls onto a system inside a sphere and the two form a black hole.
import { $, canvas2d, fit, num, big, frame, start } from "../toy.js";

Shell.init({ root: "../", active: "shell", title: "Shell and second law", subtitle: "why a system in a sphere has at most the entropy of a black hole" });

const G = 6.6743e-11, c = 299792458, hbar = 1.054571817e-34, kB = 1.380649e-23, LP2 = hbar * G / (c * c * c);
const R = Math.cbrt(3 / (4 * Math.PI));                       // radius of a sphere of 1 m^3, in m
export const M = R * c * c / (2 * G);                          // mass of the black hole whose horizon is the sphere, in kg
export const SBH = Math.PI * R * R / LP2;                      // its entropy, in k_B
export const LG_SBH = Math.log10(SBH);
// 1000 kg of water at 25 °C: standard molar entropy 69.95 J/(mol K), molar mass 18.015 g/mol
export const WATER = { m: 1000, S: (1000 / 0.018015) * 69.95 / kB };
// lgm, lgS, lgSh are the logarithms of m/M, S/S_BH and S_shell/S_BH
export const balance = (o) => {
  const lgBefore = Math.log10(Math.pow(10, o.lgS - o.lgSh) + 1) + o.lgSh;     // log of (S + S_shell)/S_BH
  return { lgBefore, decrease: lgBefore > 1e-12, lgFactor: lgBefore };
};
const st = { lgm: Math.log10(WATER.m / M), lgS: Math.log10(WATER.S) - LG_SBH, lgSh: -20, phase: 0 };
let pal = {}, timer = 0;
const view = canvas2d($("canvas"), $("view"), () => draw());

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal);
  const b = balance(st), done = st.phase >= 1;
  // the sphere, the system and the shell
  const cx = W / 2, cy = Math.max(170, H * 0.3), r0 = Math.min(80, H * 0.13), rs = r0 * (1.75 - 0.75 * st.phase);
  if (!done) {
    ctx.strokeStyle = pal.b; ctx.lineWidth = 9; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(cx, cy, rs, 0, 2 * Math.PI); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.lineWidth = 1; ctx.strokeStyle = pal.dim; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(cx, cy, r0, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = pal.a; ctx.beginPath(); ctx.arc(cx, cy, r0 * 0.5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = pal.text; ctx.textAlign = "center";
    ctx.fillText("system: mass m, entropy S", cx, cy + r0 * 1.75 + 22);
    ctx.fillStyle = pal.b; ctx.fillText("shell: mass M − m, entropy S_shell", cx, cy - r0 * 1.75 - 20);
    if (st.phase === 0) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; arrowIn(ctx, cx + Math.cos(a) * (rs - 10), cy + Math.sin(a) * (rs - 10), cx + Math.cos(a) * (r0 + 12), cy + Math.sin(a) * (r0 + 12), pal.b); }
  } else {
    ctx.fillStyle = pal.dark ? "#000" : "#111"; ctx.beginPath(); ctx.arc(cx, cy, r0, 0, 2 * Math.PI); ctx.fill();
    if (pal.dark) { ctx.strokeStyle = pal.dim; ctx.stroke(); }
    ctx.fillStyle = pal.text; ctx.textAlign = "center"; ctx.fillText("black hole: mass M, entropy S_BH", cx, cy + r0 + 22);
  }
  ctx.fillStyle = pal.dim; ctx.textAlign = "center"; ctx.fillText(done ? "its horizon is the sphere of radius 0.62 m" : "dashed: the sphere of radius 0.62 m", cx, cy + (done ? r0 : r0 * 1.75) + 40);
  // the bars, on a logarithmic scale of entropies in k_B
  const L = 170, Rr = W - 30, T = cy + r0 * 1.75 + 90, lo = 20, hi = 90, X = (v) => L + (Rr - L) * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo);
  const rows = [["system, S", st.lgS + LG_SBH, pal.a], ["shell, S_shell", st.lgSh + LG_SBH, pal.b], ["before: S + S_shell", b.lgBefore + LG_SBH, b.decrease ? pal.warn : pal.dim], ["after: black hole, S_BH", LG_SBH, pal.text]];
  const bh = Math.max(12, Math.min(22, (H - T - 70) / 4 - 10));
  if (H - T > 150) {
    ctx.strokeStyle = pal.border; ctx.fillStyle = pal.dim; ctx.textAlign = "center";
    const yb = T + 4 * (bh + 10);
    for (let v = lo; v <= hi; v += 20) { ctx.beginPath(); ctx.moveTo(X(v), T - 6); ctx.lineTo(X(v), yb); ctx.stroke(); ctx.fillText(big(v), X(v), yb + 12); }
    ctx.fillText("entropy, in units of k_B", (L + Rr) / 2, yb + 32);
    ctx.strokeStyle = pal.text; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(LG_SBH), T - 6); ctx.lineTo(X(LG_SBH), yb); ctx.stroke(); ctx.setLineDash([]);
    rows.forEach(([name, v, col], i) => {
      const y = T + i * (bh + 10);
      if (i === 3 && !done) ctx.globalAlpha = 0.35;
      ctx.fillStyle = col; ctx.fillRect(L, y, Math.max(2, X(v) - L), bh);
      ctx.fillStyle = pal.text; ctx.textAlign = "right"; ctx.fillText(name, L - 10, y + bh / 2);
      ctx.textAlign = "left"; ctx.fillText(big(v), X(v) + 8, y + bh / 2);
      ctx.globalAlpha = 1;
    });
  }
}
function arrowIn(ctx, x0, y0, x1, y1, col) {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 7 * ux + 3 * uy, y1 - 7 * uy - 3 * ux); ctx.lineTo(x1 - 7 * ux - 3 * uy, y1 - 7 * uy + 3 * ux); ctx.closePath(); ctx.fill();
}

function updateOut() {
  const b = balance(st), done = st.phase >= 1, row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  const m = Math.pow(10, st.lgm) * M;
  let h = '<table class="ty-tab">';
  h += row("Mass of the system, m", num(m, 3) + " kg") + row("Mass of the shell, M − m", num(M - m, 3) + " kg");
  h += row("Entropy of the system, S", big(st.lgS + LG_SBH) + " k_B") + row("Entropy of the shell, S_shell", big(st.lgSh + LG_SBH) + " k_B");
  h += row("Before: S + S_shell", big(b.lgBefore + LG_SBH) + " k_B") + row("After: S_BH", big(LG_SBH) + " k_B") + "</table>";
  if (b.decrease) h += '<div class="ty-verdict bad">' + (done ? "The entropy has decreased" : "The entropy would decrease") + " by the factor " + big(b.lgFactor) + ". The second law forbids this, " + (st.lgS > 0 ? "so a system with this entropy cannot fit inside the sphere." : "so this system and this shell cannot occur together. The system alone is below the limit.") + "</div>";
  else h += '<div class="ty-verdict">' + (done ? "The entropy has grown" : "The entropy would grow") + " by the factor " + big(-b.lgFactor) + ". The second law allows this. " + (st.lgS < -10 ? "Ordinary matter is far below the limit." : "") + "</div>";
  $("out").innerHTML = h;
  $("val-m").textContent = num(m, 2) + " kg"; $("val-s").textContent = big(st.lgS + LG_SBH) + " k_B"; $("val-sh").textContent = big(st.lgSh + LG_SBH) + " k_B";
  fit($("side"), $("col"));
}
function sync() { $("rng-m").value = st.lgm; $("rng-s").value = st.lgS; $("rng-sh").value = st.lgSh; }
function update() { draw(); updateOut(); }
function set(o) {
  if (!("phase" in o)) { cancelAnimationFrame(timer); st.phase = 0; }
  Object.assign(st, o);
  st.lgm = Math.max(-30, Math.min(-0.01, st.lgm)); st.lgS = Math.max(-45, Math.min(3, st.lgS)); st.lgSh = Math.max(-45, Math.min(0, st.lgSh));
  sync(); update();
}
function drop() {
  cancelAnimationFrame(timer);
  const t0 = performance.now();
  const tick = (t) => { const p = Math.min(1, (t - t0) / 1400); set({ phase: p }); if (p < 1) timer = requestAnimationFrame(tick); };
  timer = requestAnimationFrame(tick);
}
$("rng-m").addEventListener("input", (e) => set({ lgm: parseFloat(e.target.value) }));
$("rng-s").addEventListener("input", (e) => set({ lgS: parseFloat(e.target.value) }));
$("rng-sh").addEventListener("input", (e) => set({ lgSh: parseFloat(e.target.value) }));
$("btn-drop").addEventListener("click", drop);
$("btn-reset").addEventListener("click", () => set({}));
$("btn-water").addEventListener("click", () => set({ lgm: Math.log10(WATER.m / M), lgS: Math.log10(WATER.S) - LG_SBH, lgSh: -20 }));
$("btn-bound").addEventListener("click", () => set({ lgm: -0.3, lgS: Math.log10(0.5), lgSh: -0.5 }));
$("btn-over").addEventListener("click", () => set({ lgm: -0.3, lgS: 1, lgSh: -20 }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, balance, M, SBH, WATER }; // for tests
