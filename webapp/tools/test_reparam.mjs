// Checks of the physics of the toy model "Particle with a constraint" (Section 5.3). Needs no server.
import { T, LABELS, gamma, tOf, dtOf, lamOf, lamMax, at, velocity, momentum, constraint, hamiltonian, lagrangian } from "../site/reparam/physics.js";

const fails = [];
let count = 0;
const check = (name, ok) => { count++; if (!ok) fails.push(name); };
const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

const speeds = [-0.95, -0.6, -0.01, 0, 0.3, 0.8, 0.95], masses = [0.5, 1, 2.7], ks = [0, 0.25, 0.5, 1], points = [0, 0.1, 1.3, 4, 6.9, 8];
if (LABELS.length < 4) fails.push("at least four labels");

for (const v of speeds) for (const m of masses) for (const k of ks) for (const t of points) {
  const E = m / Math.sqrt(1 - v * v), P = m * v / Math.sqrt(1 - v * v), ref = at("proper", v, m, k, t);
  for (const { id } of LABELS) {
    const w = id + " v=" + v + " m=" + m + " k=" + k + " t=" + t, r = at(id, v, m, k, t);
    // the momentum is the same for every label
    check("p_0 same as for proper time: " + w, close(r.p[0], ref.p[0]));
    check("p_1 same as for proper time: " + w, close(r.p[1], ref.p[1]));
    // energy and momentum of special relativity: E = p^0 = -p_0 = m/sqrt(1-v^2), p_1 = m v/sqrt(1-v^2)
    check("p_0 = -m/sqrt(1-v^2): " + w, close(r.p[0], -E));
    check("E = p^0 = m/sqrt(1-v^2): " + w, close(r.E, E));
    check("p_1 = m v/sqrt(1-v^2): " + w, close(r.p[1], P));
    // the constraint and the Hamiltonian
    check("p_mu p^mu + m^2 = 0: " + w, Math.abs(r.C) < 1e-9 * E * E);
    check("H = 0: " + w, Math.abs(r.H) < 1e-9 * Math.max(1, Math.abs(r.L)));
    check("p_mu xdot^mu = L = -m sqrt(-xdot^2): " + w, close(r.pxd, r.L) && close(r.L, -m * r.rate));
    check("finite values: " + w, [r.lam, ...r.xd, ...r.p, r.C, r.L, r.H].every(Number.isFinite));
    // the label of the point: t(lam(t)) = t, and the label is inside its range
    check("t(lam(t)) = t: " + w, close(tOf(id, r.lam, v, k), t, 1e-8));
    check("label inside its range: " + w, r.lam >= -1e-12 && r.lam <= lamMax(id, v, k) + 1e-9);
    // the functions used one by one agree with at()
    const xd = velocity(id, r.lam, v, k), p = momentum(m, xd);
    check("pieces agree: " + w, close(p[0], r.p[0]) && close(constraint(m, p), r.C) && close(hamiltonian(m, xd), r.H) && close(lagrangian(m, xd), r.L));
    check("xdot^1 = v xdot^0: " + w, close(xd[1], v * xd[0]));
  }
}

// every label function increases over the range used, ends at t = T, and its derivative is the analytic one
for (const v of [-0.95, 0, 0.5, 0.95]) for (const k of [0, 0.1, 0.5, 0.9, 1]) for (const { id } of LABELS) {
  const w = id + " v=" + v + " k=" + k, lm = lamMax(id, v, k), n = 4000;
  let mono = true, pos = true, deriv = true;
  for (let i = 0; i <= n; i++) {
    const lam = lm * i / n, d = dtOf(id, lam, v, k), h = 1e-5;
    if (i && !(tOf(id, lam, v, k) > tOf(id, lm * (i - 1) / n, v, k))) mono = false;
    if (!(d > 0)) pos = false;
    if (i > 0 && i < n && !close((tOf(id, lam + h, v, k) - tOf(id, lam - h, v, k)) / (2 * h), d, 1e-6)) deriv = false;
  }
  check("t(lam) increases: " + w, mono);
  check("dt/dlam > 0: " + w, pos);
  check("dt/dlam is the derivative of t(lam): " + w, deriv);
  check("t(0) = 0: " + w, close(tOf(id, 0, v, k), 0));
  check("t(lamMax) = T: " + w, close(tOf(id, lm, v, k), T));
  check("lam(T) = lamMax: " + w, close(lamOf(id, T, v, k), lm, 1e-8));
}
// with the non-uniformity zero, the three non-uniform labels are the coordinate time
for (const id of ["faster", "slower", "wavy"]) for (const lam of [0, 1, 3.3, 8]) check("k = 0 gives lam = t: " + id, close(tOf(id, lam, 0.4, 0), lam));
// the names say what the labels do: dlam/dt = 1/(dt/dlam) grows with t for "faster" and falls for "slower"
check("faster: dt/dlam falls", dtOf("faster", 7, 0, 0.5) < dtOf("faster", 1, 0, 0.5));
check("slower: dt/dlam grows", dtOf("slower", 7, 0, 0.5) > dtOf("slower", 1, 0, 0.5));
// the velocity components depend on the label
check("velocity depends on the label", !close(at("faster", 0.5, 1, 0.5, 6).xd[0], at("coord", 0.5, 1, 0.5, 6).xd[0], 1e-3));
check("gamma", close(gamma(0.6), 1.25));

if (fails.length) { console.log(fails.length + " of " + count + " checks FAILED"); for (const f of fails.slice(0, 40)) console.log("FAIL " + f); process.exit(1); }
console.log(count + " checks, all passed");
