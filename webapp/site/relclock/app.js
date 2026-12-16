// A variable q and a clock reading T against a label t without physical meaning, and q against T.
import { $, canvas2d, fit, num, frame, tag, start } from "../toy.js";
import { TMAX, PRESETS, q, clock, relabel, state, relation, sAtT, qAtT } from "./physics.js";

Shell.init({ root: "../", active: "relclock", title: "Clock inside the system", subtitle: "a variable against a clock, for any label t" });

const GREEN = "#009E73", DOTS = 24;
const st = { kind: "exp", w: 0, clock: "A", t: 0.35 };
let pal = {}, wide = true;                                         // wide: the two plots are side by side, otherwise one above the other
const view = canvas2d($("canvas"), $("view"), () => { draw(); if ($("out").firstChild) updateOut(); });

// One plot: frame, axes with ticks, and a function that maps values to pixels.
function plot(ctx, L, T, R, B, o) {
  const X = (x) => L + (R - L) * (x - o.x0) / (o.x1 - o.x0), Y = (y) => B - (B - T) * (y - o.y0) / (o.y1 - o.y0);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.setLineDash([]); ctx.strokeRect(L, T, R - L, B - T);
  ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(R, Y(0)); ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (const x of o.xt) { ctx.beginPath(); ctx.moveTo(X(x), B); ctx.lineTo(X(x), B + 5); ctx.stroke(); ctx.fillText(num(x, 2), X(x), B + 16); }
  ctx.fillText(o.xl, (L + R) / 2, B + 36);
  ctx.fillStyle = pal.text; ctx.fillText(o.title, (L + R) / 2, T - 14);
  ctx.fillStyle = o.yc; ctx.textAlign = "right";
  for (const y of [-1, 0, 1]) ctx.fillText(num(y, 2), L - 8, Y(y));
  ctx.fillText("q", L - 30, Y(0.5));
  return { X, Y };
}
function curve(ctx, pts, X, Y, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.25; ctx.lineJoin = "round"; ctx.beginPath();
  pts.forEach(([x, y], i) => { if (i) ctx.lineTo(X(x), Y(y)); else ctx.moveTo(X(x), Y(y)); });
  ctx.stroke();
}
function dot(ctx, x, y, color, r = 5) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
  ctx.strokeStyle = pal.bg; ctx.lineWidth = 1.5; ctx.stroke();
}

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal);
  wide = W >= 640;
  const BLUE = pal.accent, ORANGE = pal.a, top = (window.innerWidth > 1000 ? 70 : 12) + 34, bot = H - (wide ? 84 : 104);
  let a, b;                                                       // the boxes of the two plots: left, top, right, bottom
  if (wide) { const mid = W / 2; a = [52, top, mid - 46, bot]; b = [mid + 52, top, W - 24, bot]; }
  else { const h = (bot - top - 76) / 2; a = [52, top, W - 46, top + h]; b = [52, bot - h, W - 46, bot]; }
  const m = state(st.kind, st.w, st.clock, st.t), N = 400;
  // left: q and T against the label
  const pa = plot(ctx, ...a, { x0: 0, x1: 1, y0: -1.15, y1: 1.15, xt: [0, 0.5, 1], xl: "label t", title: "q and T against the label t", yc: BLUE });
  const YT = (T) => a[3] - (a[3] - a[1]) * (0.0652 + 0.8696 * T / TMAX);   // T = 0 and 10 at the heights of q = −1 and 1
  ctx.fillStyle = ORANGE; ctx.textAlign = "left";
  for (const T of [0, 5, 10]) ctx.fillText(String(T), a[2] + 8, YT(T));
  ctx.fillText("T", a[2] + 30, YT(7.5));
  const qs = [], Ts = [];
  for (let i = 0; i <= N; i++) { const p = state(st.kind, st.w, st.clock, i / N); qs.push([p.t, p.q]); Ts.push([p.t, p.T]); }
  ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], a[2] - a[0], a[3] - a[1]); ctx.clip();
  curve(ctx, Ts, pa.X, YT, ORANGE); curve(ctx, qs, pa.X, pa.Y, BLUE);
  ctx.strokeStyle = pal.dim; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(pa.X(m.t), a[1]); ctx.lineTo(pa.X(m.t), a[3]); ctx.stroke();
  ctx.restore();
  dot(ctx, pa.X(m.t), YT(m.T), ORANGE); dot(ctx, pa.X(m.t), pa.Y(m.q), BLUE);
  // right: q against T, computed with the label that is set
  const pb = plot(ctx, ...b, { x0: 0, x1: TMAX, y0: -1.15, y1: 1.15, xt: [0, 5, 10], xl: "clock reading T", title: "q against the clock reading T", yc: BLUE });
  curve(ctx, relation(st.kind, st.w, st.clock, N), pb.X, pb.Y, GREEN);
  for (const [T, v] of relation(st.kind, st.w, st.clock, DOTS)) dot(ctx, pb.X(T), pb.Y(v), GREEN, 3);
  ctx.strokeStyle = pal.dim; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(pb.X(m.T), b[3]); ctx.lineTo(pb.X(m.T), pb.Y(m.q)); ctx.lineTo(b[0], pb.Y(m.q)); ctx.stroke(); ctx.setLineDash([]);
  dot(ctx, pb.X(m.T), pb.Y(m.q), pal.text, 5.5);
  ctx.textAlign = m.T > 0.7 * TMAX ? "right" : "left";
  tag(ctx, "T = " + num(m.T, 3) + ", q = " + num(m.q, 3), pb.X(m.T) + (m.T > 0.7 * TMAX ? -10 : 10), pb.Y(m.q) + (m.q > 0.8 ? 14 : -14), pal.text, pal.bg);
}

const fname = () => (st.w === 0 ? "uniform" : st.kind === "wave" ? "wave " + num(st.w, 2) : (st.w > 0 ? "start " : "end ") + num(Math.abs(st.w), 2));
function updateOut() {
  const m = state(st.kind, st.w, st.clock, st.t), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  const one = wide ? "on the left" : "at the top", two = wide ? "on the right" : "at the bottom";
  $("hint").textContent = (wide ? "Left" : "Top") + ": a variable q and the reading T of a clock as functions of the label t. " + (wide ? "Right" : "Bottom") + ": the value of q at each clock reading T.";
  let h = '<table class="ty-tab">';
  h += row("Label at the marker, t", num(m.t, 3)) + row("s = f(t)", num(m.s, 3));
  h += row("Variable q", num(m.q, 3)) + row("Clock reading T", num(m.T, 3)) + "</table>";
  h += '<div class="ty-verdict">The relation between q and T is the same for every choice of the label. ' + (st.w === 0
    ? "Change the label: both curves " + one + " change, and the curve " + two + " does not."
    : "With this label both curves " + one + " differ from those of the uniform label. The curve " + two + " is the same.") + " The points on it are at equal steps of t. Only their spacing depends on the label.</div>";
  h += '<div class="ty-note">' + (st.clock === "A"
    ? "With clock A the relation is q = cos(0.3π T)."
    : "Clock B gives a different relation between q and T than clock A. The relation depends on the clock that is used, and not on the label.") + "</div>";
  $("out").innerHTML = h;
  $("val-w").textContent = fname(); $("val-t").textContent = "t = " + num(st.t, 3);
  for (const b of document.querySelectorAll("[data-preset]")) { const p = PRESETS[b.dataset.preset]; b.classList.toggle("on", p.w === st.w && (p.kind === st.kind || st.w === 0)); }
  for (const b of document.querySelectorAll("[data-clock]")) b.classList.toggle("on", b.dataset.clock === st.clock);
  $("legend").innerHTML = '<span style="color:' + pal.accent + '"><i></i>variable q</span><span style="color:' + pal.a + '"><i></i>clock reading T</span><span style="color:' + GREEN + '"><i></i>q against T</span><span style="color:' + GREEN + '">● equal steps of the label t</span><span>● marker</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-w").value = st.w; $("rng-t").value = st.t; }
function update() { draw(); updateOut(); }
function set(o) {
  Object.assign(st, o);
  st.w = Math.max(-1, Math.min(1, st.w)); st.t = Math.max(0, Math.min(1, st.t));
  if (st.kind !== "wave") st.kind = "exp"; if (st.clock !== "B") st.clock = "A";
  sync(); update();
}
$("rng-w").addEventListener("input", (e) => set({ w: parseFloat(e.target.value) }));
$("rng-t").addEventListener("input", (e) => set({ t: parseFloat(e.target.value) }));
for (const b of document.querySelectorAll("[data-preset]")) b.addEventListener("click", () => set({ ...PRESETS[b.dataset.preset] }));
for (const b of document.querySelectorAll("[data-clock]")) b.addEventListener("click", () => set({ clock: b.dataset.clock }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, PRESETS, q, clock, relabel, state, relation, sAtT, qAtT, TMAX }; // for tests
