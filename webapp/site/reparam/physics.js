// The free relativistic particle in one dimension of space, with c = 1 and the signature (-,+).
// The worldline is x = v t for t from 0 to T. Its points are labeled by a parameter lam (λ).
// A label is given by the function t(lam), which increases with lam. No DOM access here.
export const T = 8;                                   // the part of the worldline that is used: 0 <= t <= T
export const LABELS = [
  { id: "proper", name: "Proper time" },
  { id: "coord", name: "Coordinate time" },
  { id: "faster", name: "Faster at later times" },
  { id: "slower", name: "Slower at later times" },
  { id: "wavy", name: "Oscillating rate" },
];
export const AMAX = 3, WAMP = 0.9, WN = 2;            // largest exponent, largest amplitude and number of oscillations
export const gamma = (v) => 1 / Math.sqrt(1 - v * v);

// t as a function of the label. k from 0 to 1 is the non-uniformity (not used by the first two labels).
//   proper:  lam = proper time,                       t = gamma lam
//   coord:   lam = t
//   faster:  lam = T (e^(a t/T) - 1)/(e^a - 1),       t = (T/a) ln(1 + (e^a - 1) lam/T),   a = AMAX k
//   slower:  lam = (T/a) ln(1 + (e^a - 1) t/T),       t = T (e^(a lam/T) - 1)/(e^a - 1),   a = AMAX k
//   wavy:    t = lam + b (T/w) sin(w lam/T),          b = WAMP k, w = 2 pi WN
export function tOf(id, lam, v, k) {
  const a = AMAX * k, u = lam / T;
  if (id === "proper") return gamma(v) * lam;
  if (id === "faster" && a > 1e-9) return T * Math.log1p(Math.expm1(a) * u) / a;
  if (id === "slower" && a > 1e-9) return T * Math.expm1(a * u) / Math.expm1(a);
  if (id === "wavy") { const w = 2 * Math.PI * WN; return lam + WAMP * k * (T / w) * Math.sin(w * u); }
  return lam;
}
// dt/dlam, from the formulas above
export function dtOf(id, lam, v, k) {
  const a = AMAX * k, u = lam / T;
  if (id === "proper") return gamma(v);
  if (id === "faster" && a > 1e-9) return Math.expm1(a) / (a * (1 + Math.expm1(a) * u));
  if (id === "slower" && a > 1e-9) return a * Math.exp(a * u) / Math.expm1(a);
  if (id === "wavy") return 1 + WAMP * k * Math.cos(2 * Math.PI * WN * u);
  return 1;
}
// the label of the point of the worldline with the time t
export function lamOf(id, t, v, k) {
  const a = AMAX * k, s = t / T;
  if (id === "proper") return t / gamma(v);
  if (id === "faster" && a > 1e-9) return T * Math.expm1(a * s) / Math.expm1(a);
  if (id === "slower" && a > 1e-9) return T * Math.log1p(Math.expm1(a) * s) / a;
  if (id === "wavy") {                                 // t(lam) increases, so bisection finds the label
    let lo = 0, hi = T;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (tOf(id, mid, v, k) < t) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  return t;
}
export const lamMax = (id, v, k) => (id === "proper" ? T / gamma(v) : T);   // the label at t = T

// Vectors are pairs [time component, space component].
export const dot = (a, b) => -a[0] * b[0] + a[1] * b[1];                 // a_mu b^mu
export const lower = (a) => [-a[0], a[1]];                                // a_mu from a^mu, and back
// the velocity components dx^mu/dlam
export const velocity = (id, lam, v, k) => { const d = dtOf(id, lam, v, k); return [d, v * d]; };
// sqrt(-xdot^2), which is the proper time per unit of the label
export const rate = (xd) => Math.sqrt(-dot(xd, xd));
// the Lagrangian, the integrand of the action S = -m int sqrt(-xdot^2) dlam
export const lagrangian = (m, xd) => -m * rate(xd);
// p_mu = m xdot_mu / sqrt(-xdot^2), with the index down
export const momentum = (m, xd) => { const r = rate(xd), l = lower(xd); return [m * l[0] / r, m * l[1] / r]; };
// p_mu p^mu + m^2, for p with the index down
export const constraint = (m, p) => dot(p, p) + m * m;
// H = p_mu xdot^mu - L
export const hamiltonian = (m, xd) => { const p = momentum(m, xd); return p[0] * xd[0] + p[1] * xd[1] - lagrangian(m, xd); };

// everything at the point with the time t of the worldline with the speed v, for one label
export function at(id, v, m, k, t) {
  const lam = lamOf(id, t, v, k), xd = velocity(id, lam, v, k), p = momentum(m, xd);
  return { lam, t, x: v * t, xd, rate: rate(xd), p, E: -p[0], C: constraint(m, p), L: lagrangian(m, xd), pxd: p[0] * xd[0] + p[1] * xd[1], H: hamiltonian(m, xd) };
}
