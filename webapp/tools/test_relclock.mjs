// Checks of the toy model "Clock inside the system" (Section 5.5). Imports the physics only; no server is needed.
import { TMAX, CLOCKS, KINDS, PRESETS, q, clock, relabel, state, relation, sAtT, qAtT } from "../site/relclock/physics.js";
const fails = [];
let count = 0;
const check = (name, ok, info = "") => { count++; if (!ok) fails.push(name + (info !== "" ? ": " + info : "")); };
// every relabeling that the page can set: the presets, and the range of the slider for both kinds
const labels = Object.entries(PRESETS).map(([name, p]) => [name, p.kind, p.w]);
for (const kind of KINDS) for (let i = -20; i <= 20; i++) labels.push([kind + " w=" + i / 20, kind, i / 20]);
const N = 4000;
// 1. every relabeling is increasing and covers the same range, 0 to 1
for (const [name, kind, w] of labels) {
  check(name + " starts at 0", Math.abs(relabel(kind, w, 0)) < 1e-12, relabel(kind, w, 0));
  check(name + " ends at 1", Math.abs(relabel(kind, w, 1) - 1) < 1e-12, relabel(kind, w, 1));
  let inc = true, finite = true;
  for (let i = 1; i <= N; i++) { const a = relabel(kind, w, (i - 1) / N), b = relabel(kind, w, i / N); if (!(b > a)) inc = false; if (!isFinite(b)) finite = false; }
  check(name + " is increasing", inc); check(name + " is finite", finite);
}
check("the uniform preset is the identity", [0, 0.25, 0.5, 0.9, 1].every((t) => relabel("exp", 0, t) === t));
check("the presets differ", new Set(Object.values(PRESETS).map((p) => relabel(p.kind, p.w, 0.3).toFixed(6))).size === 4);
check("faster at the start", relabel(PRESETS.start.kind, PRESETS.start.w, 0.2) > 0.2 && relabel(PRESETS.end.kind, PRESETS.end.w, 0.2) < 0.2);
// 2. both clocks increase everywhere and cover the same range of readings
for (const c of CLOCKS) {
  let inc = true;
  for (let i = 1; i <= N; i++) if (!(clock(c, i / N) > clock(c, (i - 1) / N))) inc = false;
  check("clock " + c + " is increasing", inc);
  check("clock " + c + " range", clock(c, 0) === 0 && Math.abs(clock(c, 1) - TMAX) < 1e-12, clock(c, 1));
  let inv = 0;
  for (let i = 0; i <= 200; i++) inv = Math.max(inv, Math.abs(sAtT(c, clock(c, i / 200)) - i / 200));
  check("clock " + c + " is inverted", inv < 1e-12, inv);
}
// 3. the relation q(T) sampled under each relabeling agrees with the relation under the uniform label
const lerp = (pts, T) => {                                         // the sampled relation as a function of T
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m][0] <= T) lo = m; else hi = m; }
  const [T0, q0] = pts[lo], [T1, q1] = pts[hi];
  return q0 + (q1 - q0) * (T - T0) / (T1 - T0);
};
for (const c of CLOCKS) {
  const uni = relation("exp", 0, c, 20000);
  let e0 = 0;
  for (const [T, v] of uni) e0 = Math.max(e0, Math.abs(v - qAtT(c, T)));
  check("clock " + c + ": uniform label against the relation without a label", e0 < 1e-12, e0);
  for (const [name, kind, w] of labels) {
    const rel = relation(kind, w, c, 400);
    check(name + ", clock " + c + ": same range of T", rel[0][0] === 0 && Math.abs(rel[400][0] - TMAX) < 1e-12);
    let e1 = 0, e2 = 0;
    for (const [T, v] of rel) { e1 = Math.max(e1, Math.abs(v - qAtT(c, T))); e2 = Math.max(e2, Math.abs(v - lerp(uni, T))); }
    check(name + ", clock " + c + ": points on the relation without a label", e1 < 1e-12, e1);
    check(name + ", clock " + c + ": points on the curve of the uniform label", e2 < 1e-6, e2);   // limited by the interpolation
  }
}
// 4. the two clocks give different relations
let d = 0;
for (let i = 0; i <= 1000; i++) d = Math.max(d, Math.abs(qAtT("A", TMAX * i / 1000) - qAtT("B", TMAX * i / 1000)));
check("the clocks give different relations", d > 0.5, d);
let eA = 0;
for (let i = 0; i <= 1000; i++) { const T = TMAX * i / 1000; eA = Math.max(eA, Math.abs(qAtT("A", T) - Math.cos(0.3 * Math.PI * T))); }
check("clock A: q = cos(0.3 pi T)", eA < 1e-12, eA);
// 5. the marker: the values in the left plot (t, q) and (t, T) give a point (T, q) on the curve of the right plot
for (const [name, kind, w] of labels) for (const c of CLOCKS) {
  let e = 0, same = true;
  for (let i = 0; i <= 100; i++) {
    const m = state(kind, w, c, i / 100);
    if (m.s !== relabel(kind, w, m.t) || m.q !== q(m.s) || m.T !== clock(c, m.s)) same = false;
    e = Math.max(e, Math.abs(qAtT(c, m.T) - m.q));
  }
  check(name + ", clock " + c + ": marker values", same);
  check(name + ", clock " + c + ": marker on the right curve", e < 1e-12, e);
}
if (fails.length) { console.log(fails.length + " of " + count + " checks failed"); for (const f of fails) console.log("FAIL " + f); process.exit(1); }
console.log(count + " checks, all passed");
