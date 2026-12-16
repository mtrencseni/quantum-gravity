// Sum over paths: one arrow per path of a free particle from A to B, added tip to tail.
import { $, palette, canvas2d, fit, num, arrow, start } from "../toy.js";

Shell.init({ root: "../", active: "pathsum", title: "Sum over paths", subtitle: "one arrow for every path" });

const CMAX = 1.5;
const st = { hbar: 0.25, w: CMAX, c: 0.5 };
let pal = {};
// Angle of the arrow of the path with the bump c, relative to the straight path. Units: mass = travel time = 1.
const angle = (c, hbar) => Math.PI * Math.PI * c * c / (4 * hbar);
// The paths are spaced so closely that neighboring arrows never differ by more than about 70 degrees.
function grid(hbar) {
  const dc = 0.8 * 2 * hbar / (Math.PI * CMAX), n = Math.max(40, Math.ceil(CMAX / dc));
  return { n, dc: CMAX / n };
}
function sum(hbar, w) {
  const { n, dc } = grid(hbar), pts = [[0, 0]];
  let x = 0, y = 0, count = 0;
  for (let i = -n; i <= n; i++) {
    const c = i * dc;
    if (Math.abs(c) > w + 1e-9) continue;
    const a = angle(c, hbar);
    x += Math.cos(a); y += Math.sin(a); count++;
    pts.push([x, y, c]);
  }
  return { pts, count, x, y, mag: Math.hypot(x, y), total: 2 * n + 1, dc };
}
const view = canvas2d($("canvas"), $("view"), () => draw());

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  // ---- left: the paths, with time running upward
  const LW = W * 0.42, top = 135, bot = H - 95, sx = (LW - 40) / (2 * CMAX + 1.2), cx = LW / 2;
  const X = (x) => cx + x * sx, T = (t) => bot - t * (bot - top);
  const path = (c, color, width, alpha) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = alpha; ctx.beginPath();
    for (let k = 0; k <= 60; k++) { const t = k / 60, x = -0.3 + 0.6 * t + c * Math.sin(Math.PI * t); if (k) ctx.lineTo(X(x), T(t)); else ctx.moveTo(X(x), T(t)); }
    ctx.stroke(); ctx.globalAlpha = 1;
  };
  for (let i = -15; i <= 15; i++) { const c = i * 0.1; path(c, pal.dim, 1, Math.abs(c) <= st.w + 1e-9 ? 0.45 : 0.12); }
  path(0, pal.accent, 2.5, 1);
  path(st.c, pal.a, 2.5, 1);
  ctx.fillStyle = pal.text;
  ctx.beginPath(); ctx.arc(X(-0.3), T(0), 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.beginPath(); ctx.arc(X(0.3), T(1), 4.5, 0, 2 * Math.PI); ctx.fill();
  ctx.textAlign = "center"; ctx.fillText("A", X(-0.3), T(0) + 16); ctx.fillText("B", X(0.3), T(1) - 16);
  arrow(ctx, 22, bot, 22, top, pal.dim, 1, 7); ctx.fillStyle = pal.dim; ctx.fillText("time", 30, top - 12);
  ctx.fillText("position", cx, bot + 36);
  // ---- right: the arrows, tip to tail
  const s = sum(st.hbar, st.w), RX = LW + 20, RW = W - RX - 20, RT = 135, RH = H - RT - 100;
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const p of s.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const sc = Math.min(RW / Math.max(1e-6, x1 - x0), RH / Math.max(1e-6, y1 - y0)) * 0.9;
  const ox = RX + RW / 2 - sc * (x0 + x1) / 2, oy = RT + RH / 2 + sc * (y0 + y1) / 2;
  const PX = (p) => ox + p[0] * sc, PY = (p) => oy - p[1] * sc;
  const cstar = Math.sqrt(2 * st.hbar / Math.PI);       // inside it the arrows are within 90 degrees of the straight path
  ctx.lineWidth = Math.max(1, Math.min(2.5, sc * 0.5)); ctx.lineCap = "round";
  for (let i = 1; i < s.pts.length; i++) {
    const near = Math.abs(s.pts[i][2]) <= cstar;
    ctx.strokeStyle = near ? pal.accent : pal.dim; ctx.globalAlpha = near ? 1 : 0.55;
    ctx.beginPath(); ctx.moveTo(PX(s.pts[i - 1]), PY(s.pts[i - 1])); ctx.lineTo(PX(s.pts[i]), PY(s.pts[i])); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // arrow of the chosen path
  let best = -1, bd = 1e9;
  for (let i = 1; i < s.pts.length; i++) { const dd = Math.abs(s.pts[i][2] - st.c); if (dd < bd) { bd = dd; best = i; } }
  if (best > 0 && bd <= s.dc) {
    const a = s.pts[best - 1], b = s.pts[best], L = Math.max(sc, 22), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const mx = (PX(a) + PX(b)) / 2, my = (PY(a) + PY(b)) / 2;
    arrow(ctx, mx - L / 2 * Math.cos(ang), my + L / 2 * Math.sin(ang), mx + L / 2 * Math.cos(ang), my - L / 2 * Math.sin(ang), pal.a, 3, 8);
  }
  // the sum
  const last = s.pts[s.pts.length - 1];
  arrow(ctx, PX(s.pts[0]), PY(s.pts[0]), PX(last), PY(last), pal.text, 3, 10);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  ctx.fillText(s.count + " arrows added tip to tail, from the leftmost path to the rightmost", RX + RW / 2, RT + RH + 38);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(LW + 6, 120); ctx.lineTo(LW + 6, H - 60); ctx.stroke();
}

function updateOut() {
  const s = sum(st.hbar, st.w), all = sum(st.hbar, CMAX), cstar = Math.sqrt(2 * st.hbar / Math.PI);
  const near = sum(st.hbar, Math.min(cstar, CMAX));
  const a = angle(st.c, st.hbar), deg = (a * 180 / Math.PI) % 360;
  const sw = (c) => '<span class="ty-sw" style="background:' + c + '"></span>';
  $("out").innerHTML = '<table class="ty-tab"><tr><th>quantity</th><th>value</th></tr>' +
    "<tr><td>" + sw(pal.a) + "chosen path: (S − S₀)/ħ</td><td>" + num(a) + " rad</td></tr>" +
    "<tr><td>" + sw(pal.a) + "direction of its arrow</td><td>" + deg.toFixed(0) + "°</td></tr>" +
    "<tr><td>" + sw(pal.accent) + "paths within 90° of the straight path</td><td>|c| &lt; " + num(Math.min(cstar, CMAX), 2) + "</td></tr>" +
    "<tr><td>their share of all paths</td><td>" + (100 * near.count / all.count).toFixed(0) + " %</td></tr>" +
    '<tr class="sel"><td>' + sw(pal.text) + "length of the sum, in arrows</td><td>" + num(s.mag) + "</td></tr>" +
    "<tr><td>length if all " + s.count + " arrows were parallel</td><td>" + s.count + "</td></tr>" +
    "<tr><td>sum of the paths near the straight path alone</td><td>" + num(near.mag) + "</td></tr></table>";
  $("val-h").textContent = num(st.hbar, 2);
  $("val-w").textContent = st.w >= CMAX ? "all" : "|c| < " + st.w.toFixed(2);
  $("val-c").textContent = "c = " + st.c.toFixed(2).replace("-", "−");
  $("legend").innerHTML = '<span style="color:' + pal.accent + '"><i></i>straight (classical) path and the arrows near it</span><span style="color:' + pal.a + '"><i></i>chosen path</span><span style="color:' + pal.text + '"><i></i>sum of the arrows</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-h").value = Math.log10(st.hbar); $("rng-w").value = st.w; $("rng-c").value = st.c; }
function update() { draw(); updateOut(); }
function set(o) {
  Object.assign(st, o);
  st.hbar = Math.max(0.0316, Math.min(3.17, st.hbar)); st.w = Math.max(0.05, Math.min(CMAX, st.w)); st.c = Math.max(-CMAX, Math.min(CMAX, st.c));
  sync(); update();
}
$("rng-h").addEventListener("input", (e) => set({ hbar: parseFloat(Math.pow(10, parseFloat(e.target.value)).toPrecision(3)) }));
$("rng-w").addEventListener("input", (e) => set({ w: parseFloat(e.target.value) }));
$("rng-c").addEventListener("input", (e) => set({ c: parseFloat(e.target.value) }));
$("btn-small").addEventListener("click", () => set({ hbar: 0.04 }));
$("btn-large").addEventListener("click", () => set({ hbar: 2 }));
$("btn-all").addEventListener("click", () => set({ w: CMAX }));
const canvas = $("canvas");
let dragging = false;
function dragTo(e) {
  const r = canvas.getBoundingClientRect(), LW = view.W * 0.42, sx = (LW - 40) / (2 * CMAX + 1.2);
  if (e.clientX - r.left > LW) return;
  set({ c: Math.round((e.clientX - r.left - LW / 2) / sx * 100) / 100 });
}
canvas.addEventListener("pointerdown", (e) => { if (e.button !== 0) return; dragging = true; canvas.setPointerCapture(e.pointerId); dragTo(e); });
canvas.addEventListener("pointermove", (e) => { if (dragging) dragTo(e); });
canvas.addEventListener("pointerup", () => { dragging = false; });
canvas.addEventListener("pointercancel", () => { dragging = false; });
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, sum, angle, grid }; // for tests
