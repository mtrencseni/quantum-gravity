// One wave of a field during inflation: it oscillates while its wavelength is shorter than c/H and keeps its value afterwards.
import { $, canvas2d, fit, num, frame, tag, start } from "../toy.js";
import { xOf, wave, envelope, lambdaOverHorizon } from "./physics.js";

Shell.init({ root: "../", active: "inflation", title: "A wave during inflation", subtitle: "a quantum fluctuation that stops oscillating and keeps its value" });

const NMAX = 8, st = { Nx: 3.5, N: 0, th: 0.5 };
let pal = {}, timer = 0;
const view = canvas2d($("canvas"), $("view"), () => draw());

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), GREEN = "#009E73";
  const L = 90, R = W - 40, x = xOf(st.N, st.Nx), frozen = x < 1;
  // (1) the wave in space: a window of 12 c/H
  const T0 = 104, B0 = T0 + Math.max(60, H * 0.16), mid = (T0 + B0) / 2, WIN = 12, lam = lambdaOverHorizon(st.N, st.Nx), f = wave(st.N, st.Nx, st.th), CL = 3;
  ctx.strokeStyle = pal.border; ctx.strokeRect(L, T0, R - L, B0 - T0);
  ctx.save(); ctx.beginPath(); ctx.rect(L, T0, R - L, B0 - T0); ctx.clip();
  ctx.strokeStyle = pal.faint; ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(R, mid); ctx.stroke();
  ctx.strokeStyle = pal.a; ctx.lineWidth = 2.25; ctx.beginPath();
  for (let i = 0; i <= 600; i++) { const d = WIN * i / 600, y = mid - (B0 - T0) / 2 * Math.max(-1.2, Math.min(1.2, f * Math.cos(2 * Math.PI * d / lam) / CL)); if (i) ctx.lineTo(L + (R - L) * i / 600, y); else ctx.moveTo(L + (R - L) * i / 600, y); }
  ctx.stroke(); ctx.restore();
  // ruler of the length c/H
  const ru = (R - L) / WIN;
  ctx.strokeStyle = GREEN; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(L + 8, B0 + 10); ctx.lineTo(L + 8 + ru, B0 + 10); ctx.stroke();
  ctx.fillStyle = GREEN; ctx.textAlign = "left"; ctx.fillText("c/H", L + 14 + ru, B0 + 10);
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("the wave", L - 8, mid - 7); ctx.fillText("in space", L - 8, mid + 7);
  // common time axis for (2) and (3)
  const P0 = B0 + 34, PB = H - 86, h1 = (PB - P0) * 0.36, T1 = P0, B1 = P0 + h1, T2 = B1 + 22, B2 = PB, X = (N) => L + (R - L) * N / NMAX;
  if (B2 - T2 < 40) return;
  // (2) lengths, logarithmic
  const lg = (v) => Math.log10(v), y1 = (v) => B1 - (B1 - T1) * (lg(v) + 1.3) / 4.3;
  ctx.lineWidth = 1; ctx.strokeStyle = pal.border; ctx.strokeRect(L, T1, R - L, B1 - T1);
  ctx.save(); ctx.beginPath(); ctx.rect(L, T1, R - L, B1 - T1); ctx.clip();
  ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L, y1(1)); ctx.lineTo(R, y1(1)); ctx.stroke();
  ctx.strokeStyle = pal.a; ctx.lineWidth = 2.25; ctx.beginPath(); ctx.moveTo(X(0), y1(lambdaOverHorizon(0, st.Nx))); ctx.lineTo(X(NMAX), y1(lambdaOverHorizon(NMAX, st.Nx))); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("c/H", L - 8, y1(1)); ctx.fillText("length", L - 8, T1 + 8); ctx.fillText("(log)", L - 8, T1 + 22);
  ctx.textAlign = "left"; tag(ctx, "wavelength λ, grows as e^(Ht)", L + 10, T1 + 12, pal.a, pal.bg);
  // (3) value of the wave at one place
  const YM = 10, y2 = (v) => (T2 + B2) / 2 - (B2 - T2) / 2 * v / YM;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(L, T2, R - L, B2 - T2);
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("0", L - 8, y2(0)); ctx.fillText("value", L - 8, T2 + 8);
  ctx.textAlign = "center";
  for (let n = 0; n <= NMAX; n++) { ctx.beginPath(); ctx.moveTo(X(n), B2); ctx.lineTo(X(n), B2 + 5); ctx.stroke(); ctx.fillText(n === 0 ? "0" : n + "/H", X(n), B2 + 16); }
  ctx.fillText("time", (L + R) / 2, B2 + 36);
  ctx.save(); ctx.beginPath(); ctx.rect(L, T2, R - L, B2 - T2); ctx.clip();
  ctx.strokeStyle = pal.faint; ctx.beginPath(); ctx.moveTo(L, y2(0)); ctx.lineTo(R, y2(0)); ctx.stroke();
  ctx.strokeStyle = pal.faint; ctx.setLineDash([3, 4]);
  for (const sgn of [1, -1]) { ctx.beginPath(); for (let i = 0; i <= 400; i++) { const N = NMAX * i / 400, y = y2(sgn * envelope(N, st.Nx)); if (i) ctx.lineTo(X(N), y); else ctx.moveTo(X(N), y); } ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.strokeStyle = pal.a; ctx.lineWidth = 2.25; ctx.beginPath();
  for (let i = 0; i <= 2400; i++) { const N = NMAX * i / 2400, y = y2(wave(N, st.Nx, st.th)); if (i) ctx.lineTo(X(N), y); else ctx.moveTo(X(N), y); }
  ctx.stroke(); ctx.restore();
  // the moment at which lambda/2pi = c/H, and the present time
  ctx.strokeStyle = pal.dim; ctx.setLineDash([6, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(st.Nx), T1); ctx.lineTo(X(st.Nx), B2); ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign = "left"; tag(ctx, "λ/2π = c/H", X(st.Nx) + 6, B1 - 10, pal.dim, pal.bg);
  ctx.textAlign = "right"; tag(ctx, frozen ? "now: the wave keeps its value" : "now: the wave oscillates", R - 8, B2 - 12, pal.dim, pal.bg);
  ctx.strokeStyle = pal.warn; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(st.N), T1); ctx.lineTo(X(st.N), B2); ctx.stroke();
  ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(X(st.N), y2(Math.max(-YM, Math.min(YM, f))), 4.5, 0, 2 * Math.PI); ctx.fill();
}

function updateOut() {
  const x = xOf(st.N, st.Nx), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Growth of the scale factor since the start", num(Math.exp(st.N), 3)) + row("Wavelength λ, in units of c/H", num(lambdaOverHorizon(st.N, st.Nx), 3));
  h += row("Size of the fluctuation (dashed), in units of its late value", num(envelope(st.N, st.Nx), 3)) + row("Value of this wave now", num(wave(st.N, st.Nx, st.th), 3)) + row("Value that it keeps", num(Math.cos(st.th), 3)) + "</table>";
  if (x > 3) h += '<div class="ty-verdict">λ/2π is shorter than c/H. The wave oscillates as it would in a spacetime that does not expand, and its size falls as the scale factor grows.</div>';
  else if (x > 0.3) h += '<div class="ty-verdict">λ/2π is passing c/H. The friction term of the expansion is now as large as the term that makes the wave oscillate.</div>';
  else h += '<div class="ty-verdict bad">λ/2π is longer than c/H. The wave no longer oscillates. It keeps the value that the fluctuation had, while the expansion stretches it further.</div>';
  $("out").innerHTML = h;
  $("val-x").textContent = num(lambdaOverHorizon(0, st.Nx), 2) + " c/H"; $("val-n").textContent = num(st.N, 3);
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>the wave</span><span style="color:#009E73"><i></i>the distance c/H</span><span style="color:' + pal.faint + '"><i class="dash"></i>size of the fluctuation</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-x").value = 7 - st.Nx; $("rng-n").value = st.N; }
function update() { draw(); updateOut(); }
function set(o, keep) {
  if (!keep) cancelAnimationFrame(timer);
  Object.assign(st, o);
  st.Nx = Math.max(2, Math.min(5, st.Nx)); st.N = Math.max(0, Math.min(NMAX, st.N));
  sync(); update();
}
function play() {
  cancelAnimationFrame(timer);
  const t0 = performance.now(), n0 = st.N >= NMAX - 0.01 ? 0 : st.N;
  const tick = (t) => { const N = Math.min(NMAX, n0 + (t - t0) / 1500); set({ N }, true); if (N < NMAX) timer = requestAnimationFrame(tick); };
  timer = requestAnimationFrame(tick);
}
// the slider gives the wavelength at the start: a longer wave passes c/H earlier
$("rng-x").addEventListener("input", (e) => set({ Nx: 7 - parseFloat(e.target.value) }));
$("rng-n").addEventListener("input", (e) => set({ N: parseFloat(e.target.value) }));
$("btn-play").addEventListener("click", play);
$("btn-phase").addEventListener("click", () => set({ th: (st.th + 2.399963) % (2 * Math.PI) }));
$("btn-reset").addEventListener("click", () => set({ N: 0 }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, xOf, wave, envelope, lambdaOverHorizon }; // for tests
