// The estimate of the energy density of empty space against the measured value, as a function of the shortest wavelength counted.
import { $, canvas2d, fit, num, sci, big, frame, tag, start } from "../toy.js";
import { LP, measured, estimate, lgRatio, lengthOfEnergy, agree, hbar, c, EV } from "./physics.js";

Shell.init({ root: "../", active: "vacuum", title: "Energy of empty space", subtitle: "the estimate of quantum field theory against the measured cosmological constant" });

const st = { lgL: Math.log10(LP) };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());
const MARKS = [[Math.log10(LP), "Planck length"], [Math.log10(lengthOfEnergy(1e12)), "accelerators, 1 TeV"], [-10, "atom"], [Math.log10(agree), "the two agree"]];

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), GREEN = "#009E73";
  const L = 90, R = W - 50, T = 110, B = H - 90, X = (lg) => L + (R - L) * (lg + 36) / 34, Y = (lg) => B - (B - T) * (lg + 20) / 138;
  if (B - T < 60) return;
  ctx.strokeStyle = pal.border; ctx.strokeRect(L, T, R - L, B - T);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (let e = -35; e <= -5; e += 5) { ctx.beginPath(); ctx.moveTo(X(e), B); ctx.lineTo(X(e), B + 5); ctx.stroke(); ctx.fillText(sci(Math.pow(10, e), 0), X(e), B + 16); }
  ctx.fillText("shortest wavelength ℓ that is counted, in m", (L + R) / 2, B + 38);
  ctx.textAlign = "right";
  for (let e = 0; e <= 110; e += 20) { ctx.beginPath(); ctx.moveTo(L, Y(e)); ctx.lineTo(L - 5, Y(e)); ctx.stroke(); ctx.fillText(e === 0 ? "1" : sci(Math.pow(10, e), 0), L - 8, Y(e)); }
  ctx.save(); ctx.translate(18, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("energy density, in J/m³", 0, 0); ctx.restore();
  // marks
  ctx.textAlign = "left";
  for (const [lg, name] of MARKS) { ctx.strokeStyle = pal.faint; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(X(lg), T); ctx.lineTo(X(lg), B); ctx.stroke(); ctx.setLineDash([]); ctx.save(); ctx.translate(X(lg) + 10, Y(Math.log10(measured)) - 12); ctx.rotate(-Math.PI / 2); ctx.fillStyle = pal.dim; ctx.fillText(name, 0, 0); ctx.restore(); }
  // measured value and estimate
  const lm = Math.log10(measured), le = Math.log10(estimate(Math.pow(10, st.lgL)));
  ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(L, Y(lm)); ctx.lineTo(R, Y(lm)); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = pal.a; ctx.lineWidth = 2.25; ctx.beginPath(); ctx.moveTo(X(-36), Y(Math.log10(estimate(1e-36)))); ctx.lineTo(X(-2), Y(Math.log10(estimate(1e-2)))); ctx.stroke();
  ctx.textAlign = "left"; tag(ctx, "measured: " + sci(measured, 1) + " J/m³", L + 8, Y(lm) + 13, GREEN, pal.bg);
  // the difference at the chosen length
  const x = X(st.lgL);
  ctx.strokeStyle = pal.warn; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, Y(le)); ctx.lineTo(x, Y(lm)); ctx.stroke();
  ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(x, Y(le), 5, 0, 2 * Math.PI); ctx.fill();
  ctx.textAlign = x > (L + R) / 2 ? "right" : "left";
  const d = le - lm;
  if (Math.abs(d) > 4) tag(ctx, (d > 0 ? "too large by a factor of " : "too small by a factor of ") + big(Math.abs(d), 0), x + (x > (L + R) / 2 ? -10 : 10), (Y(le) + Y(lm)) / 2, pal.warn, pal.bg);
}

function updateOut() {
  const l = Math.pow(10, st.lgL), e = estimate(l), d = lgRatio(l), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Shortest wavelength ℓ", sci(l, 1) + " m") + row("The same, in Planck lengths", num(l / LP, 2)) + row("Energy of one quantum of this wavelength, ħc/ℓ", num(hbar * c / l / EV, 2) + " eV");
  h += row("Estimate ħc/ℓ⁴", sci(e, 1) + " J/m³") + row("Measured value", sci(measured, 1) + " J/m³") + row("Estimate divided by measured value", big(d, 1)) + "</table>";
  if (d > 1) h += '<div class="ty-verdict bad">With all waves down to this length the estimate is larger than the measured value by a factor of ' + big(d, 0) + ".</div>";
  else if (d < -1) h += '<div class="ty-verdict">With only these long waves the estimate is below the measured value.</div>';
  else h += '<div class="ty-verdict">The estimate agrees with the measured value if only waves longer than about ' + num(agree * 1000, 2) + " mm are counted. Quantum field theory is tested at lengths far shorter than this.</div>";
  $("out").innerHTML = h;
  $("val-l").textContent = sci(l, 1) + " m";
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>estimate ħc/ℓ⁴</span><span style="color:#009E73"><i class="dash"></i>measured</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-l").value = st.lgL; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.lgL = Math.max(-35, Math.min(-3, st.lgL)); sync(); update(); }
$("rng-l").addEventListener("input", (e) => set({ lgL: parseFloat(e.target.value) }));
$("btn-planck").addEventListener("click", () => set({ lgL: Math.log10(LP) }));
$("btn-tev").addEventListener("click", () => set({ lgL: Math.log10(lengthOfEnergy(1e12)) }));
$("btn-atom").addEventListener("click", () => set({ lgL: -10 }));
$("btn-agree").addEventListener("click", () => set({ lgL: Math.log10(agree) }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, LP, measured, estimate, lgRatio, lengthOfEnergy, agree }; // for tests
