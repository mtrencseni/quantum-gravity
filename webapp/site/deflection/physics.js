// Path of a test particle or of light past a point mass, to first order in the potential.
//
// Metric (c = 1):  ds^2 = -(1 + 2 Phi) dt^2 + (1 - 2 gamma Phi)(dx^2 + dy^2 + dz^2),  Phi = -m / r,  m = GM/c^2.
// gamma = 1 is the weak-field metric of general relativity, gamma = 0 keeps only the time part.
//
// The Christoffel symbols to first order in Phi are
//   Gamma^i_00 = d_i Phi,   Gamma^0_0j = d_j Phi,
//   Gamma^i_jk = -gamma (delta_ij d_k Phi + delta_ik d_j Phi - delta_jk d_i Phi),
// and the geodesic equation in coordinate time, d2x^i/dt2 = -Gamma^i_ab v^a v^b + Gamma^0_ab v^a v^b v^i, gives
//   d2x/dt2 = -(1 + gamma v^2) grad Phi + 2 (1 + gamma) v (v . grad Phi).
//
// Units: lengths in units of the radius R of the mass, speeds in units of c.

export const SUN = { G: 6.6743e-11, M: 1.98847e30, R: 6.957e8, c: 2.99792458e8 };
SUN.m = SUN.G * SUN.M / (SUN.c * SUN.c * SUN.R);      // GM/(c^2 R), dimensionless
SUN.delta = 4 * SUN.m;                                 // deflection of light at the edge, in rad
export const ARCSEC = 180 * 3600 / Math.PI;            // arcseconds per radian

export function accel(x, y, vx, vy, m, gamma) {
  const r2 = x * x + y * y, r3 = r2 * Math.sqrt(r2);
  const gx = m * x / r3, gy = m * y / r3;              // grad Phi
  const v2 = vx * vx + vy * vy, vg = vx * gx + vy * gy;
  const a = -(1 + gamma * v2), b = 2 * (1 + gamma) * vg;
  return [a * gx + b * vx, a * gy + b * vy];
}

// Integrates a path that starts at (-L, b) with velocity (v, 0) until it is farther than L from the mass again.
// The step is proportional to the distance from the mass (RK4).  Returns the total turning angle of the
// velocity (positive toward the mass), and the points of the path that are closer than keep to the mass.
// The path stops if it reaches r < rStop.
export function integrate({ m, gamma, v, b, L = 1e6, eta = 0.02, rStop = 1, keep = 40, maxSteps = 60000 }) {
  let x = -L, y = b, vx = v, vy = 0, turn = 0, hit = false, done = false, steps = 0, rmin = Infinity;
  const pts = [];
  while (steps < maxSteps) {
    const r = Math.hypot(x, y);
    if (r < rmin) rmin = r;
    if (r < keep) pts.push(x, y);
    if (r < rStop) { hit = true; break; }
    if (r > L * 1.0000001 && x * vx + y * vy > 0) { done = true; break; }
    const h = eta * r / Math.hypot(vx, vy);
    const k1 = accel(x, y, vx, vy, m, gamma);
    const x2 = x + 0.5 * h * vx, y2 = y + 0.5 * h * vy, vx2 = vx + 0.5 * h * k1[0], vy2 = vy + 0.5 * h * k1[1];
    const k2 = accel(x2, y2, vx2, vy2, m, gamma);
    const x3 = x + 0.5 * h * vx2, y3 = y + 0.5 * h * vy2, vx3 = vx + 0.5 * h * k2[0], vy3 = vy + 0.5 * h * k2[1];
    const k3 = accel(x3, y3, vx3, vy3, m, gamma);
    const x4 = x + h * vx3, y4 = y + h * vy3, vx4 = vx + h * k3[0], vy4 = vy + h * k3[1];
    const k4 = accel(x4, y4, vx4, vy4, m, gamma);
    const nvx = vx + h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6;
    const nvy = vy + h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6;
    x += h * (vx + 2 * vx2 + 2 * vx3 + vx4) / 6;
    y += h * (vy + 2 * vy2 + 2 * vy3 + vy4) / 6;
    turn += Math.atan2(vx * nvy - vy * nvx, vx * nvx + vy * nvy);
    vx = nvx; vy = nvy;
    steps++;
  }
  const sign = b >= 0 ? -1 : 1;                        // a path above the mass turns clockwise
  return { delta: done ? sign * turn : NaN, hit, done, steps, rmin, pts, end: [x, y, vx, vy] };
}

// Small-angle formulas.  time: 2GM/(b v^2), the value of Newton's theory.  space: 2GM/(b c^2).
export function formula(m, v, b) {
  const time = 2 * m / (Math.abs(b) * v * v), space = 2 * m / Math.abs(b);
  return { time, space, full: time + space };
}
