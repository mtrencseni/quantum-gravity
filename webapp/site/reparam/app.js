// The free relativistic particle: one worldline with different labels, and the quantities that depend on the label.
import { $, canvas2d, fit, num, frame, arrow, tag, start } from "../toy.js";
import { T, LABELS, tOf, dtOf, lamOf, lamMax, at } from "./physics.js";

Shell.init({ root: "../", active: "reparam", title: "Particle with a constraint", subtitle: "one worldline with different labels, and a Hamiltonian that is zero" });

const st = { v: 0.5, m: 1, label: "faster", k: 0.5, t: 4 };
let pal = {};
const GREEN = "#009E73";
const view = canvas2d($("canvas"), $("view"), () => draw());
const uses = (id) => id !== "proper" && id !== "coord";              // labels that use the non-uniformity
const zero = (x, sig = 3) => (Math.abs(x) < 1e-9 ? "0" : num(x, sig)); // values that are zero up to rounding

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), { v, label: id, k } = st;
  const lm = lamMax(id, v, k), P = at(id, v, st.m, k, st.t);
  // position-time diagram
  const hint = document.querySelector(".ty-hint").offsetHeight, leg = $("legend").offsetHeight;   // the plots lie between the two texts
  const top = hint + 36, split = top + (H - leg - top) * 0.56, B = split - 36, sx = Math.max(4, (W - 130) / (2 * T)), sy = Math.max(4, (B - top) / T);
  const cx = W / 2 + 12, X = (x) => cx + sx * x, Y = (t) => B - sy * t, L0 = X(-T), R0 = X(T), T0 = Y(T);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(L0, T0, R0 - L0, B - T0);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (let x = -T; x <= T; x += sx < 12 ? 4 : 2) { ctx.beginPath(); ctx.moveTo(X(x), B); ctx.lineTo(X(x), B + 5); ctx.stroke(); ctx.fillText(num(x), X(x), B + 16); }
  ctx.fillText("position x", cx, B + 34);
  ctx.textAlign = "right";
  for (let t = 0; t <= T; t += 2) { ctx.beginPath(); ctx.moveTo(L0, Y(t)); ctx.lineTo(L0 - 5, Y(t)); ctx.stroke(); ctx.fillText(String(t), L0 - 9, Y(t)); }
  ctx.save(); ctx.translate(L0 - 34, (T0 + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("time t", 0, 0); ctx.restore();
  ctx.strokeStyle = pal.faint; ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(X(-T), Y(T)); ctx.lineTo(X(0), Y(0)); ctx.lineTo(X(T), Y(T)); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.beginPath(); ctx.rect(L0, T0 - 12, W - L0, B - T0 + 24); ctx.clip();
  ctx.strokeStyle = pal.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(v * T), Y(T)); ctx.stroke();
  // the velocity components at the chosen point: the change of (t, x) per unit of the label
  ctx.save(); ctx.beginPath(); ctx.rect(L0, T0, R0 - L0, B - T0); ctx.clip();
  arrow(ctx, X(P.x), Y(P.t), X(P.x + P.xd[1]), Y(P.t + P.xd[0]), GREEN, 3.5, 10);
  ctx.restore();
  // dots at equal steps of the label
  let last = -1e9;
  for (let n = 0; n <= lm + 1e-9; n++) {
    const t = Math.min(T, tOf(id, n, v, k)), x = X(v * t), y = Y(t);
    ctx.fillStyle = pal.a; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 2 * Math.PI); ctx.fill();
    if (Math.abs(y - last) >= 17) { const left = x + 58 > W; ctx.textAlign = left ? "right" : "left"; tag(ctx, "λ = " + n, x + (left ? -12 : 12), y, pal.a, pal.bg); last = y; }
  }
  ctx.strokeStyle = pal.warn; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(P.x), Y(P.t), 8, 0, 2 * Math.PI); ctx.stroke();
  ctx.restore();
  // t and x as functions of the label
  const L = L0, R = R0, Tp = split + 22, Bp = H - leg - 56, XL = (l) => L + (R - L) * l / T, YV = (q) => Bp - (Bp - Tp) * (q + T) / (2 * T);
  if (Bp - Tp > 50) {
    ctx.lineWidth = 1; ctx.strokeStyle = pal.border; ctx.strokeRect(L, Tp, R - L, Bp - Tp);
    ctx.fillStyle = pal.dim; ctx.textAlign = "center";
    for (let l = 0; l <= T; l += R - L < 130 ? 2 : 1) { ctx.beginPath(); ctx.moveTo(XL(l), Bp); ctx.lineTo(XL(l), Bp + 5); ctx.stroke(); ctx.fillText(String(l), XL(l), Bp + 16); }
    ctx.fillText("label λ", (L + R) / 2, Bp + 34);
    ctx.textAlign = "right";
    for (let q = -T; q <= T; q += 4) { ctx.beginPath(); ctx.moveTo(L, YV(q)); ctx.lineTo(L - 5, YV(q)); ctx.stroke(); ctx.fillText(num(q), L - 9, YV(q)); }
    ctx.save(); ctx.translate(L - 34, (Tp + Bp) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("t and x", 0, 0); ctx.restore();
    ctx.strokeStyle = pal.faint; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(L, YV(0)); ctx.lineTo(R, YV(0)); ctx.stroke(); ctx.setLineDash([]);
    const curve = (f, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = 2.25; ctx.beginPath();
      for (let i = 0; i <= 300; i++) { const l = lm * i / 300, q = f * tOf(id, l, v, k); if (i) ctx.lineTo(XL(l), YV(q)); else ctx.moveTo(XL(l), YV(q)); }
      ctx.stroke(); ctx.fillStyle = col;
      for (let n = 0; n <= lm + 1e-9; n++) { ctx.beginPath(); ctx.arc(XL(n), YV(f * Math.min(T, tOf(id, n, v, k))), 3, 0, 2 * Math.PI); ctx.fill(); }
    };
    curve(v, pal.b); curve(1, pal.a);
    ctx.strokeStyle = pal.warn; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(XL(P.lam), Tp); ctx.lineTo(XL(P.lam), Bp); ctx.stroke();
  }
}

const NOTE = {
  proper: "λ is the proper time τ along the worldline.",
  coord: "λ is the coordinate time t.",
  faster: "λ is an exponential function of t. It increases faster at later times, and the dots are closer together there.",
  slower: "λ is a logarithmic function of t. It increases more slowly at later times, and the dots are farther apart there.",
  wavy: "The rate dλ/dt oscillates along the worldline.",
};
function updateOut() {
  const { v, m, label: id, k, t } = st, P = at(id, v, m, k, t), Q = at("proper", v, m, k, t), name = LABELS.find((l) => l.id === id).name;
  const row = (a, x, y) => "<tr><td>" + a + "</td><td>" + x + "</td><td>" + y + "</td></tr>";
  let h = '<table class="ty-tab"><tr><th></th><th>' + (id === "proper" ? "Chosen label" : name) + "</th><th>Proper time</th></tr>";
  h += row("Label of the point, λ", num(P.lam, 3), num(Q.lam, 3));
  h += row("ẋ<sup>0</sup> = dt/dλ", num(P.xd[0], 3), num(Q.xd[0], 3));
  h += row("ẋ<sup>1</sup> = dx/dλ", zero(P.xd[1]), zero(Q.xd[1]));
  h += row("L = −m √(−ẋ²)", num(P.L, 3), num(Q.L, 3));
  h += row("p<sub>0</sub> = −E", num(P.p[0], 3), num(Q.p[0], 3));
  h += row("p<sub>1</sub>", zero(P.p[1]), zero(Q.p[1]));
  h += row("p<sub>μ</sub>p<sup>μ</sup> + m²", zero(P.C), zero(Q.C));
  h += row("H = p<sub>μ</sub>ẋ<sup>μ</sup> − L", zero(P.H), zero(Q.H)) + "</table>";
  h += '<div class="ty-verdict">The velocity components ẋ<sup>μ</sup> and the Lagrangian L depend on the choice of the label λ. The momentum p<sub>μ</sub> does not. For every label, p<sub>μ</sub>p<sup>μ</sup> + m² = 0 and H = 0.</div>';
  $("out").innerHTML = h;
  $("out-sub").textContent = "at the point t = " + num(t, 3) + ", x = " + zero(v * t);
  $("val-v").textContent = num(v, 2) + " c"; $("val-m").textContent = num(m, 2); $("val-t").textContent = num(t, 3);
  $("val-k").textContent = uses(id) ? num(k, 2) : "not used";
  $("rng-k").disabled = !uses(id);
  $("lab-note").textContent = uses(id) && k === 0 ? "With the non-uniformity at zero, λ is the coordinate time t." : NOTE[id];
  for (const b of document.querySelectorAll("[data-label]")) b.classList.toggle("on", b.dataset.label === id);
  $("legend").innerHTML = '<span style="color:' + pal.a + '">● equal steps of λ</span><span style="color:' + pal.warn + '">○ chosen point</span>'
    + '<span style="color:' + GREEN + '"><i></i>ẋ<sup>μ</sup> at the chosen point</span><span><i class="dash"></i>x = ±t</span><span style="color:' + pal.a + '"><i></i>t(λ)</span><span style="color:' + pal.b + '"><i></i>x(λ)</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-v").value = st.v; $("rng-m").value = st.m; $("rng-t").value = st.t; $("rng-k").value = st.k; }
function update() { updateOut(); draw(); }
function set(o) {
  Object.assign(st, o);
  if (!LABELS.some((l) => l.id === st.label)) st.label = "coord";
  st.v = Math.max(-0.95, Math.min(0.95, st.v)); st.m = Math.max(0.5, Math.min(3, st.m)); st.k = Math.max(0, Math.min(1, st.k)); st.t = Math.max(0, Math.min(T, st.t));
  sync(); update();
}
$("rng-v").addEventListener("input", (e) => set({ v: parseFloat(e.target.value) }));
$("rng-m").addEventListener("input", (e) => set({ m: parseFloat(e.target.value) }));
$("rng-t").addEventListener("input", (e) => set({ t: parseFloat(e.target.value) }));
$("rng-k").addEventListener("input", (e) => set({ k: parseFloat(e.target.value) }));
for (const b of document.querySelectorAll("[data-label]")) b.addEventListener("click", () => set({ label: b.dataset.label }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, at, tOf, dtOf, lamOf, lamMax, LABELS, T }; // for tests
