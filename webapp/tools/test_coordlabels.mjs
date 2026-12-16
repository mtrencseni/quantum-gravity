// Checks of the toy model "Coordinates as labels" (Section 5.2). Runs in node, without the server.
import * as P from "../site/coordlabels/physics.js";

const fails = [];
let count = 0;
const check = (name, ok, info = "") => { count++; if (!ok) fails.push(name + (info ? ": " + info : "")); };
const { A, B, AMAX, BMAX } = P;

// the deformations that are tried: a grid over the range of the sliders, with the limits
const defs = [];
for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) defs.push({ a: AMAX * i / 4, b: BMAX * j / 4 });
defs.push({ a: 0.24, b: 0.31 }, { a: -0.3, b: -0.4 });

// 1. the undeformed case: the collision is at (2, 3), and the readings are the proper times
const ev = P.crossing(A, B);
check("collision at (2, 3) in coordinates 1", Math.abs(ev[0] - 2) < 1e-12 && Math.abs(ev[1] - 3) < 1e-12, String(ev));
check("both particles are at the collision", Math.abs(P.position(A, ev[1]) - ev[0]) < 1e-12 && Math.abs(P.position(B, ev[1]) - ev[0]) < 1e-12);
check("particles are slower than light", Math.abs(A.v) < 1 && Math.abs(B.v) < 1);
const c0 = P.toCoords({ a: 0, b: 0 }, ev[0], ev[1]);
check("undeformed coordinates of the collision", Math.abs(c0[0] - 2) < 1e-12 && Math.abs(c0[1] - 3) < 1e-12, String(c0));
const tauA = P.reading(A, ev[1]), tauB = P.reading(B, ev[1]);
check("reading of clock A", Math.abs(tauA - 3 * Math.sqrt(0.75)) < 1e-12, String(tauA));
check("reading of clock B", Math.abs(tauB - 2.4) < 1e-12, String(tauB));
check("timeOfReading inverts reading", Math.abs(P.timeOfReading(A, tauA) - 3) < 1e-12 && Math.abs(P.timeOfReading(B, tauB) - 3) < 1e-12);

for (const d of defs) {
  const id = "a=" + d.a + " b=" + d.b, flat = d.a === 0 && d.b === 0;
  // 2. the deformation is invertible: the grid is not folded, and map then inverse returns the point (both orders)
  let jmin = Infinity, worst = 0, worst2 = 0;
  for (let p = -8; p <= 13; p += 0.05) jmin = Math.min(jmin, P.jacobian(d, p));
  check("grid not folded, " + id, jmin > 0.5, "smallest determinant " + jmin);
  for (let p = -6; p <= 11; p += 0.37) for (let q = -4; q <= 8; q += 0.41) {
    const e = P.toEvent(d, p, q), c = P.toCoords(d, e[0], e[1]);
    worst = Math.max(worst, Math.abs(c[0] - p), Math.abs(c[1] - q));
  }
  for (let x = -0.7; x <= 5.1; x += 0.29) for (let t = -0.6; t <= 4.7; t += 0.31) {
    const c = P.toCoords(d, x, t), e = P.toEvent(d, c[0], c[1]);
    worst2 = Math.max(worst2, Math.abs(e[0] - x), Math.abs(e[1] - t));
  }
  check("coordinates -> event -> coordinates, " + id, worst < 1e-9, "largest error " + worst);
  check("event -> coordinates -> event, " + id, worst2 < 1e-9, "largest error " + worst2);
  // 3. the coordinates of the collision change with the deformation
  const c = P.toCoords(d, ev[0], ev[1]), shift = Math.hypot(c[0] - 2, c[1] - 3), e23 = P.toEvent(d, 2, 3);
  check("coordinates of the collision are finite, " + id, isFinite(c[0]) && isFinite(c[1]));
  if (flat) check("no change without deformation", shift < 1e-12);
  else {
    check("coordinates of the collision change, " + id, shift > 0.05, "change " + shift);
    check("(2, 3) labels a different event, " + id, Math.hypot(e23[0] - 2, e23[1] - 3) > 0.05);
  }
  // the collision found in the deformed coordinates: both lines pass through the point with the coordinates c
  const back = P.toEvent(d, c[0], c[1]);
  check("both particles at the event with these coordinates, " + id, Math.abs(P.position(A, back[1]) - back[0]) < 1e-9 && Math.abs(P.position(B, back[1]) - back[0]) < 1e-9);
  // 4. the readings at the collision, computed in the deformed coordinates, are the same for every deformation
  const rA = P.readingIn(d, A, ev[1]), rB = P.readingIn(d, B, ev[1]);
  check("reading of clock A is the same, " + id, Math.abs(rA - tauA) < 1e-6, rA + " against " + tauA);
  check("reading of clock B is the same, " + id, Math.abs(rB - tauB) < 1e-6, rB + " against " + tauB);
  // the interval in the deformed coordinates agrees with -dt^2 + dx^2 for a small step
  const h = 1e-5, p0 = 1.3, q0 = 2.1, dp = 0.6 * h, dq = -0.8 * h, e0 = P.toEvent(d, p0 - dp / 2, q0 - dq / 2), e1 = P.toEvent(d, p0 + dp / 2, q0 + dq / 2), g = P.metric(d, p0);
  const ds2 = -((e1[1] - e0[1]) ** 2) + (e1[0] - e0[0]) ** 2, ds2g = g.gpp * dp * dp + 2 * g.gpq * dp * dq + g.gqq * dq * dq;
  check("interval in the deformed coordinates, " + id, Math.abs(ds2 - ds2g) < 1e-6 * h * h, ds2 + " against " + ds2g);
}
// two different deformations give different coordinates for the collision
const cA = P.toCoords({ a: 0.24, b: 0.31 }, ev[0], ev[1]), cB = P.toCoords({ a: -0.3, b: -0.4 }, ev[0], ev[1]);
check("presets give different coordinates", Math.hypot(cA[0] - cB[0], cA[1] - cB[1]) > 0.1);

if (fails.length) { console.log(fails.length + " of " + count + " checks FAILED"); for (const f of fails) console.log("FAIL " + f); process.exit(1); }
console.log("all passed (" + count + " checks, " + defs.length + " deformations)");
