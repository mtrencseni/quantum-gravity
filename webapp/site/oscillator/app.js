// Quantum oscillator: a state with exactly n quanta, and a wave with N quanta on average.
import { $, palette, canvas2d, fit, num, sci, start } from "../toy.js";
import { densityN, densityC, center, poisson } from "./physics.js";

Shell.init({ root: "../", active: "oscillator", title: "Quantum oscillator", subtitle: "from single quanta to a classical oscillation" });

const st = { mode: "coh", n: 3, N: 12, t: 0 };
let pal = {}, raf = 0, last = 0;
const view = canvas2d($("canvas"), $("view"), () => draw());
const hist = canvas2d($("hist"), $("hist"), () => drawHist());
const quanta = () => (st.mode === "num" ? st.n : st.N);

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "center";
  const Q = quanta(), amp = Math.sqrt(2 * Q + 1);            // classical turning point at the energy Q + 1/2
  const xm = Math.max(4.2, 1.3 * amp + 1.5), em = xm * xm / 2;
  const L = 50, R = W - 30, T = 120, B = Math.max(T + 150, H * 0.6);
  const X = (x) => (L + R) / 2 + x * (R - L) / (2 * xm), Y = (e) => B - e * (B - T) / em;
  // potential and energies
  ctx.strokeStyle = pal.text; ctx.lineWidth = 1.75; ctx.beginPath();
  for (let i = 0; i <= 200; i++) { const x = -xm + 2 * xm * i / 200; if (i) ctx.lineTo(X(x), Y(x * x / 2)); else ctx.moveTo(X(x), Y(x * x / 2)); }
  ctx.stroke();
  const nl = Math.floor(em - 0.5);
  if (nl <= 80) {
    ctx.strokeStyle = pal.border; ctx.lineWidth = 1;
    for (let k = 0; k <= nl; k++) { const e = k + 0.5, w = Math.sqrt(2 * e); ctx.beginPath(); ctx.moveTo(X(-w), Y(e)); ctx.lineTo(X(w), Y(e)); ctx.stroke(); }
  }
  const E = Q + 0.5, w = Math.sqrt(2 * E);
  ctx.strokeStyle = pal.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(-w), Y(E)); ctx.lineTo(X(w), Y(E)); ctx.stroke();
  ctx.fillStyle = pal.accent; ctx.textAlign = "center";
  ctx.fillText(st.mode === "num" ? "E = (" + st.n + " + ½) ħω" : "mean energy (" + num(st.N) + " + ½) ħω", (L + R) / 2, Y(E) - 11);
  // probability of the position, drawn upward from the bottom of the well
  const f = st.mode === "num" ? (x) => densityN(st.n, x) : (x) => densityC(st.N, st.t, x);
  let fmax = 0; const pts = [];
  const NP = 600;
  for (let i = 0; i <= NP; i++) { const x = -xm + 2 * xm * i / NP, v = f(x); pts.push([x, v]); fmax = Math.max(fmax, v); }
  const hgt = 0.42 * (B - T);
  ctx.beginPath(); ctx.moveTo(X(-xm), B);
  for (const [x, v] of pts) ctx.lineTo(X(x), B - (st.mode === "num" ? v / fmax : v * Math.sqrt(Math.PI)) * hgt);
  ctx.lineTo(X(xm), B); ctx.closePath();
  ctx.fillStyle = pal.a; ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = pal.a; ctx.lineWidth = 1.5; ctx.stroke();
  if (st.mode === "coh") {   // the packet is narrower than a pixel for very large N
    const xc = X(center(st.N, st.t));
    ctx.strokeStyle = pal.a; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xc, B); ctx.lineTo(xc, B - hgt); ctx.stroke();
  }
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(R, B); ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "center"; ctx.fillText("position q", (L + R) / 2, B + 14);
  // ---- position against time, in units of the classical swing
  const T2 = B + 70, B2 = H - 60, mid = (T2 + B2) / 2, hh = (B2 - T2) / 2 * 0.8;
  ctx.fillStyle = pal.text; ctx.font = "600 13px Inter, sans-serif"; ctx.textAlign = "left";
  ctx.fillText("Position against time, in units of the size of the classical swing", L, T2 - 22);
  ctx.font = "12px Inter, sans-serif";
  ctx.strokeStyle = pal.border; ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(R, mid); ctx.stroke();
  const A = Math.sqrt(2 * Math.max(Q, 1e-9)), TX = (u) => L + (R - L) * u, cyc = 2.5;
  const mean = (u) => (st.mode === "num" ? 0 : Math.cos(st.t + u * cyc * 2 * Math.PI));
  // spread of the position: fixed for the wave, the whole swing for the state with n quanta
  const spread = st.mode === "num" ? Math.sqrt(st.n + 0.5) / Math.sqrt(2 * st.n + 1) : Math.min(1.2, (1 / Math.SQRT2) / A);
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) { const u = i / 200; ctx.lineTo(TX(u), mid - (mean(u) + spread) * hh); }
  for (let i = 200; i >= 0; i--) { const u = i / 200; ctx.lineTo(TX(u), mid - (mean(u) - spread) * hh); }
  ctx.closePath(); ctx.fillStyle = pal.a; ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = pal.a; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 200; i++) { const u = i / 200; if (i) ctx.lineTo(TX(u), mid - mean(u) * hh); else ctx.moveTo(TX(u), mid - mean(u) * hh); }
  ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "center"; ctx.fillText("time", (L + R) / 2, B2 + 6);
}

function drawHist() {
  const { ctx, W, H } = hist;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H);
  ctx.font = "11px Inter, sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "center";
  const L = 14, R = W - 14, B = H - 22, T = 10;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(R, B); ctx.stroke();
  ctx.fillStyle = pal.a;
  if (st.mode === "num") {
    const lo = Math.max(0, st.n - 6), hi = lo + 12, bw = (R - L) / 13;
    for (let k = lo; k <= hi; k++) { const x = L + bw * (k - lo + 0.5); if (k === st.n) ctx.fillRect(x - bw * 0.35, T, bw * 0.7, B - T); ctx.fillStyle = pal.dim; ctx.fillText(String(k), x, B + 11); ctx.fillStyle = pal.a; }
  } else if (st.N <= 60) {
    const hi = Math.max(8, Math.ceil(st.N + 4 * Math.sqrt(st.N) + 2)), bw = (R - L) / (hi + 1);
    let pm = 0; const p = []; for (let k = 0; k <= hi; k++) { p.push(poisson(st.N, k)); pm = Math.max(pm, p[k]); }
    const stepLab = Math.ceil((hi + 1) / 12);
    for (let k = 0; k <= hi; k++) { const x = L + bw * (k + 0.5); ctx.fillRect(x - bw * 0.38, B - (B - T) * p[k] / pm, bw * 0.76, (B - T) * p[k] / pm); if (k % stepLab === 0) { ctx.fillStyle = pal.dim; ctx.fillText(String(k), x, B + 11); ctx.fillStyle = pal.a; } }
  } else {   // for a large N the distribution is a bell curve of width sqrt(N) around N
    ctx.beginPath(); ctx.moveTo(L, B);
    for (let i = 0; i <= 120; i++) { const z = -4 + 8 * i / 120; ctx.lineTo(L + (R - L) * i / 120, B - (B - T) * Math.exp(-z * z / 2)); }
    ctx.lineTo(R, B); ctx.closePath(); ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = pal.a; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = pal.dim;
    for (const z of [-3, 0, 3]) ctx.fillText(z === 0 ? "N" : "N " + (z < 0 ? "−" : "+") + " 3√N", L + (R - L) * (z + 4) / 8, B + 11);
  }
}

function updateOut() {
  let h;
  if (st.mode === "num") h = '<dl class="ty-kv"><dt>energy</dt><dd>(' + st.n + " + ½) ħω</dd><dt>number of quanta</dt><dd>exactly " + st.n + "</dd><dt>mean position</dt><dd>0 at all times</dd></dl>" +
    '<div class="ty-note">The probability of each position does not change with time. Nothing oscillates.</div>';
  else {
    const N = st.N;
    h = '<dl class="ty-kv"><dt>mean number of quanta N</dt><dd>' + num(N) + "</dd><dt>variation of the number, √N</dt><dd>" + num(Math.sqrt(N)) +
      "</dd><dt>relative variation, 1/√N</dt><dd>" + num(1 / Math.sqrt(N)) + "</dd><dt>spread of the position / swing</dt><dd>" + num(1 / (2 * Math.sqrt(N))) + "</dd></dl>" +
      (N >= 1e4 ? '<div class="ty-note">The packet is too narrow to be seen next to the swing. The oscillator moves like a classical one.</div>' :
        N < 0.25 ? '<div class="ty-note">With less than a quarter of a quantum on average the spread is larger than the swing.</div>' : "");
  }
  $("out").innerHTML = h;
  $("btn-num").classList.toggle("on", st.mode === "num"); $("btn-coh").classList.toggle("on", st.mode === "coh");
  $("rng-n").closest(".ty-row").style.display = st.mode === "num" ? "" : "none";
  $("rng-N").closest(".ty-row").style.display = st.mode === "coh" ? "" : "none";
  $("val-n").textContent = String(st.n); $("val-N").textContent = num(st.N);
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>probability of the position</span><span style="color:' + pal.accent + '"><i></i>energy</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-n").value = st.n; $("rng-N").value = Math.log10(Math.min(1e6, st.N)); }
function update() { draw(); drawHist(); updateOut(); }
function set(o) { Object.assign(st, o); st.n = Math.max(0, Math.min(40, Math.round(st.n))); st.N = Math.max(0.1, st.N); sync(); update(); loop(); }
// the wave oscillates; the state with exactly n quanta does not change
function loop() {
  if (raf) return;
  last = performance.now();
  const step = (now) => {
    raf = 0;
    if (st.mode !== "coh") return;
    st.t = (st.t + (now - last) / 1000 * 1.6) % (2 * Math.PI); last = now;
    draw();
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
$("btn-num").addEventListener("click", () => set({ mode: "num" }));
$("btn-coh").addEventListener("click", () => set({ mode: "coh" }));
$("rng-n").addEventListener("input", (e) => set({ n: parseInt(e.target.value, 10) }));
$("rng-N").addEventListener("input", (e) => set({ N: parseFloat(Math.pow(10, parseFloat(e.target.value)).toPrecision(3)) }));
$("btn-gw").addEventListener("click", () => set({ mode: "coh", N: 2.4e26 }));
sync();
start({ pal: (p) => { pal = p; }, update });
loop();
window.__app = { st, set, densityN, densityC, poisson }; // for tests
