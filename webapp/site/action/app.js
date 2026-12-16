// Action app: a history x(t) drawn as a polyline, its action S, and S along a one-parameter family.
Shell.init({ root: "../", active: "action", title: "Action of a path", subtitle: "the motion of a mass on a spring is the history with δS = 0" });

const $ = (id) => document.getElementById(id);
const M = 1, K = 1;          // mass (kg) and spring constant (N/m)
const N = 61;                // number of nodes, including the two fixed end points
const XMAX = 2;              // nodes are kept inside −XMAX … XMAX (m)

// ----------------------------------------------------------------------------- state
const st = {
  T: 19.5,                   // time span (s): a little more than three periods
  x: new Float64Array(N),    // the user's history at the nodes t_i = i T / (N − 1)
  brush: 6,                  // width of the drag falloff, in nodes
  showTrue: true,
};

// ----------------------------------------------------------------------------- the discrete action
// The history is the polyline through the nodes, with step h = T / (N − 1).
//   Kinetic term:   exact for the polyline, the sum over segments of ½ m (x1 − x0)² / h.
//   Potential term: per segment ½ k h [ 5/12 (x0² + x1²) + 1/6 x0 x1 ].  This is the average of the
//                   exact integral of ½ k x² over a linear segment, ½ k h (x0² + x0 x1 + x1²) / 3,
//                   and the trapezoid rule, ½ k h (x0² + x1²) / 2.
// Reason for the average: the equations dS/dx_i = 0 are then
//   m (2 x_i − x_{i−1} − x_{i+1}) / h − k h (x_{i−1} + 10 x_i + x_{i+1}) / 12 = 0,
// and their solution agrees with sin t to fourth order in h.  With either rule alone the agreement is of
// second order, which is visibly wrong when T is close to π or 2π.
// The value of S for the sampled sine differs from the continuous value sin(2T)/4 by about −h² T / 24.
function action(x, T) {
  const n = x.length, h = T / (n - 1);
  let S = 0;
  for (let i = 0; i < n - 1; i++) {
    const a = x[i], b = x[i + 1], d = b - a;
    S += 0.5 * M * d * d / h - 0.5 * K * h * ((5 / 12) * (a * a + b * b) + a * b / 6);
  }
  return S;
}
const tOf = (i, T) => i * T / (N - 1);
function trueNodes(T) { const x = new Float64Array(N); for (let i = 0; i < N; i++) x[i] = Math.sin(tOf(i, T)); return x; }
function lineNodes(T) { const x = new Float64Array(N), e = Math.sin(T); for (let i = 0; i < N; i++) x[i] = e * i / (N - 1); return x; }

// Solution of the equations dS/dx_i = 0 for the interior nodes, with the end points of x kept.
// The matrix is tridiagonal and, for T > π, not positive definite, so it is solved by Gaussian elimination
// with partial pivoting on the full matrix (29 unknowns).
function stationary(x, T) {
  const n = N - 2, h = T / (N - 1), dg = 2 * M / h - 10 * K * h / 12, od = -M / h - K * h / 12;
  const A = [], b = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const r = new Float64Array(n); r[i] = dg;
    if (i > 0) r[i - 1] = od; if (i < n - 1) r[i + 1] = od;
    A.push(r);
  }
  b[0] = -od * x[0]; b[n - 1] -= od * x[N - 1];
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-12) return null;      // singular: no unique solution
    [A[c], A[p]] = [A[p], A[c]]; const tb = b[c]; b[c] = b[p]; b[p] = tb;
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c]; if (f === 0) continue;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const out = Float64Array.from(x);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * out[k + 1];
    out[r + 1] = s / A[r][r];
  }
  return out;
}

// S along the family x_a = true + a (yours − true).  S is quadratic in the nodes, so S(a) = S0 + L a + Q a².
function family() {
  const x0 = trueNodes(st.T), xa = new Float64Array(N);
  const at = (a) => { for (let i = 0; i < N; i++) xa[i] = x0[i] + a * (st.x[i] - x0[i]); return action(xa, st.T); };
  const S0 = at(0), Sp = at(1), Sm = at(-1);
  return { S0, S: Sp, L: (Sp - Sm) / 2, Q: (Sp + Sm) / 2 - S0, at };
}

// ----------------------------------------------------------------------------- changes of the history
function clampEnds() {
  st.x[0] = 0; st.x[N - 1] = Math.sin(st.T);
  for (let i = 1; i < N - 1; i++) st.x[i] = Math.max(-XMAX, Math.min(XMAX, st.x[i]));
}
function setNodes(src) {       // src: an array of N values, or a function of t
  stopRelax();
  for (let i = 0; i < N; i++) st.x[i] = typeof src === "function" ? src(tOf(i, st.T)) : src[i];
  clampEnds(); update();
}
function setT(T) {
  stopRelax();
  // keep the difference from the true motion at each node, so the shape of the user's change is kept
  const old = trueNodes(st.T), d = st.x.map((v, i) => v - old[i]);
  st.T = T; $("rng-T").value = T;
  const nw = trueNodes(T);
  for (let i = 0; i < N; i++) st.x[i] = nw[i] + d[i];
  clampEnds(); update();
}
function relaxStep(frac) {     // move every node the fraction frac of the way to the solution of dS/dx_i = 0
  const s = stationary(st.x, st.T);
  if (!s) return 0;
  let big = 0;
  for (let i = 1; i < N - 1; i++) { big = Math.max(big, Math.abs(s[i] - st.x[i])); st.x[i] += frac * (s[i] - st.x[i]); }
  update();
  return big;
}
let relaxing = 0;
function stopRelax() { if (relaxing) cancelAnimationFrame(relaxing); relaxing = 0; $("btn-relax").classList.remove("on"); }
function relax() {
  stopRelax();
  $("btn-relax").classList.add("on");
  const tick = () => {
    const left = relaxStep(0.18);
    if (left < 2e-3) { relaxStep(1); stopRelax(); return; }
    relaxing = requestAnimationFrame(tick);
  };
  relaxing = requestAnimationFrame(tick);
}
function randomHistory() {
  const c = [1, 2, 3, 4].map((n) => (Math.random() * 2 - 1) * 0.7 / n), T = st.T;
  setNodes((t) => Math.sin(t) + c.reduce((s, cn, j) => s + cn * Math.sin((j + 1) * Math.PI * t / T), 0));
}

// ----------------------------------------------------------------------------- drawing
function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
let pal = {};
function readPalette() {
  pal = { bg: cssVar("--panel"), grid: cssVar("--border"), text: cssVar("--text-dim"), strong: cssVar("--text"),
    you: cssVar("--accent"), tru: cssVar("--kind-a"), font: getComputedStyle(document.body).fontFamily };
}
function setup(canvas) {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
  const g = canvas.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  g.font = "11px " + pal.font;
  return { g, w, h };
}
const num = (v, d) => { const s = v.toFixed(d); return (parseFloat(s) === 0 ? s.replace("-", "") : s).replace("-", "−"); };
const signed = (v, d) => { const s = num(v, d); return s.startsWith("−") || parseFloat(v.toFixed(d)) === 0 ? s : "+" + s; };

// main plot: x against t
const YR = 2.2;
let box = { l: 52, r: 16, t: 40, b: 36, w: 0, h: 0 };
const px = (t) => box.l + (box.w - box.l - box.r) * t / st.T;
const py = (x) => box.t + (box.h - box.t - box.b) * (YR - x) / (2 * YR);
const xOfPy = (y) => YR - (y - box.t) * 2 * YR / (box.h - box.t - box.b);

function drawMain() {
  const { g, w, h } = setup($("canvas"));
  box.w = w; box.h = h;
  g.lineWidth = 1; g.strokeStyle = pal.grid; g.fillStyle = pal.text;
  g.textAlign = "right"; g.textBaseline = "middle";
  for (let v = -2; v <= 2.001; v += 0.5) {
    g.globalAlpha = Math.abs(v) < 1e-9 ? 1 : 0.6;
    g.beginPath(); g.moveTo(px(0), py(v) + 0.5); g.lineTo(px(st.T), py(v) + 0.5); g.stroke();
    g.globalAlpha = 1;
    g.fillText(num(v, 1), box.l - 8, py(v));
  }
  g.textAlign = "center"; g.textBaseline = "top";
  const dt = st.T <= 4 ? 0.5 : 1;
  for (let t = 0; t <= st.T + 1e-9; t += dt) {
    g.globalAlpha = 0.6;
    g.beginPath(); g.moveTo(px(t) + 0.5, py(-YR)); g.lineTo(px(t) + 0.5, py(YR)); g.stroke();
    g.globalAlpha = 1;
    g.fillText(num(t, dt < 1 ? 1 : 0), px(t), py(-YR) + 6);
  }
  g.fillText("time t (s)", (px(0) + px(st.T)) / 2, h - 15);
  g.save(); g.translate(13, (py(YR) + py(-YR)) / 2); g.rotate(-Math.PI / 2); g.fillText("position x (m)", 0, 0); g.restore();

  if (st.showTrue) {
    g.strokeStyle = pal.tru; g.lineWidth = 2; g.setLineDash([7, 5]);
    g.beginPath();
    for (let i = 0; i <= 400; i++) { const t = st.T * i / 400; i ? g.lineTo(px(t), py(Math.sin(t))) : g.moveTo(px(t), py(Math.sin(t))); }
    g.stroke(); g.setLineDash([]);
  }
  g.strokeStyle = pal.you; g.lineWidth = 2; g.lineJoin = "round";
  g.beginPath();
  for (let i = 0; i < N; i++) { const X = px(tOf(i, st.T)), Y = py(st.x[i]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
  g.stroke();
  for (let i = 0; i < N; i++) {
    const end = i === 0 || i === N - 1, X = px(tOf(i, st.T)), Y = py(st.x[i]);
    g.beginPath(); g.arc(X, Y, end ? 5 : i === hover ? 5 : 3.2, 0, 2 * Math.PI);
    g.fillStyle = end ? pal.strong : i === hover ? pal.you : pal.bg; g.fill();
    if (!end) { g.lineWidth = 1.5; g.stroke(); }
  }
}

// second plot: S(a) for a from −1.5 to 1.5
const A_MAX = 1.5;
function drawFamily(f) {
  const { g, w, h } = setup($("canvas2"));
  const l = 58, r = 10, t = 8, b = 30;
  let lo = Infinity, hi = -Infinity; const pts = [];
  for (let i = 0; i <= 60; i++) { const a = -A_MAX + 2 * A_MAX * i / 60, S = f.at(a); pts.push([a, S]); lo = Math.min(lo, S); hi = Math.max(hi, S); }
  if (hi - lo < 0.05) { const c = (hi + lo) / 2; lo = c - 0.025; hi = c + 0.025; }   // a flat curve stays flat
  const pad = 0.12 * (hi - lo); lo -= pad; hi += pad;
  const X = (a) => l + (w - l - r) * (a + A_MAX) / (2 * A_MAX), Y = (S) => t + (h - t - b) * (hi - S) / (hi - lo);
  // ticks on the S axis: a step of 1, 2 or 5 times a power of ten
  const raw = (hi - lo) / 4, p10 = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p10, step = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p10;
  const dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  g.lineWidth = 1; g.strokeStyle = pal.grid; g.fillStyle = pal.text; g.textAlign = "right"; g.textBaseline = "middle";
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
    g.globalAlpha = 0.6; g.beginPath(); g.moveTo(l, Math.round(Y(v)) + 0.5); g.lineTo(w - r, Math.round(Y(v)) + 0.5); g.stroke(); g.globalAlpha = 1;
    g.fillText(num(v, dec), l - 6, Y(v));
  }
  g.textAlign = "center"; g.textBaseline = "top";
  for (const a of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) {
    g.globalAlpha = 0.6; g.beginPath(); g.moveTo(Math.round(X(a)) + 0.5, t); g.lineTo(Math.round(X(a)) + 0.5, h - b); g.stroke(); g.globalAlpha = 1;
    g.fillText(num(a, 1), X(a), h - b + 4);
  }
  g.fillText("a", X(0), h - 13);
  g.save(); g.translate(8, (t + h - b) / 2); g.rotate(-Math.PI / 2); g.fillText("S (J s)", 0, -3); g.restore();
  g.strokeStyle = pal.strong; g.lineWidth = 1.75; g.beginPath();
  pts.forEach(([a, S], i) => (i ? g.lineTo(X(a), Y(S)) : g.moveTo(X(a), Y(S))));
  g.stroke();
  const dot = (a, S, col, text, right) => {
    g.beginPath(); g.arc(X(a), Y(S), 4.5, 0, 2 * Math.PI); g.fillStyle = col; g.fill();
    g.textAlign = right ? "left" : "center"; g.textBaseline = "bottom";
    const ty = Y(S) - 7 < t + 12 ? Y(S) + 20 : Y(S) - 7;
    g.fillText(text, right ? Math.min(X(a) + 8, w - r - g.measureText(text).width) : X(a), right ? ty + 3 : ty);
  };
  dot(0, f.S0, pal.tru, "true motion");
  dot(1, f.S, pal.you, "yours", true);
}

// ----------------------------------------------------------------------------- readouts
function update() {
  const f = family();
  st.S = f.S; st.S0 = f.S0; st.Q = f.Q; st.L = f.L;
  $("out-S").textContent = num(f.S, 3) + " J s";
  $("out-S0").textContent = num(f.S0, 3) + " J s";
  $("out-dS").textContent = signed(f.S - f.S0, 3) + " J s";
  $("out-Q").textContent = "Along this family S(a) = S(0) " + (f.Q < 0 && parseFloat(f.Q.toFixed(3)) !== 0 ? "− " : "+ ") + num(Math.abs(f.Q), 3) + " a².";
  $("note-disc").textContent = "Both values are computed for the line through the same " + N + " nodes. For the smooth curve sin t the value is " +
    num(Math.sin(2 * st.T) / 4, 3) + " J s.";
  $("val-T").textContent = st.T.toFixed(1) + " s";
  $("val-periods").textContent = "= " + (st.T / (2 * Math.PI)).toFixed(2) + " periods";
  for (const b of document.querySelectorAll("[data-span]")) b.classList.toggle("on", Math.abs(parseFloat(b.dataset.span) - st.T) < 0.05);
  $("val-brush").textContent = st.brush.toFixed(1);
  $("note-long").hidden = !(st.T > Math.PI);
  $("leg-true").hidden = !st.showTrue;
  draw(f);
}
let pending = false, lastF = null;
function draw(f) {
  if (f) lastF = f;
  if (pending) return; pending = true;
  requestAnimationFrame(() => { pending = false; drawMain(); drawFamily(lastF || family()); });
}

// ----------------------------------------------------------------------------- dragging
const canvas = $("canvas");
let hover = -1, drag = null;
function nearest(e) {
  const r = canvas.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top;
  const i = Math.max(1, Math.min(N - 2, Math.round((X - px(0)) / (px(st.T) - px(0)) * (N - 1))));
  return { i, Y, dist: Math.abs(py(st.x[i]) - Y) };
}
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  const n = nearest(e);
  stopRelax();
  // The node below or above the pointer is taken.  A click away from the line moves the node to the pointer.
  drag = { i: n.i, y0: n.dist < 30 ? n.Y : py(st.x[n.i]), x0: Float64Array.from(st.x) };
  hover = n.i;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* no active pointer with this id */ }
  moveTo(n.Y);
  e.preventDefault();
});
function moveTo(Y) {
  const dx = xOfPy(Y) - xOfPy(drag.y0), w = st.brush;
  for (let j = 1; j < N - 1; j++) {
    const k = j - drag.i, wt = w > 0 ? Math.exp(-k * k / (2 * w * w)) : (k === 0 ? 1 : 0);
    st.x[j] = Math.max(-XMAX, Math.min(XMAX, drag.x0[j] + dx * wt));
  }
  update();
}
canvas.addEventListener("pointermove", (e) => {
  const n = nearest(e);
  if (drag) { moveTo(n.Y); return; }
  const hv = n.dist < 30 ? n.i : -1;
  if (hv !== hover) { hover = hv; draw(); }
});
const endDrag = () => { drag = null; };
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);
canvas.addEventListener("pointerleave", () => { if (!drag && hover !== -1) { hover = -1; draw(); } });

// ----------------------------------------------------------------------------- controls
$("rng-T").addEventListener("input", (e) => setT(parseFloat(e.target.value)));
for (const b of document.querySelectorAll("[data-span]")) b.addEventListener("click", () => { setT(parseFloat(b.dataset.span)); setNodes(lineNodes(st.T)); });
$("rng-brush").addEventListener("input", (e) => { st.brush = parseFloat(e.target.value); update(); });
$("btn-line").addEventListener("click", () => setNodes(lineNodes(st.T)));
$("btn-random").addEventListener("click", randomHistory);
$("btn-bump").addEventListener("click", () => { const x = Float64Array.from(st.x), T = st.T; setNodes((t) => x[Math.round(t / T * (N - 1))] + 0.5 * Math.sin(Math.PI * t / T)); });
$("btn-step").addEventListener("click", () => { stopRelax(); relaxStep(0.5); });
$("btn-relax").addEventListener("click", relax);
$("btn-true").addEventListener("click", () => { st.showTrue = true; $("chk-true").checked = true; setNodes(trueNodes(st.T)); });
$("chk-true").addEventListener("change", (e) => { st.showTrue = e.target.checked; update(); });

// ----------------------------------------------------------------------------- start
readPalette();
Shell.onTheme(() => { readPalette(); draw(); });
new ResizeObserver(() => draw()).observe($("view"));
new ResizeObserver(() => draw()).observe($("canvas2").parentElement);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw());
setNodes(lineNodes(st.T));
window.__app = { st, N, action, trueNodes, lineNodes, stationary, family, setNodes, setT, relaxStep, relax, randomHistory, update }; // for tests
