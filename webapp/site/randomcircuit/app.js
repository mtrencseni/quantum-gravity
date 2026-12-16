// Random evolution of K qubits: the entanglement entropy of half the qubits and the number of gates, step by step.
import { $, canvas2d, fit, num, big, frame, tag, start } from "../toy.js";
import { rng, randomGate, basisState, applyStep, randomPairing, entanglementEntropy, pageAverage, counts, norm2 } from "../qsim.js";

Shell.init({ root: "../", active: "randomcircuit", title: "Random circuit", subtitle: "the entropy stops growing, the number of gates does not" });

const st = { K: 8, seed: 1, running: false };
let pal = {}, gate, state, rand, hist, recent, timer = 0;
const view = canvas2d($("canvas"), $("view"), () => draw());
const smax = () => (st.K / 2) * Math.log(2), page = () => pageAverage(1 << (st.K / 2), 1 << (st.K / 2));

function reset() {
  gate = randomGate(st.seed); state = basisState(st.K); rand = rng(1000 + st.seed);
  hist = [0]; recent = [];           // hist[t] is the entropy after t steps
}
export function step(n = 1) {
  for (let i = 0; i < n; i++) {
    const p = randomPairing(st.K, rand);
    applyStep(state, st.K, gate, p);
    hist.push(entanglementEntropy(state, st.K, st.K / 2));
    recent.push(p); if (recent.length > 60) recent.shift();
  }
}

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal);
  const L = 70, R = W - 40, t = hist.length - 1, K = st.K;
  // the last steps of the circuit
  const T = 86, gap = Math.max(7, Math.min(16, (H * 0.2) / K)), cw = 30, fitN = Math.max(1, Math.floor((R - L - 10) / cw)), shown = recent.slice(-fitN);
  const Y = (q) => T + (q - 1) * gap;
  ctx.strokeStyle = pal.faint;
  for (let q = 1; q <= K; q++) { ctx.beginPath(); ctx.moveTo(L, Y(q)); ctx.lineTo(R, Y(q)); ctx.stroke(); }
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("qubit 1", L - 8, Y(1)); ctx.fillText("qubit " + K, L - 8, Y(K));
  shown.forEach((p, i) => {
    const x0 = L + 10 + (i + 0.5) * cw;
    p.forEach(([a, b], j) => {
      const x = x0 + (j - (p.length - 1) / 2) * (cw - 8) / p.length, col = j % 2 ? pal.b : pal.a;
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, Y(a)); ctx.lineTo(x, Y(b)); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, Y(a), 2.6, 0, 2 * Math.PI); ctx.fill(); ctx.fillRect(x - 2.4, Y(b) - 2.4, 4.8, 4.8);
    });
  });
  ctx.lineWidth = 1; ctx.fillStyle = pal.dim; ctx.textAlign = "left";
  ctx.fillText(t === 0 ? "no steps yet" : "steps " + (t - shown.length + 1) + " to " + t, L, Y(K) + 18);
  // the two plots on a common time axis
  const P0 = Y(K) + 50, PB = H - 90, mid = P0 + (PB - P0) * 0.5, T1 = P0, B1 = mid - 22, T2 = mid + 22, B2 = PB;
  let xmax = 40; while (xmax < t) xmax *= 2;
  const X = (v) => L + (R - L) * v / xmax;
  const est = counts(K, 4), gmaxPlot = xmax * K / 2;
  const axes = (Tp, Bp, label) => {
    ctx.strokeStyle = pal.border; ctx.strokeRect(L, Tp, R - L, Bp - Tp);
    ctx.save(); ctx.translate(16, (Tp + Bp) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillStyle = pal.dim; ctx.fillText(label, 0, 0); ctx.restore();
  };
  if (B1 - T1 > 40) {
    // entanglement entropy
    const S = smax(), Y1 = (v) => B1 - (B1 - T1) * v / (S * 1.12);
    axes(T1, B1, "entropy");
    ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("0", L - 8, Y1(0)); ctx.fillText(num(S, 3), L - 8, Y1(S));
    ctx.strokeStyle = pal.dim; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(L, Y1(S)); ctx.lineTo(R, Y1(S)); ctx.stroke();
    ctx.strokeStyle = pal.faint; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(L, Y1(page())); ctx.lineTo(R, Y1(page())); ctx.stroke(); ctx.setLineDash([]);
    ctx.textAlign = "right"; ctx.fillStyle = pal.dim; ctx.fillText("largest value, (K/2) log 2", R - 6, Y1(S) - 9);
    ctx.strokeStyle = pal.a; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= t; i++) { if (i) ctx.lineTo(X(i), Y1(hist[i])); else ctx.moveTo(X(i), Y1(hist[i])); } ctx.stroke();
    ctx.fillStyle = pal.a; ctx.beginPath(); ctx.arc(X(t), Y1(hist[t]), 4, 0, 2 * Math.PI); ctx.fill();
    ctx.textAlign = "right"; ctx.fillText("entanglement entropy of qubits 1 to " + K / 2, R - 6, B1 - 12);
    tag(ctx, "dotted: average of a random state", R - 6, B1 - 30, pal.dim, pal.bg);
    // gates
    const Y2 = (v) => B2 - (B2 - T2) * v / (gmaxPlot * 1.12);
    axes(T2, B2, "gates"); ctx.lineWidth = 1;
    ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("0", L - 8, Y2(0)); ctx.fillText(String(gmaxPlot), L - 8, Y2(gmaxPlot));
    ctx.textAlign = "center";
    for (let i = 0; i <= 4; i++) { const v = xmax * i / 4; ctx.strokeStyle = pal.border; ctx.beginPath(); ctx.moveTo(X(v), B2); ctx.lineTo(X(v), B2 + 5); ctx.stroke(); ctx.fillText(String(v), X(v), B2 + 16); }
    ctx.fillText("time, in steps", (L + R) / 2, B2 + 36);
    if (est.gates <= gmaxPlot * 1.1) {
      ctx.strokeStyle = pal.dim; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(L, Y2(est.gates)); ctx.lineTo(R, Y2(est.gates)); ctx.stroke(); ctx.setLineDash([]);
      ctx.textAlign = "left"; tag(ctx, "dashed: estimate of the largest complexity, " + est.gates + " gates", L + 8, T2 + 30, pal.dim, pal.bg);
    }
    ctx.strokeStyle = pal.b; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y2(0)); ctx.lineTo(X(t), Y2(t * K / 2)); ctx.stroke();
    ctx.fillStyle = pal.b; ctx.beginPath(); ctx.arc(X(t), Y2(t * K / 2), 4, 0, 2 * Math.PI); ctx.fill();
    ctx.textAlign = "left"; ctx.fillText("gates applied, K/2 for each step", L + 8, T2 + 12);
  }
}

function updateOut() {
  const t = hist.length - 1, K = st.K, est = counts(K, 4), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Amplitudes of the state, 2ᴷ", 1 << K) + row("Steps", t) + row("Gates applied", t * K / 2);
  h += row("Entanglement entropy of half the qubits", hist[t].toFixed(3)) + row("Largest value, (K/2) log 2", smax().toFixed(3)) + row("Average of a random state", page().toFixed(3));
  h += row("Estimate of the largest complexity, m = 4", num(est.gates, 3) + " gates") + row("Steps until then", num(est.steps, 3)) + "</table>";
  const sat = hist[t] > page() - 0.25;
  if (t === 0) h += '<div class="ty-verdict">The qubits start in the state |00…0⟩, in which they are not entangled.</div>';
  else if (!sat) h += '<div class="ty-verdict">The steps entangle the qubits with each other, and the entropy of half of them grows.</div>';
  else if (t < est.steps) h += '<div class="ty-verdict">The entropy has reached its range near the largest value and only fluctuates. The number of gates keeps growing, for about ' + num(est.steps - t, 2) + " more steps on the estimate.</div>";
  else h += '<div class="ty-verdict bad">The circuit now has more gates than the estimate of the largest complexity. The number of gates applied has passed the counting estimate. A shorter circuit that produces nearly the same unitary may exist from here on. This page does not search for one, so it does not show that the complexity has stopped growing.</div>';
  $("out").innerHTML = h;
  $("val-k").textContent = K; $("btn-run").textContent = st.running ? "Pause" : "Run"; $("btn-run").classList.toggle("on", st.running);
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>entanglement entropy</span><span style="color:' + pal.b + '"><i></i>gates applied</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-k").value = st.K; }
function update() { draw(); updateOut(); }
function run(on) {
  st.running = on; clearInterval(timer);
  if (on) timer = setInterval(() => { step(1); update(); if (hist.length > 4000) run(false); }, st.K >= 12 ? 160 : 90);
  update();
}
function set(o) { const re = "K" in o || "seed" in o; Object.assign(st, o); if (re) { run(false); reset(); } sync(); update(); }
$("rng-k").addEventListener("input", (e) => set({ K: parseInt(e.target.value, 10) }));
$("btn-step").addEventListener("click", () => { step(1); update(); });
$("btn-run").addEventListener("click", () => run(!st.running));
$("btn-reset").addEventListener("click", () => { run(false); reset(); update(); });
$("btn-gate").addEventListener("click", () => set({ seed: st.seed + 1 }));
reset(); sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, step: (n) => { step(n); update(); }, hist: () => hist, norm: () => norm2(state), smax, page, counts }; // for tests
