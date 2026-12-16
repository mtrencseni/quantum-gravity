// Two masses, each in a superposition of two positions, entangled through their Newtonian potential energy.
import { $, palette, canvas2d, fit, num, sci, arrow, start } from "../toy.js";
import { G, HBAR, PROPOSAL, phases } from "./physics.js";

Shell.init({ root: "../", active: "entangle", title: "Entanglement through gravity", subtitle: "four amplitudes that turn at different rates" });

const st = { m: 1e-14, d: 450, dx: 250, tau: 2.5, t: 2.5 };   // d and dx in micrometers
let pal = {}, anim = 0;
const res = () => phases({ m: st.m, d: st.d * 1e-6, dx: st.dx * 1e-6, tau: st.t });
const view = canvas2d($("canvas"), $("view"), () => draw());
const KEYS = ["LL", "LR", "RL", "RR"];

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  const r = res(), col = { LL: pal.text, RR: pal.text, LR: pal.a, RL: pal.b };
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "center";
  // ---- the two masses, to scale along the horizontal direction
  const gy = Math.max(200, H * 0.3), sc = 0.9 * W / 1850, cx = W / 2, X = (um) => cx + um * sc;
  const pos = { L1: -st.d / 2 - st.dx / 2, R1: -st.d / 2 + st.dx / 2, L2: st.d / 2 - st.dx / 2, R2: st.d / 2 + st.dx / 2 };
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-950), gy); ctx.lineTo(X(950), gy); ctx.stroke();
  const arc = (a, b, up, color, label) => {
    const xa = X(pos[a]), xb = X(pos[b]), h = Math.min(70, 14 + Math.abs(xb - xa) * 0.16) * (up ? -1 : 1);
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xa, gy + (up ? -13 : 13));
    ctx.quadraticCurveTo((xa + xb) / 2, gy + 2 * h, xb, gy + (up ? -13 : 13)); ctx.stroke();
    ctx.fillStyle = color; ctx.fillText(label, (xa + xb) / 2, gy + h + (up ? -11 : 11));
  };
  arc("L1", "R2", true, pal.a, "LR: " + (st.d + st.dx).toFixed(0) + " µm");
  arc("R1", "L2", false, pal.b, "RL: " + (st.d - st.dx).toFixed(0) + " µm");
  ctx.fillStyle = pal.dim; ctx.fillText("LL and RR: " + st.d.toFixed(0) + " µm, the distance d of the centers", cx, gy + 96);
  for (const [k, lab] of [["L1", "L"], ["R1", "R"], ["L2", "L"], ["R2", "R"]]) {
    ctx.beginPath(); ctx.arc(X(pos[k]), gy, 12, 0, 2 * Math.PI); ctx.fillStyle = pal.alt; ctx.fill();
    ctx.strokeStyle = pal.text; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = pal.text; ctx.fillText(lab, X(pos[k]), gy + 0.5);
  }
  ctx.fillStyle = pal.dim;
  ctx.fillText("mass 1", X(-st.d / 2), gy - 96); ctx.fillText("mass 2", X(st.d / 2), gy - 96);
  // ---- the four amplitudes and the angle that measures the entanglement
  const dy = Math.min(H - 120, gy + 270), R = Math.max(6, Math.min(60, (W - 60) / 13)), gap = (W - 40) / 5;
  const dial = (i, label, ang, color, sub) => {
    const x = 20 + gap * (i + 0.5);
    ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, dy, R, 0, 2 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - R - 4, dy); ctx.lineTo(x + R + 4, dy); ctx.moveTo(x, dy - R - 4); ctx.lineTo(x, dy + R + 4); ctx.stroke();
    arrow(ctx, x, dy, x + R * Math.cos(ang), dy - R * Math.sin(ang), color, 2.75, 9);
    ctx.fillStyle = color; ctx.font = "600 13px Inter, sans-serif"; ctx.fillText(label, x, dy - R - 18);
    ctx.font = "12px Inter, sans-serif"; ctx.fillStyle = pal.dim; ctx.fillText(sub, x, dy + R + 18);
  };
  KEYS.forEach((k, i) => dial(i, k, r.ph[k], col[k], "φ = " + num(r.ph[k]) + " rad"));
  dial(4, "Δφ", r.dphi, pal.accent, "Δφ = " + num(r.dphi) + " rad");
  ctx.fillStyle = pal.dim; ctx.fillText("mass 1 at the first letter, mass 2 at the second", 20 + gap * 2, dy + R + 40);
}

function updateOut() {
  const r = res(), amu = st.m / 1.6605e-27;
  const meter = (label, v) => '<div class="ty-meter"><span>' + label + '</span><div class="bar"><i style="width:' + (100 * v).toFixed(1) + '%"></i></div><span>' + v.toFixed(3) + "</span></div>";
  let h = meter("entanglement |sin(Δφ/2)|", r.C) + meter("interference of one mass", r.vis) +
    '<dl class="ty-kv"><dt>Δφ</dt><dd>' + num(r.dphi) + " rad" + (r.dphi > 2 * Math.PI ? " = " + num(r.dphi / (2 * Math.PI)) + " turns" : "") + "</dd>" +
    "<dt>G m²/ħ</dt><dd>" + sci(G * st.m * st.m / HBAR, 2) + " m/s</dd>" +
    "<dt>largest energy G m²/r</dt><dd>" + sci(r.energy, 1) + " J</dd>" +
    "<dt>mass</dt><dd>" + sci(st.m, 2) + " kg = " + sci(amu, 1) + " atomic mass units</dd></dl>";
  if (st.d - st.dx < 200) h += '<div class="ty-note warn">The closest positions are less than 200 µm apart. This is closer than the 200 µm of the proposal. Electromagnetic forces between neutral bodies can then be stronger than gravity. This page computes only gravity.</div>';
  $("out").innerHTML = h;
  $("tnow").textContent = "after " + st.t.toFixed(2) + " s";
  $("val-m").textContent = sci(st.m, 1) + " kg"; $("val-d").textContent = st.d.toFixed(0) + " µm";
  $("val-dx").textContent = st.dx.toFixed(0) + " µm"; $("val-tau").textContent = st.tau.toFixed(2) + " s";
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>LR, the largest distance</span><span style="color:' + pal.b + '"><i></i>RL, the smallest distance</span><span style="color:' + pal.accent + '"><i></i>Δφ</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-m").value = Math.log10(st.m); $("rng-d").value = st.d; $("rng-dx").value = st.dx; $("rng-tau").value = st.tau; }
function update() { draw(); updateOut(); }
function set(o) {
  cancelAnimationFrame(anim); anim = 0;
  Object.assign(st, o);
  st.d = Math.max(300, Math.min(1000, st.d)); st.dx = Math.max(50, Math.min(st.d - 50, st.dx)); st.tau = Math.max(0, Math.min(10, st.tau));
  if (o.t === undefined) st.t = st.tau;
  sync(); update();
}
function play() {
  cancelAnimationFrame(anim);
  const t0 = performance.now();
  const step = (now) => {
    const f = Math.min(1, (now - t0) / 3500);
    st.t = st.tau * f; update();
    anim = f < 1 ? requestAnimationFrame(step) : 0;
  };
  anim = requestAnimationFrame(step);
}
$("rng-m").addEventListener("input", (e) => set({ m: parseFloat(Math.pow(10, parseFloat(e.target.value)).toPrecision(3)) }));
$("rng-d").addEventListener("input", (e) => set({ d: parseFloat(e.target.value) }));
$("rng-dx").addEventListener("input", (e) => set({ dx: parseFloat(e.target.value) }));
$("rng-tau").addEventListener("input", (e) => set({ tau: parseFloat(e.target.value) }));
$("btn-prop").addEventListener("click", () => set({ m: PROPOSAL.m, d: PROPOSAL.d * 1e6, dx: PROPOSAL.dx * 1e6, tau: PROPOSAL.tau }));
$("btn-play").addEventListener("click", play);
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, res, phases, play }; // for tests
