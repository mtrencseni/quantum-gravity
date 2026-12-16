// The entanglement entropy of one of two qubits, from the four amplitudes of the pair.
import { $, canvas2d, fit, frame, start } from "../toy.js";

Shell.init({ root: "../", active: "twoqubits", title: "Entanglement entropy of two qubits", subtitle: "from the amplitudes to the table M, its eigenvalues and the entropy" });

const NAMES = ["|00⟩", "|01⟩", "|10⟩", "|11⟩"], LOG2 = Math.log(2);
const H2 = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log(p) - (1 - p) * Math.log(1 - p));
// a is the list of the four real amplitudes before normalization
export function calc(a) {
  let n = Math.hypot(a[0], a[1], a[2], a[3]);
  const v = n < 1e-9 ? [1, 0, 0, 0] : a.map((x) => x / n);
  const M = [[v[0], v[1]], [v[2], v[3]]];
  const R = [[v[0] * v[0] + v[1] * v[1], v[0] * v[2] + v[1] * v[3]], [v[0] * v[2] + v[1] * v[3], v[2] * v[2] + v[3] * v[3]]];   // M M†
  const det = v[0] * v[3] - v[1] * v[2], disc = Math.sqrt(Math.max(0, 1 - 4 * det * det));
  const p1 = (1 + disc) / 2, p2 = (1 - disc) / 2;
  return { v, M, R, p1, p2, S: H2(p1) };
}
const st = { a: [1, 0, 0, 1] };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());
const f = (x, d = 3) => { const s = x.toFixed(d); return (parseFloat(s) === 0 ? (0).toFixed(d) : s).replace("-", "−"); };

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), k = calc(st.a);
  const T = Math.max(110, H * 0.2), B = H - 90, split = W * 0.5;
  // probabilities of the four results
  const L = 60, R = split - 24, bw = (R - L) / 4, Y = (p) => B - (B - T) * p;
  ctx.strokeStyle = pal.border; ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; for (const p of [0, 0.5, 1]) ctx.fillText(String(p), L - 8, Y(p));
  ctx.save(); ctx.translate(16, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("probability", 0, 0); ctx.restore();
  ctx.textAlign = "center";
  k.v.forEach((x, i) => {
    const p = x * x, x0 = L + i * bw + bw * 0.18;
    ctx.fillStyle = i < 2 ? pal.a : pal.b; ctx.fillRect(x0, Y(p), bw * 0.64, B - Y(p));
    ctx.fillStyle = pal.text; ctx.fillText(NAMES[i], x0 + bw * 0.32, B + 16);
    ctx.fillStyle = pal.dim; ctx.fillText(f(p, 2), x0 + bw * 0.32, Y(p) - 10);
  });
  // entropy against p1
  const L2 = split + 46, R2 = W - 40, X = (p) => L2 + (R2 - L2) * (p - 0.5) / 0.5, Y2 = (s) => B - (B - T) * s / (LOG2 * 1.1);
  ctx.strokeStyle = pal.border; ctx.strokeRect(L2, T, R2 - L2, B - T);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (const p of [0.5, 0.6, 0.7, 0.8, 0.9, 1]) { ctx.beginPath(); ctx.moveTo(X(p), B); ctx.lineTo(X(p), B + 5); ctx.stroke(); ctx.fillText(String(p), X(p), B + 16); }
  ctx.fillText("larger eigenvalue p₁ of M M†", (L2 + R2) / 2, B + 36);
  ctx.textAlign = "right"; ctx.fillText("0", L2 - 8, Y2(0)); ctx.fillText("log 2", L2 - 8, Y2(LOG2));
  ctx.strokeStyle = pal.faint; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(L2, Y2(LOG2)); ctx.lineTo(R2, Y2(LOG2)); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = pal.text; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 200; i++) { const p = 0.5 + 0.5 * i / 200; if (i) ctx.lineTo(X(p), Y2(H2(p))); else ctx.moveTo(X(p), Y2(H2(p))); } ctx.stroke();
  ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(X(k.p1), Y2(k.S), 6, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = pal.text; ctx.textAlign = k.p1 > 0.8 ? "right" : "left"; ctx.font = "600 13px Inter, sans-serif";
  ctx.fillText("entanglement entropy " + f(k.S), X(k.p1) + (k.p1 > 0.8 ? -12 : 12), Y2(k.S) - 14);
  ctx.font = "12px Inter, sans-serif"; ctx.fillStyle = pal.dim; ctx.textAlign = "left"; ctx.fillText("most entangled", X(0.5) + 6, T + 14); ctx.textAlign = "right"; ctx.fillText("not entangled", X(1) - 6, B - 14);
}

const mat = (m) => '<table style="display:inline-table;vertical-align:middle;border-left:1px solid var(--text-dim);border-right:1px solid var(--text-dim);border-radius:0.25rem;margin:0 0.25rem;font-variant-numeric:tabular-nums">' + m.map((r) => "<tr>" + r.map((x) => '<td style="padding:0.0625rem 0.4375rem;text-align:right">' + f(x) + "</td>").join("") + "</tr>").join("") + "</table>";
function updateOut() {
  const k = calc(st.a), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  const terms = k.v.map((x, i) => [x, i]).filter(([x]) => Math.abs(x) > 5e-4).map(([x, i], j) => (x < 0 ? "− " : j ? "+ " : "") + f(Math.abs(x)) + " " + NAMES[i]).join(" ");
  let h = '<div class="ty-big"><span class="cap">state of the pair</span><br><b>' + terms + "</b></div>";
  h += '<div class="ty-row" style="margin:0.5rem 0">M = ' + mat(k.M) + " &nbsp; M M† = " + mat(k.R) + "</div>";
  h += '<table class="ty-tab">' + row("Eigenvalues of M M†, p₁ and p₂", f(k.p1) + ", " + f(k.p2));
  h += row("Entanglement entropy of the first qubit", f(k.S)) + row("Largest possible value, log 2", f(LOG2)) + row("Entropy of the pair", "0") + "</table>";
  if (k.S < 0.002) h += '<div class="ty-verdict">The first qubit has a state of its own: the measurement that tests for this state has a certain result. The qubits are not entangled.</div>';
  else if (k.S > LOG2 - 0.002) h += '<div class="ty-verdict">Whichever measurement is made on the first qubit alone, each of the two results has the probability ½. The qubits are as entangled as two qubits can be.</div>';
  else h += '<div class="ty-verdict">The measurement on the first qubit alone with the least uncertain result gives its two results with the probabilities ' + f(k.p1, 2) + " and " + f(k.p2, 2) + ". The qubits are partly entangled.</div>";
  $("out").innerHTML = h;
  for (let i = 0; i < 4; i++) $("val-a" + i).textContent = f(st.a[i], 2);
  $("legend").innerHTML = '<span style="color:' + pal.a + '">■ first qubit 0</span><span style="color:' + pal.b + '">■ first qubit 1</span><span style="color:' + pal.warn + '">● the chosen state</span>';
  fit($("side"), $("col"));
}
function sync() { for (let i = 0; i < 4; i++) $("rng-a" + i).value = st.a[i]; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); sync(); update(); }
for (let i = 0; i < 4; i++) $("rng-a" + i).addEventListener("input", (e) => { const a = st.a.slice(); a[i] = parseFloat(e.target.value); set({ a }); });
$("btn-bell").addEventListener("click", () => set({ a: [1, 0, 0, 1] }));
$("btn-prod").addEventListener("click", () => set({ a: [1, 1, 0, 0] }));
$("btn-part").addEventListener("click", () => set({ a: [1, 0, 0, 0.4] }));
$("btn-all").addEventListener("click", () => set({ a: [1, 1, 1, 1] }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, calc }; // for tests
