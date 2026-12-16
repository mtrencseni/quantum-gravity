// The wave function of a closed universe with a cosmological constant, for the no-boundary and the tunneling proposals.
import { $, canvas2d, fit, num, frame, tag, start } from "../toy.js";
import { XMAX, H as STEP, Kof, solve, abs2, flux, index, lnWeight } from "./physics.js";

Shell.init({ root: "../", active: "noboundary", title: "Wave function of the universe", subtitle: "the solutions selected by the no-boundary and the tunneling proposals" });

const st = { r: 1.3, kind: "nb" };
let pal = {}, sol = null, key = "";
const view = canvas2d($("canvas"), $("view"), () => draw());
const solution = () => { const k = st.r + st.kind; if (k !== key) { sol = solve(Kof(st.r), st.kind); key = k; } return sol; };

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), GREEN = "#009E73", s = solution();
  const L = 90, R = W - 40, P0 = 110, PB = H - 86, T1 = P0, B1 = P0 + (PB - P0) * 0.34, T2 = B1 + 24, B2 = PB, X = (x) => L + (R - L) * x / XMAX;
  if (B2 - T2 < 40) return;
  // forbidden region
  ctx.fillStyle = pal.alt; ctx.fillRect(X(0), T1, X(1) - X(0), B2 - T1);
  // (1) potential x^2 (1 - x^2), from -1.2 to 0.3
  const y1 = (u) => B1 - (B1 - T1) * (u + 1.2) / 1.55;
  ctx.strokeStyle = pal.border; ctx.strokeRect(L, T1, R - L, B1 - T1);
  ctx.strokeStyle = pal.faint; ctx.beginPath(); ctx.moveTo(L, y1(0)); ctx.lineTo(R, y1(0)); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(L, T1, R - L, B1 - T1); ctx.clip();
  ctx.strokeStyle = GREEN; ctx.lineWidth = 2.25; ctx.beginPath();
  for (let i = 0; i <= 300; i++) { const x = XMAX * i / 300, y = y1(x * x * (1 - x * x)); if (i) ctx.lineTo(X(x), y); else ctx.moveTo(X(x), y); }
  ctx.stroke(); ctx.restore();
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("U(a)", L - 8, T1 + 8); ctx.fillText("0", L - 8, y1(0));
  ctx.textAlign = "center"; tag(ctx, "barrier", (X(0) + X(1)) / 2, B1 - 12, pal.dim, pal.alt);
  tag(ctx, "de Sitter space", (X(1) + R) / 2 + 30, T1 + 12, pal.dim, pal.bg);
  // (2) the wave function, scaled to its largest size in the drawing
  let mx = 0; for (let i = 0; i <= s.n; i++) mx = Math.max(mx, abs2(s, i)); mx = Math.sqrt(mx);
  const y2 = (v) => (T2 + B2) / 2 - (B2 - T2) / 2 * 0.9 * v / mx;
  ctx.lineWidth = 1; ctx.strokeStyle = pal.border; ctx.strokeRect(L, T2, R - L, B2 - T2);
  ctx.strokeStyle = pal.faint; ctx.beginPath(); ctx.moveTo(L, y2(0)); ctx.lineTo(R, y2(0)); ctx.stroke();
  const plot = (arr, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2.25; ctx.beginPath(); for (let i = 0; i <= s.n; i += 4) { const y = y2(arr[i]); if (i) ctx.lineTo(X(i * STEP), y); else ctx.moveTo(X(i * STEP), y); } ctx.stroke(); };
  if (st.kind === "tun") plot(s.im, pal.b);
  plot(s.re, pal.a);
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("Ψ(a)", L - 8, T2 + 8); ctx.fillText("0", L - 8, y2(0));
  ctx.textAlign = "center";
  for (const x of [0, 0.5, 1, 1.5, 2]) { ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(x), B2); ctx.lineTo(X(x), B2 + 5); ctx.stroke(); ctx.fillText(x === 0 ? "0" : x === 1 ? "a₀" : x + " a₀", X(x), B2 + 16); }
  ctx.fillText("radius of space, a", (L + R) / 2, B2 + 36);
  ctx.strokeStyle = pal.dim; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(X(1), T1); ctx.lineTo(X(1), B2); ctx.stroke(); ctx.setLineDash([]);
}

function updateOut() {
  const K = Kof(st.r), s = solution(), lw = lnWeight(s), fl = flux(s, index(1.5)), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  const e10 = (ln) => { const lg = ln / Math.LN10; return Math.abs(lg) < 3 ? num(Math.exp(ln), 3) : "10^" + lg.toFixed(1).replace("-", "−"); };
  let h = '<table class="ty-tab">';
  h += row("Smallest radius a₀", num(st.r, 3) + " ℓ_P") + row("Cosmological constant, Λ = 3/a₀²", num(3 / (st.r * st.r), 3) + " / ℓ_P²") + row("K", num(K, 3));
  h += row("|Ψ(a₀)|² / |Ψ(0)|², from the solution", e10(lw)) + row("Leading exponential factor, e^(±2K/3)", e10((st.kind === "nb" ? 1 : -1) * 2 * K / 3));
  h += row("Waves beyond a₀", Math.abs(fl) < 1e-9 ? "expanding and contracting" : "expanding only") + "</table>";
  if (st.kind === "nb") h += '<div class="ty-verdict">No boundary. The solution is real and grows under the barrier. A smaller Λ gives a larger a₀ and a larger factor, so this proposal gives more weight to universes with a small Λ.</div>';
  else h += '<div class="ty-verdict">Tunneling. Beyond a₀ there is only the wave of an expanding universe, and under the barrier the solution decreases, as for a particle that passes through a barrier. A larger Λ gives a smaller barrier and a larger weight.</div>';
  $("out").innerHTML = h;
  $("val-r").textContent = num(st.r, 3) + " ℓ_P";
  $("btn-nb").classList.toggle("on", st.kind === "nb"); $("btn-tun").classList.toggle("on", st.kind === "tun");
  $("legend").innerHTML = '<span style="color:#009E73"><i></i>potential U(a)</span><span style="color:' + pal.a + '"><i></i>' + (st.kind === "tun" ? "real part of Ψ" : "Ψ") + "</span>" + (st.kind === "tun" ? '<span style="color:' + pal.b + '"><i></i>imaginary part of Ψ</span>' : "");
  fit($("side"), $("col"));
}
function sync() { $("rng-r").value = st.r; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.r = Math.max(0.8, Math.min(2.2, st.r)); sync(); update(); }
$("rng-r").addEventListener("input", (e) => set({ r: parseFloat(e.target.value) }));
$("btn-nb").addEventListener("click", () => set({ kind: "nb" }));
$("btn-tun").addEventListener("click", () => set({ kind: "tun" }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, Kof, solve, abs2, flux, index, lnWeight }; // for tests
