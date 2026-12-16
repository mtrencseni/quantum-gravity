// A circuit for four qubits, built step by step, and the count of circuits against the count of unitaries.
import { $, canvas2d, fit, num, big, frame, sup, start } from "../toy.js";
import { randomGate, basisState, applyStep, PAIRINGS4, counts, rng } from "../qsim.js";

Shell.init({ root: "../", active: "circuits", title: "Circuit builder", subtitle: "how many circuits there are, and how many unitaries" });

const K = 4, C4 = counts(4, 4), LG12 = Math.log10(12);
const st = { steps: [0, 5, 10], seed: 1, K: 4, m: 4 };
let pal = {}, gate = randomGate(st.seed), U = null;
const view = canvas2d($("canvas"), $("view"), () => draw());
const name = (p) => p.map(([a, b]) => "(" + a + "," + b + ")").join(" ");

// The unitary of the circuit: column j is the circuit applied to the basis state j.
export function unitary(steps, g) {
  const re = new Float64Array(256), im = new Float64Array(256);
  for (let j = 0; j < 16; j++) {
    const s = basisState(K, j);
    for (const i of steps) applyStep(s, K, g, PAIRINGS4[i]);
    for (let r = 0; r < 16; r++) { re[16 * r + j] = s.re[r]; im[16 * r + j] = s.im[r]; }
  }
  return { re, im };
}

function drawGate(ctx, x, ya, yb, col) {
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, ya); ctx.lineTo(x, yb); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, ya, 5.5, 0, 2 * Math.PI); ctx.fill();
  ctx.fillRect(x - 5, yb - 5, 10, 10);
}

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal);
  const L = 60, R = W - 30, D = st.steps.length;
  // the circuit
  const T = 96, gap = Math.max(22, Math.min(40, H * 0.05)), cw = 40, fitN = Math.max(1, Math.floor((R - L - 20) / cw)), first = Math.max(0, D - fitN);
  const Y = (q) => T + (q - 1) * gap;
  ctx.strokeStyle = pal.faint; ctx.fillStyle = pal.dim; ctx.textAlign = "right";
  for (let q = 1; q <= 4; q++) { ctx.beginPath(); ctx.moveTo(L, Y(q)); ctx.lineTo(R, Y(q)); ctx.stroke(); ctx.fillText("qubit " + q, L - 8, Y(q)); }
  ctx.textAlign = "center";
  for (let i = first; i < D; i++) {
    const x = L + 20 + (i - first + 0.5) * cw, [p1, p2] = PAIRINGS4[st.steps[i]];
    drawGate(ctx, x - 7, Y(p1[0]), Y(p1[1]), pal.a); drawGate(ctx, x + 7, Y(p2[0]), Y(p2[1]), pal.b);
    if (D - first <= 30 || (i + 1) % 5 === 0) { ctx.fillStyle = pal.dim; ctx.fillText(String(i + 1), x, Y(4) + 22); }
  }
  ctx.fillStyle = pal.dim; ctx.textAlign = "left";
  ctx.fillText(D === 0 ? "no steps yet: choose a pairing on the right" : first > 0 ? "steps " + (first + 1) + " to " + D + " of " + D + " (the earlier steps are not drawn)" : "step", L, Y(4) + 42);
  // the unitary
  const T2 = Y(4) + 84, avail = H - T2 - 60;
  if (avail > 90 && U) {
    const cell = Math.max(5, Math.min(16, Math.floor(Math.min(avail - 190, R - L) / 16))), gx = L, gy = T2 + 6;
    ctx.fillStyle = pal.text; ctx.textAlign = "left"; ctx.fillText("unitary of the circuit so far, 16 × 16", gx, T2 - 12);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
      const a = Math.hypot(U.re[16 * r + c], U.im[16 * r + c]), ph = Math.atan2(U.im[16 * r + c], U.re[16 * r + c]) * 180 / Math.PI;
      ctx.fillStyle = pal.alt; ctx.fillRect(gx + c * cell, gy + r * cell, cell - 1, cell - 1);
      ctx.fillStyle = "hsla(" + ((ph + 360) % 360).toFixed(0) + ",75%," + (pal.dark ? 60 : 45) + "%," + Math.min(1, a * 1.6).toFixed(3) + ")";
      ctx.fillRect(gx + c * cell, gy + r * cell, cell - 1, cell - 1);
    }
    // the two counts as bars
    const bx = L, bw = R - L - 30, lgC = D * LG12, max = Math.max(160, lgC + 8), X = (v) => bx + bw * v / max;
    if (avail > 290) {
      const by = gy + 16 * cell + 44, bh = 18;
      ctx.fillStyle = pal.text; ctx.textAlign = "left";
      ctx.fillText("circuits with " + D + " step" + (D === 1 ? "" : "s") + ": 12" + (D === 1 ? "" : sup(D)) + " = " + big(lgC), bx, by - 12);
      ctx.fillStyle = pal.a; ctx.fillRect(bx, by, Math.max(2, X(lgC) - bx), bh);
      ctx.fillStyle = pal.text; ctx.fillText("unitaries of four qubits at m = 4: 4²⁵⁵ = " + big(C4.logUnitaries), bx, by + bh + 30);
      ctx.fillStyle = pal.b; ctx.fillRect(bx, by + bh + 42, X(C4.logUnitaries) - bx, bh);
      ctx.strokeStyle = pal.border; ctx.fillStyle = pal.dim; ctx.textAlign = "center";
      for (let v = 0; v <= max; v += 40) { ctx.beginPath(); ctx.moveTo(X(v), by + 2 * bh + 42); ctx.lineTo(X(v), by + 2 * bh + 48); ctx.stroke(); ctx.fillText(big(v), X(v), by + 2 * bh + 60); }
      ctx.textAlign = "left"; ctx.fillText("logarithmic scale", bx, by + 2 * bh + 82);
    }
  }
}

function updateOut() {
  const D = st.steps.length, lgC = D * LG12, row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Steps, D", D) + row("Gates", 2 * D) + row("Circuits with D steps, 12ᴰ", big(lgC)) + row("Unitaries to reach, 4²⁵⁵", big(C4.logUnitaries));
  h += row("Steps needed, 255 log 4 / log 12", num(C4.stepsExact, 4)) + "</table>";
  if (D < C4.steps) h += '<div class="ty-verdict bad">The circuits with ' + D + " steps produce at most " + big(lgC) + " unitaries, which is at most 1 in " + big(C4.logUnitaries - lgC) + " of all. At least " + (C4.steps - D) + " more step" + (C4.steps - D === 1 ? " is" : "s are") + " needed to reach every unitary.</div>";
  else h += '<div class="ty-verdict">With ' + D + " steps there are at least as many circuits as unitaries: " + C4.steps + " steps, or " + C4.gates + " gates, is the smallest number for which this holds.</div>";
  $("out").innerHTML = h;
  const k = counts(st.K, st.m);
  let g = '<table class="ty-tab">';
  g += row("Parameters of a unitary, 4ᴷ − 1", num(k.params, 6)) + row("Ways to pair the qubits in a step, d", num(k.d, 6));
  g += row("Unitaries, m to the power 4ᴷ − 1", big(k.logUnitaries)) + row("Steps needed", num(k.steps, 4)) + row("Gates needed", num(k.gates, 4)) + "</table>";
  $("out2").innerHTML = g;
  $("val-k").textContent = st.K; $("val-mm").textContent = st.m;
  for (const b of document.querySelectorAll("#pairs .btn")) b.classList.toggle("on", D > 0 && +b.dataset.i === st.steps[D - 1]);
  $("legend").innerHTML = '<span style="color:' + pal.a + '">● ■ gate on the first pair</span><span style="color:' + pal.b + '">● ■ gate on the second pair</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-k").value = st.K; $("rng-mm").value = st.m; }
function update() { U = unitary(st.steps, gate); draw(); updateOut(); }
function set(o) { if ("seed" in o) gate = randomGate(o.seed); Object.assign(st, o); sync(); update(); }
PAIRINGS4.forEach((p, i) => {
  const b = document.createElement("button");
  b.className = "btn"; b.dataset.i = i; b.textContent = name(p); b.style.padding = "0.25rem 0.125rem";
  b.addEventListener("click", () => set({ steps: st.steps.concat(i) }));
  $("pairs").appendChild(b);
});
let seedR = 11;
const randomSteps = (n) => { const r = rng(seedR++), out = []; for (let i = 0; i < n; i++) out.push(Math.floor(r() * 12)); return out; };
$("btn-undo").addEventListener("click", () => set({ steps: st.steps.slice(0, -1) }));
$("btn-clear").addEventListener("click", () => set({ steps: [] }));
$("btn-rand").addEventListener("click", () => set({ steps: st.steps.concat(randomSteps(10)) }));
$("btn-full").addEventListener("click", () => set({ steps: st.steps.length >= C4.steps ? st.steps.slice(0, C4.steps) : st.steps.concat(randomSteps(C4.steps - st.steps.length)) }));
$("btn-gate").addEventListener("click", () => set({ seed: st.seed + 1 }));
$("rng-k").addEventListener("input", (e) => set({ K: parseInt(e.target.value, 10) }));
$("rng-mm").addEventListener("input", (e) => set({ m: parseInt(e.target.value, 10) }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, unitary, counts, PAIRINGS4, gate: () => gate }; // for tests
