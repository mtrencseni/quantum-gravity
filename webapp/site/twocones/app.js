// Two events and the light cone of one of them for two metrics: with a superposition of the metrics it is not defined whether one event can influence the other.
import { $, canvas2d, fit, num, frame, arrow, tag, start } from "../toy.js";
import { interval, classify, influence, agree } from "./physics.js";

Shell.init({ root: "../", active: "twocones", title: "Two light cones", subtitle: "the same two events in two metrics" });

const XM = 3, TM = 2.2, YX = 2.75, YT = 2, CA = 1;                 // half ranges of the diagram and of the event y; speed of light of metric A
const st = { yx: 1.5, yt: 1, cB: 2, mode: "both" };                // mode: "A", "B" or "both"
let pal = {}, geo = null, drag = false;
const view = canvas2d($("canvas"), $("view"), () => draw());
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const snap = (v) => Math.round(v * 20) / 20;
const shown = () => (st.mode === "both" ? ["A", "B"] : [st.mode]);
const speed = (m) => (m === "A" ? CA : st.cB);
const result = (m) => classify(st.yx, st.yt, speed(m));

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal);
  const top = Math.min(100, H * 0.16), bot = H - 44, cx = W / 2, cy = (top + bot) / 2;
  const sc = Math.max(10, Math.min((W - 70) / (2 * XM), (bot - top - 24) / (2 * TM)));
  const X = (x) => cx + sc * x, Y = (t) => cy - sc * t, L = X(-XM), R = X(XM), T = Y(TM), B = Y(-TM);
  geo = { cx, cy, sc };
  const col = { A: pal.a, B: pal.b };
  // the light cones of x
  ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
  for (const m of shown()) {
    const c = speed(m), far = 2 * TM;
    ctx.fillStyle = col[m]; ctx.globalAlpha = 0.13;
    for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(-c * far), Y(s * far)); ctx.lineTo(X(c * far), Y(s * far)); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.strokeStyle = col[m]; ctx.lineWidth = 2.25; ctx.setLineDash(m === "B" ? [9, 6] : []);
    for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(X(-c * far), Y(-s * far)); ctx.lineTo(X(c * far), Y(s * far)); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  ctx.restore();
  // axes
  arrow(ctx, L, cy, R + 8, cy, pal.dim, 1); arrow(ctx, cx, B, cx, T - 8, pal.dim, 1);
  ctx.strokeStyle = pal.dim; ctx.lineWidth = 1; ctx.fillStyle = pal.dim;
  for (let i = -2; i <= 2; i++) {
    if (!i) continue;
    const s = String(i).replace("-", "−");
    ctx.beginPath(); ctx.moveTo(X(i), cy - 3); ctx.lineTo(X(i), cy + 3); ctx.moveTo(cx - 3, Y(i)); ctx.lineTo(cx + 3, Y(i)); ctx.stroke();
    if (sc < 45) continue;
    ctx.textAlign = "center"; tag(ctx, s, X(i), cy + 14, pal.dim, pal.bg);
    ctx.textAlign = "right"; tag(ctx, s, cx - 9, Y(i), pal.dim, pal.bg);
  }
  ctx.textAlign = "right"; ctx.fillStyle = pal.dim; ctx.fillText("position", R + 8, cy - 12);
  ctx.textAlign = "left"; ctx.fillText("time", cx + 10, T - 2);
  if (sc > 60) { ctx.textAlign = "center"; tag(ctx, "future light cone of x", cx, Y(1.5), pal.dim, pal.bg); tag(ctx, "past light cone of x", cx, Y(-1.5), pal.dim, pal.bg); }
  // the two events
  const px = X(st.yx), py = Y(st.yt);
  ctx.fillStyle = pal.text; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 2 * Math.PI); ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, 6, 0, 2 * Math.PI); ctx.fill();
  ctx.strokeStyle = pal.bg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 6.75, 0, 2 * Math.PI); ctx.stroke();
  ctx.font = "600 14px Inter, sans-serif";
  ctx.textAlign = "right"; tag(ctx, "x", cx - 10, cy + 14, pal.text, pal.bg);
  const left = st.yx > XM - 0.35;
  ctx.textAlign = left ? "right" : "left"; tag(ctx, "y", px + (left ? -12 : 12), py - 10, pal.text, pal.bg);
}

const signed = (v) => (v > 0 ? "+" : "") + num(v, 3);
const WHERE = { future: ["in the future cone", "on the future cone"], past: ["in the past cone", "on the past cone"], outside: ["outside the cone", ""], same: ["at x", ""] };
const INFL = { future: "x can influence y", past: "y can influence x", outside: "none", same: "–" };
function verdict() {
  const ms = shown(), r = ms.map(result);
  if (r[0].where === "same") return ["", "The event y is the event x."];
  if (ms.length === 1) {
    const k = r[0], cone = k.where === "outside" ? "" : k.where + " ";
    const head = "In metric " + ms[0] + ", y is " + (k.on ? "on" : k.where === "outside" ? "outside" : "inside") + " the " + cone + "light cone of x. ";
    const why = k.on ? "A light ray connects the two events, and " : "The separation is " + k.sep + ", and ";
    return ["", head + why + influence(k.where) + "."];
  }
  if (agree(r[0], r[1])) return ["", "The two parts of the superposition give the same answer: " + influence(r[0].where) + "."];
  const q = r[0].where === "future" || r[1].where === "future" ? "x can influence y" : "y can influence x";
  return ["bad", "The two parts of the superposition give different answers, so whether " + q + " is not defined. The rule [φ(x), φ(y)] = 0 of quantum field theory cannot be applied, because it is not defined whether the pair is at spacelike separation."];
}
function updateOut() {
  const ms = shown(), r = ms.map(result), col = { A: pal.a, B: pal.b };
  const row = (a, f) => "<tr><td>" + a + "</td>" + r.map((k, i) => "<td>" + f(k, ms[i]) + "</td>").join("") + "</tr>";
  let h = '<table class="ty-tab"><tr><td>Event y</td><td>position ' + num(st.yx, 3) + ", time " + num(st.yt, 3) + "</td></tr></table>";
  h += '<table class="ty-tab"><tr><th></th>' + ms.map((m) => '<th><i class="ty-sw" style="background:' + col[m] + '"></i>Metric ' + m + "</th>").join("") + "</tr>";
  h += row("Speed of light c", (k, m) => num(speed(m), 3)) + row("Δs² between x and y", (k) => signed(k.s2));
  h += row("Sign of Δs²", (k) => (k.sign > 0 ? "positive" : k.sign < 0 ? "negative" : "zero"));
  h += row("Separation", (k) => (k.sep === "same" ? "–" : k.sep === "lightlike" ? "on the light cone" : k.sep)) + row("Where y is", (k) => WHERE[k.where][k.on ? 1 : 0]) + row("Influence", (k) => INFL[k.where]) + "</table>";
  const [cls, text] = verdict();
  h += '<div class="ty-verdict' + (cls ? " " + cls : "") + '">' + text + "</div>";
  $("out").innerHTML = h;
  $("val-c").textContent = num(st.cB, 3) + " × c_A"; $("val-x").textContent = num(st.yx, 3); $("val-t").textContent = num(st.yt, 3);
  for (const b of document.querySelectorAll("[data-mode]")) b.classList.toggle("on", b.dataset.mode === st.mode);
  const line = (m, dash) => '<span style="color:' + col[m] + '"><i' + (dash ? ' style="border-top-style:dashed"' : "") + "></i>light cone of x in metric " + m + "</span>";
  $("legend").innerHTML = ms.map((m) => line(m, m === "B")).join("") + '<span style="color:' + pal.text + '">● events x and y</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-c").value = st.cB; $("rng-x").value = st.yx; $("rng-t").value = st.yt; }
function update() { draw(); updateOut(); }
function set(o) {
  Object.assign(st, o);
  st.cB = clamp(st.cB, 0.3, 2); st.yx = clamp(st.yx, -YX, YX); st.yt = clamp(st.yt, -YT, YT);
  if (!["A", "B", "both"].includes(st.mode)) st.mode = "both";
  sync(); update();
}
const state = () => ({ A: classify(st.yx, st.yt, CA), B: classify(st.yx, st.yt, st.cB), verdict: verdict() });
function moveTo(e) {
  if (!geo) return;
  const b = $("canvas").getBoundingClientRect();
  set({ yx: snap((e.clientX - b.left - geo.cx) / geo.sc), yt: snap((geo.cy - (e.clientY - b.top)) / geo.sc) });
}
const cv = $("canvas");
cv.style.cursor = "crosshair";
cv.addEventListener("pointerdown", (e) => { drag = true; cv.setPointerCapture(e.pointerId); moveTo(e); });
cv.addEventListener("pointermove", (e) => { if (drag) moveTo(e); });
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { drag = false; });
for (const b of document.querySelectorAll("[data-mode]")) b.addEventListener("click", () => set({ mode: b.dataset.mode }));
$("rng-c").addEventListener("input", (e) => set({ cB: parseFloat(e.target.value) }));
$("rng-x").addEventListener("input", (e) => set({ yx: parseFloat(e.target.value) }));
$("rng-t").addEventListener("input", (e) => set({ yt: parseFloat(e.target.value) }));
$("btn-tut").addEventListener("click", () => set({ yx: 1.5, yt: 1, cB: 2, mode: "both" }));
$("btn-in").addEventListener("click", () => set({ yx: 0.5, yt: 1, cB: 2, mode: "both" }));
$("btn-out").addEventListener("click", () => set({ yx: 2.5, yt: 0.5, cB: 2, mode: "both" }));
$("btn-past").addEventListener("click", () => set({ yx: -1.5, yt: -1, cB: 2, mode: "both" }));
$("btn-on").addEventListener("click", () => set({ yx: 1, yt: 1, cB: 2, mode: "both" }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, state, interval, classify, influence, agree }; // for tests
