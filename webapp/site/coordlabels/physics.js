// Two coordinate systems on one flat spacetime in two dimensions. No access to the page: this file is also used by the tests.
// Coordinates 1 are (x, t) with the interval ds^2 = -dt^2 + dx^2, in units with c = 1.
// A deformed system labels the event (x, t) with the numbers (p, q), where
//   x = p + a q,   t = q + b sin(K p).
// For |a b K| < 1 this is a smooth map of the plane onto itself with a smooth inverse.
export const K = 2 * Math.PI / 5;
export const AMAX = 0.4, BMAX = 0.4;                 // range of the sliders: |a| <= AMAX, |b| <= BMAX
// the event with the coordinates (p, q)
export const toEvent = (d, p, q) => [p + d.a * q, q + d.b * Math.sin(K * p)];
// determinant of the matrix of derivatives of (x, t) with respect to (p, q). Positive: the grid is not folded.
export const jacobian = (d, p) => 1 - d.a * d.b * K * Math.cos(K * p);
// the coordinates (p, q) of the event (x, t). q is the root of g(q) = q + b sin(K (x - a q)) - t, which increases with q.
export function toCoords(d, x, t) {
  if (d.a === 0) return [x, t - d.b * Math.sin(K * x)];
  if (d.b === 0) return [x - d.a * t, t];
  const g = (q) => q + d.b * Math.sin(K * (x - d.a * q)) - t;
  let lo = t - Math.abs(d.b) - 1e-9, hi = t + Math.abs(d.b) + 1e-9;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
  const q = (lo + hi) / 2;
  return [x - d.a * q, q];
}
// the interval in the deformed coordinates: ds^2 = gpp dp^2 + 2 gpq dp dq + gqq dq^2
export function metric(d, p) {
  const s = d.b * K * Math.cos(K * p);               // dt/dp
  return { gpp: 1 - s * s, gpq: d.a - s, gqq: d.a * d.a - 1 };
}

// A particle moves on the straight line x = x0 + v (t - t0) of coordinates 1. Its clock shows 0 at the event (x0, t0).
export const A = { x0: 0.5, t0: 0, v: 0.5 };
export const B = { x0: 3.8, t0: 0, v: -0.6 };
export const position = (w, t) => w.x0 + w.v * (t - w.t0);
// the event at which two particles collide, in coordinates 1
export function crossing(w1 = A, w2 = B) {
  const t = (w2.x0 - w1.x0 + w1.v * w1.t0 - w2.v * w2.t0) / (w1.v - w2.v);
  return [position(w1, t), t];
}
// reading of the clock at the time t of coordinates 1: the proper time along the straight line
export const reading = (w, t) => (t - w.t0) * Math.sqrt(1 - w.v * w.v);
// time t of coordinates 1 at which the clock shows the reading tau
export const timeOfReading = (w, tau) => w.t0 + tau / Math.sqrt(1 - w.v * w.v);
// The same reading computed in the coordinates of d: the line is cut into n pieces and
// sqrt(-ds^2) is added up, with ds^2 from metric(d) and the differences of the coordinates (p, q).
export function readingIn(d, w, t, n = 2000) {
  let sum = 0, c0 = toCoords(d, w.x0, w.t0);
  for (let i = 1; i <= n; i++) {
    const ti = w.t0 + (t - w.t0) * i / n, c1 = toCoords(d, position(w, ti), ti);
    const dp = c1[0] - c0[0], dq = c1[1] - c0[1], g = metric(d, (c0[0] + c1[0]) / 2);
    sum += Math.sqrt(-(g.gpp * dp * dp + 2 * g.gpq * dp * dq + g.gqq * dq * dq));
    c0 = c1;
  }
  return sum;
}
