// Geometry engine of the curvature app.  No dependencies; also runs under node (see
// tools/test_geom.mjs).
//
// A surface is an embedding into R^3.  A point of the surface is identified by a value P:
//   - for the sphere and the egg, P is a unit vector n (3 numbers),
//   - for all other surfaces, P is a pair of base coordinates (2 numbers).
// X(P) is the position in R^3, including the local deformations ("bumps") added by the user:
//   X(P) = X0(P) + dir(P) * sum_k A_k exp(-|X0(P) - X0(Q_k)|^2 / (2 s_k^2)).
//
// Everything that is displayed is computed from X by central differences in a coordinate
// chart: the metric g_ab = d_a X . d_b X, the Christoffel symbols
// Gamma^a_bc = g^ad (d_d X . d_b d_c X), and the curvature K.  K is computed from the second
// derivatives of X (K = (LN - M^2) / det g), which by Gauss's theorem equals the curvature
// defined by the metric alone; the test compares it with the closed formulas.

export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  unit: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};

const PI = Math.PI;
const range = (lo, hi, step) => { const r = []; for (let x = lo; x <= hi + 1e-9; x += step) r.push(Math.abs(x) < 1e-12 ? 0 : x); return r; };
const wrap = (a) => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
const nOf = (th, ph) => [Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), Math.sin(th)];
const D15 = PI / 12;
const latlongChart = (extra) => Object.assign({
  id: "latlong", key: "latlong", name: "latitude, longitude (θ, φ)",
  toP: (x) => nOf(x[0], x[1]),
  fromP: (n) => [Math.asin(Math.max(-1, Math.min(1, n[2]))), Math.atan2(n[1], n[0])],
  grid: () => [{ values: range(-5 * D15, 5 * D15, D15), range: [-PI, PI] }, { values: range(-11 * D15, 12 * D15, D15), range: [-PI / 2, PI / 2] }],
  angle: [true, true],
}, extra || {});

// ---------------------------------------------------------------------------------------
// Surface definitions.  params: [{ id, label, min, max, step, value }].
// charts: coordinate systems offered to the user.  toP maps chart coordinates to a point,
// fromP is its inverse.  grid(p) gives, for each of the two coordinates, the values at which
// a coordinate line is drawn and the range of the other coordinate along the line.
// angle[i] is true where coordinate i is an angle (displayed in degrees as well).
// ---------------------------------------------------------------------------------------
export const SURFACES = {
  plane: {
    name: "Plane", sphereType: false, params: [],
    X0: (P) => [P[0], P[1], 0],
    dir: () => [0, 0, 1],
    domain: (P) => Math.abs(P[0]) <= 2.0001 && Math.abs(P[1]) <= 2.0001,
    mesh: { u: [-2, 2], v: [-2, 2], nu: 64, nv: 64 },
    charts: [
      { id: "cart", name: "Cartesian (x, y)", toP: (x) => [x[0], x[1]], fromP: (P) => [P[0], P[1]],
        grid: () => [{ values: range(-2, 2, 0.5), range: [-2, 2] }, { values: range(-2, 2, 0.5), range: [-2, 2] }], angle: [false, false] },
      { id: "polar", name: "polar (r, θ)", toP: (x) => [x[0] * Math.cos(x[1]), x[0] * Math.sin(x[1])],
        fromP: (P) => [Math.hypot(P[0], P[1]), Math.atan2(P[1], P[0])],
        grid: () => [{ values: range(0.5, 2.5, 0.5), range: [-PI, PI] }, { values: range(-11 * D15, 12 * D15, 2 * D15), range: [0, 2.9] }], angle: [false, true] },
      { id: "oblique", name: "oblique axes at 60° (u, v)", toP: (x) => [x[0] + x[1] / 2, x[1] * Math.sqrt(3) / 2],
        fromP: (P) => { const v = P[1] * 2 / Math.sqrt(3); return [P[0] - v / 2, v]; },
        grid: () => [{ values: range(-4, 4, 0.5), range: [-2.4, 2.4] }, { values: range(-2, 2, 0.5), range: [-3.5, 3.5] }], angle: [false, false] },
    ],
  },
  sphere: {
    name: "Sphere", sphereType: true,
    params: [{ id: "r0", label: "radius r₀", min: 0.6, max: 1.6, step: 0.05, value: 1.2 }],
    X0: (n, p) => [p.r0 * n[0], p.r0 * n[1], p.r0 * n[2]],
    dir: (n) => n,
    domain: () => true,
    charts: [
      latlongChart(),
      { id: "stereo", name: "stereographic (u, v)",
        toP: (x) => { const d = 1 + x[0] * x[0] + x[1] * x[1]; return [2 * x[0] / d, 2 * x[1] / d, (d - 2) / d]; },
        fromP: (n) => [n[0] / (1 - n[2]), n[1] / (1 - n[2])],
        grid: () => [{ values: range(-3, 3, 0.5), range: [-7, 7], n: 500 }, { values: range(-3, 3, 0.5), range: [-7, 7], n: 500 }], angle: [false, false] },
    ],
  },
  egg: {
    name: "Egg", sphereType: true,
    params: [
      { id: "r0", label: "radius r₀", min: 0.6, max: 1.3, step: 0.05, value: 1.0 },
      { id: "c", label: "elongation c", min: 1.0, max: 1.8, step: 0.05, value: 1.4 },
      { id: "k", label: "asymmetry k", min: 0, max: 0.35, step: 0.05, value: 0.2 },
    ],
    X0: (n, p) => { const w = p.r0 * (1 - p.k * n[2]); return [w * n[0], w * n[1], p.c * p.r0 * n[2]]; },
    dir: (n) => n,
    domain: () => true,
    charts: [
      latlongChart(),
      { id: "zphi", name: "height, longitude (z, φ)",
        toP: (x, p) => nOf(Math.asin(Math.max(-1, Math.min(1, x[0] / (p.c * p.r0)))), x[1]),
        fromP: (n, p) => [p.c * p.r0 * n[2], Math.atan2(n[1], n[0])],
        grid: (p) => { const h = p.c * p.r0; return [{ values: range(-Math.floor(h / 0.25 - 1e-6) * 0.25, h - 1e-6, 0.25), range: [-PI, PI] }, { values: range(-11 * D15, 12 * D15, D15), range: [-h, h] }]; },
        angle: [false, true] },
    ],
  },
  cylinder: {
    name: "Cylinder", sphereType: false,
    params: [{ id: "r0", label: "radius r₀", min: 0.5, max: 1.5, step: 0.05, value: 1.0 }],
    X0: (P, p) => [p.r0 * Math.cos(P[0]), p.r0 * Math.sin(P[0]), P[1]],
    dir: (P) => [Math.cos(P[0]), Math.sin(P[0]), 0],
    domain: (P) => Math.abs(P[1]) <= 1.6001,
    period: [2 * PI, 0],
    mesh: { u: [-PI, PI], v: [-1.6, 1.6], nu: 96, nv: 40 },
    charts: [
      { id: "phiz", name: "angle, height (φ, z)", toP: (x) => [x[0], x[1]], fromP: (P) => [wrap(P[0]), P[1]],
        grid: () => [{ values: range(-11 * D15, 12 * D15, D15), range: [-1.6, 1.6] }, { values: range(-1.5, 1.5, 0.5), range: [-PI, PI] }], angle: [true, false] },
      { id: "unrolled", name: "unrolled (s, z)", toP: (x, p) => [x[0] / p.r0, x[1]], fromP: (P, p) => [wrap(P[0]) * p.r0, P[1]],
        grid: (p) => { const m = Math.floor(PI * p.r0 / 0.5 - 1e-6) * 0.5; return [{ values: range(-m, m, 0.5), range: [-1.6, 1.6] }, { values: range(-1.5, 1.5, 0.5), range: [-PI * p.r0, PI * p.r0] }]; },
        angle: [false, false] },
    ],
  },
  cone: {
    name: "Cone", sphereType: false,
    params: [{ id: "alpha", label: "half-angle α (deg)", min: 15, max: 70, step: 1, value: 30 }],
    X0: (P, p) => { const a = p.alpha * PI / 180; return [P[0] * Math.sin(a) * Math.cos(P[1]), P[0] * Math.sin(a) * Math.sin(P[1]), 1.3 * Math.cos(a) - P[0] * Math.cos(a)]; },
    dir: (P, p) => { const a = p.alpha * PI / 180; return [Math.cos(a) * Math.cos(P[1]), Math.cos(a) * Math.sin(P[1]), Math.sin(a)]; },
    domain: (P) => P[0] >= 0.1999 && P[0] <= 2.6001,
    period: [0, 2 * PI],
    mesh: { u: [0.2, 2.6], v: [-PI, PI], nu: 40, nv: 96 },
    charts: [
      { id: "sphi", name: "distance from the tip, angle (s, φ)", toP: (x) => [x[0], x[1]], fromP: (P) => [P[0], wrap(P[1])],
        grid: () => [{ values: range(0.5, 2.5, 0.5), range: [-PI, PI] }, { values: range(-11 * D15, 12 * D15, D15), range: [0.2, 2.6] }], angle: [false, true] },
      { id: "unrolled", name: "unrolled flat (x, y)",
        toP: (x, p) => [Math.hypot(x[0], x[1]), Math.atan2(x[1], x[0]) / Math.sin(p.alpha * PI / 180)],
        fromP: (P, p) => { const psi = wrap(P[1]) * Math.sin(p.alpha * PI / 180); return [P[0] * Math.cos(psi), P[0] * Math.sin(psi)]; },
        valid: (P) => Math.abs(P[1]) <= PI,
        grid: () => [{ values: range(-2.5, 2.5, 0.5), range: [-2.6, 2.6], n: 300 }, { values: range(-2.5, 2.5, 0.5), range: [-2.6, 2.6], n: 300 }], angle: [false, false] },
    ],
  },
  saddle: {
    name: "Saddle", sphereType: false,
    params: [{ id: "a", label: "scale a", min: 0.6, max: 3, step: 0.1, value: 1.2 }],
    X0: (P, p) => [P[0], P[1], (P[0] * P[0] - P[1] * P[1]) / (2 * p.a)],
    dir: () => [0, 0, 1],
    domain: (P) => Math.abs(P[0]) <= 1.6001 && Math.abs(P[1]) <= 1.6001,
    mesh: { u: [-1.6, 1.6], v: [-1.6, 1.6], nu: 64, nv: 64 },
    charts: [
      { id: "cart", name: "Cartesian (x, y)", toP: (x) => [x[0], x[1]], fromP: (P) => [P[0], P[1]],
        grid: () => [{ values: range(-1.6, 1.6, 0.4), range: [-1.6, 1.6] }, { values: range(-1.6, 1.6, 0.4), range: [-1.6, 1.6] }], angle: [false, false] },
      { id: "diag", name: "diagonal (u, v)", toP: (x) => [(x[0] + x[1]) / Math.SQRT2, (x[0] - x[1]) / Math.SQRT2],
        fromP: (P) => [(P[0] + P[1]) / Math.SQRT2, (P[0] - P[1]) / Math.SQRT2],
        grid: () => [{ values: range(-2, 2, 0.4), range: [-2.3, 2.3] }, { values: range(-2, 2, 0.4), range: [-2.3, 2.3] }], angle: [false, false] },
    ],
  },
  torus: {
    name: "Torus", sphereType: false,
    params: [
      { id: "a", label: "ring radius a", min: 1.0, max: 1.6, step: 0.05, value: 1.3 },
      { id: "b", label: "tube radius b", min: 0.3, max: 0.8, step: 0.05, value: 0.55 },
    ],
    X0: (P, p) => { const w = p.a + p.b * Math.cos(P[1]); return [w * Math.cos(P[0]), w * Math.sin(P[0]), p.b * Math.sin(P[1])]; },
    dir: (P) => [Math.cos(P[1]) * Math.cos(P[0]), Math.cos(P[1]) * Math.sin(P[0]), Math.sin(P[1])],
    domain: () => true,
    period: [2 * PI, 2 * PI],
    mesh: { u: [-PI, PI], v: [-PI, PI], nu: 128, nv: 64 },
    charts: [
      { id: "uv", name: "two angles (u, v)", toP: (x) => [x[0], x[1]], fromP: (P) => [wrap(P[0]), wrap(P[1])],
        grid: () => [{ values: range(-11 * D15, 12 * D15, D15), range: [-PI, PI] }, { values: range(-5 * 2 * D15, 6 * 2 * D15, 2 * D15), range: [-PI, PI] }], angle: [true, true] },
    ],
  },
};

// Rotated latitude/longitude chart on the unit sphere, centered at n0: (a, b) = (0, 0) is n0,
// and the chart is regular for |a| < pi/2.  Used for all internal work on the sphere and egg.
function sphereWorkChart(n0) {
  const e1 = V.unit(n0);
  const h = Math.abs(e1[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const e2 = V.unit(V.cross(h, e1));
  const e3 = V.cross(e1, e2);
  return {
    to: (a, b) => {
      const ca = Math.cos(a), x = ca * Math.cos(b), y = ca * Math.sin(b), z = Math.sin(a);
      return [x * e1[0] + y * e2[0] + z * e3[0], x * e1[1] + y * e2[1] + z * e3[1], x * e1[2] + y * e2[2] + z * e3[2]];
    },
    from: (n) => [Math.asin(Math.max(-1, Math.min(1, V.dot(n, e3)))), Math.atan2(V.dot(n, e2), V.dot(n, e1))],
  };
}
const IDENT = { to: (a, b) => [a, b], from: (P) => [P[0], P[1]] };

export class Surface {
  constructor(id) {
    this.id = id;
    this.def = SURFACES[id];
    this.p = {};
    for (const q of this.def.params) this.p[q.id] = q.value;
    this.bumps = []; // { P, A, s, x0 }
  }
  refresh() { for (const b of this.bumps) b.x0 = this.def.X0(b.P, this.p); }
  addBump(P, A, s) { const b = { P, A, s, x0: this.def.X0(P, this.p) }; this.bumps.push(b); return b; }
  X(P) {
    const x = this.def.X0(P, this.p);
    const bs = this.bumps;
    if (!bs.length) return x;
    let h = 0;
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i], dx = x[0] - b.x0[0], dy = x[1] - b.x0[1], dz = x[2] - b.x0[2];
      h += b.A * Math.exp(-(dx * dx + dy * dy + dz * dz) / (2 * b.s * b.s));
    }
    const d = this.def.dir(P, this.p);
    return [x[0] + h * d[0], x[1] + h * d[1], x[2] + h * d[2]];
  }
  inDomain(P) { return this.def.domain(P, this.p); }
  // chart for internal work, regular near P0
  work(P0) { return this.def.sphereType ? sphereWorkChart(P0) : IDENT; }
  // f(a, b) -> R^3 in the working chart
  fWork(chart) { return (a, b) => this.X(chart.to(a, b)); }
  // f(x1, x2) -> R^3 in a user chart
  fUser(uc) { return (a, b) => this.X(uc.toP([a, b], this.p)); }
  // K at a point, independent of the chart
  K(P) {
    const c = this.work(P), u = c.from(P);
    return geomAt(this.fWork(c), u[0], u[1]).K;
  }
}

// First and second derivatives of f at (a, b) by central differences, and the geometry.
export function geomAt(f, a, b, h) {
  h = h || 1e-3;
  const f00 = f(a, b), fp0 = f(a + h, b), fm0 = f(a - h, b), f0p = f(a, b + h), f0m = f(a, b - h);
  const fpp = f(a + h, b + h), fpm = f(a + h, b - h), fmp = f(a - h, b + h), fmm = f(a - h, b - h);
  const fa = [0, 0, 0], fb = [0, 0, 0], faa = [0, 0, 0], fbb = [0, 0, 0], fab = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    fa[i] = (fp0[i] - fm0[i]) / (2 * h);
    fb[i] = (f0p[i] - f0m[i]) / (2 * h);
    faa[i] = (fp0[i] - 2 * f00[i] + fm0[i]) / (h * h);
    fbb[i] = (f0p[i] - 2 * f00[i] + f0m[i]) / (h * h);
    fab[i] = (fpp[i] - fpm[i] - fmp[i] + fmm[i]) / (4 * h * h);
  }
  const E = V.dot(fa, fa), F = V.dot(fa, fb), G = V.dot(fb, fb), det = E * G - F * F;
  const gi = [[G / det, -F / det], [-F / det, E / det]];
  const d1 = [fa, fb], d2 = [[faa, fab], [fab, fbb]];
  const Gam = [[[0, 0], [0, 0]], [[0, 0], [0, 0]]];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
    Gam[i][j][k] = gi[i][0] * V.dot(d1[0], d2[j][k]) + gi[i][1] * V.dot(d1[1], d2[j][k]);
  }
  const n = V.unit(V.cross(fa, fb));
  const L = V.dot(faa, n), M = V.dot(fab, n), N = V.dot(fbb, n);
  const K = (L * N - M * M) / det;
  return { x: f00, fa, fb, g: [E, F, G], det, gi, Gam, n, K, R1212: K * G, R: 2 * K };
}

// Only what the geodesic integrator needs: Gamma at (a, b).
function gammaAt(f, a, b) { return geomAt(f, a, b).Gam; }

// Chart velocity (va, vb) of the tangent vector closest to the 3D vector w.
function pullback(gm, w) {
  const p = V.dot(gm.fa, w), q = V.dot(gm.fb, w);
  return [gm.gi[0][0] * p + gm.gi[0][1] * q, gm.gi[1][0] * p + gm.gi[1][1] * q];
}

// Geodesic from P0 in the direction of the 3D vector dir3 (projected on the tangent plane),
// integrated with RK4 over the arc length `length`.  Returns the points, and the unit
// tangent and position at the end.
export function geodesic(S, P0, dir3, length, ds) {
  ds = ds || 0.02;
  let chart = S.work(P0), f = S.fWork(chart);
  let [a, b] = chart.from(P0);
  let gm = geomAt(f, a, b);
  let [va, vb] = pullback(gm, dir3);
  const speed = (g, x, y) => Math.sqrt(g[0] * x * x + 2 * g[1] * x * y + g[2] * y * y);
  let sp = speed(gm.g, va, vb);
  if (!(sp > 1e-12)) return null;
  va /= sp; vb /= sp;
  const Ps = [P0], pts = [gm.x], ss = [0];
  let s = 0, tangent = V.unit(V.add(V.mul(gm.fa, va), V.mul(gm.fb, vb))), ended = "length";
  const acc = (a_, b_, x, y) => {
    const G = gammaAt(f, a_, b_);
    return [-(G[0][0][0] * x * x + 2 * G[0][0][1] * x * y + G[0][1][1] * y * y), -(G[1][0][0] * x * x + 2 * G[1][0][1] * x * y + G[1][1][1] * y * y)];
  };
  const nsteps = Math.ceil(length / ds);
  const h = length / nsteps;
  for (let i = 0; i < nsteps; i++) {
    const k1 = acc(a, b, va, vb);
    const k2 = acc(a + h / 2 * va, b + h / 2 * vb, va + h / 2 * k1[0], vb + h / 2 * k1[1]);
    const k3 = acc(a + h / 2 * (va + h / 2 * k1[0]), b + h / 2 * (vb + h / 2 * k1[1]), va + h / 2 * k2[0], vb + h / 2 * k2[1]);
    const k4 = acc(a + h * (va + h / 2 * k2[0]), b + h * (vb + h / 2 * k2[1]), va + h * k3[0], vb + h * k3[1]);
    a += h * va + h * h / 6 * (k1[0] + k2[0] + k3[0]);
    b += h * vb + h * h / 6 * (k1[1] + k2[1] + k3[1]);
    va += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    vb += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    if (!isFinite(a + b + va + vb)) { ended = "error"; break; }
    const P = chart.to(a, b);
    if (!S.inDomain(P)) { ended = "edge"; break; }
    s += h;
    gm = geomAt(f, a, b);
    sp = speed(gm.g, va, vb); va /= sp; vb /= sp; // remove the drift of the speed
    tangent = V.unit(V.add(V.mul(gm.fa, va), V.mul(gm.fb, vb)));
    Ps.push(P); pts.push(gm.x); ss.push(s);
    if (S.def.sphereType && (Math.abs(a) > 0.8 || Math.abs(b) > 0.8)) {
      // move to a chart centered at the current point
      chart = S.work(P); f = S.fWork(chart);
      [a, b] = chart.from(P);
      gm = geomAt(f, a, b);
      [va, vb] = pullback(gm, tangent);
      sp = speed(gm.g, va, vb); va /= sp; vb /= sp;
    }
  }
  return { Ps, pts, ss, endP: Ps[Ps.length - 1], endX: pts[pts.length - 1], tangent, normal: gm.n, ended };
}

// Shortest path between two points given in one working chart, by relaxation: every interior
// point is moved to the point of the surface closest to the midpoint of its two neighbors
// (one Gauss-Newton step), from a coarse path to a fine one.  The fixed point is a discrete
// geodesic.  Returns the chart coordinates of N + 1 points, or null.
export function geodesicBetween(f, uA, uB, opts) {
  opts = opts || {};
  const levels = opts.levels || 6, lim = opts.limit || Infinity;
  let u = [uA.slice(), uB.slice()];
  const h = 1e-4;
  for (let lev = 0; lev < levels; lev++) {
    const v = [];
    for (let i = 0; i < u.length - 1; i++) v.push(u[i], [(u[i][0] + u[i + 1][0]) / 2, (u[i][1] + u[i + 1][1]) / 2]);
    v.push(u[u.length - 1]);
    u = v;
    const n = u.length - 1;
    const x = u.map((q) => f(q[0], q[1]));
    const maxSweeps = 200 + 40 * n, omega = n > 4 ? 1.6 : 1.0;
    for (let sweep = 0; sweep < maxSweeps; sweep++) {
      let worst = 0;
      for (let i = 1; i < n; i++) {
        const a = u[i][0], b = u[i][1], xi = x[i];
        const fp = f(a + h, b), fm = f(a - h, b), gp = f(a, b + h), gm_ = f(a, b - h);
        const fa = [(fp[0] - fm[0]) / (2 * h), (fp[1] - fm[1]) / (2 * h), (fp[2] - fm[2]) / (2 * h)];
        const fb = [(gp[0] - gm_[0]) / (2 * h), (gp[1] - gm_[1]) / (2 * h), (gp[2] - gm_[2]) / (2 * h)];
        const r = [(x[i - 1][0] + x[i + 1][0]) / 2 - xi[0], (x[i - 1][1] + x[i + 1][1]) / 2 - xi[1], (x[i - 1][2] + x[i + 1][2]) / 2 - xi[2]];
        const E = V.dot(fa, fa), F = V.dot(fa, fb), G = V.dot(fb, fb), det = E * G - F * F;
        const p = V.dot(fa, r), q = V.dot(fb, r);
        const da = omega * (G * p - F * q) / det, db = omega * (E * q - F * p) / det;
        if (!isFinite(da + db)) return null;
        u[i] = [a + da, b + db];
        if (Math.abs(u[i][0]) > lim || Math.abs(u[i][1]) > lim) return null;
        x[i] = f(u[i][0], u[i][1]);
        const m = Math.sqrt(E * da * da + 2 * F * da * db + G * db * db);
        if (m > worst) worst = m;
      }
      if (worst < 1e-10) break;
    }
  }
  return u;
}

// Geodesic triangle with vertices P1, P2, P3.  Returns the three sides, the three angles,
// their sum, the integral of K over the triangle and its area; or { error }.
export function triangle(S, Ps) {
  let chart, us, lim = Infinity;
  if (S.def.sphereType) {
    const c = V.unit(V.add(V.add(Ps[0], Ps[1]), Ps[2]));
    if (!(V.len(V.add(V.add(Ps[0], Ps[1]), Ps[2])) > 0.3)) return { error: "The three points are too far apart for this tool." };
    for (const P of Ps) if (V.dot(P, c) < 0.25) return { error: "The three points are too far apart for this tool." };
    chart = S.work(c); lim = 1.45;
    us = Ps.map((P) => chart.from(P));
  } else {
    chart = IDENT;
    us = Ps.map((P) => P.slice(0, 2));
    const per = S.def.period;
    if (per) for (let i = 1; i < 3; i++) for (let k = 0; k < 2; k++) if (per[k]) {
      while (us[i][k] - us[0][k] > per[k] / 2) us[i][k] -= per[k];
      while (us[i][k] - us[0][k] < -per[k] / 2) us[i][k] += per[k];
    }
  }
  const f = S.fWork(chart);
  const sides = [];
  for (let i = 0; i < 3; i++) {
    const path = geodesicBetween(f, us[i], us[(i + 1) % 3], { limit: lim });
    if (!path) return { error: "No path found between two of the points." };
    for (const q of path) if (!S.inDomain(chart.to(q[0], q[1]))) return { error: "A side of the triangle leaves the surface." };
    sides.push(path);
  }
  const pts = sides.map((path) => path.map((q) => f(q[0], q[1])));
  // tangent at the start (sign +1) or at the end (sign -1) of a side, third-order one-sided difference
  const tan = (p, atEnd) => {
    const n = p.length - 1;
    const [q0, q1, q2, q3] = atEnd ? [p[n], p[n - 1], p[n - 2], p[n - 3]] : [p[0], p[1], p[2], p[3]];
    return [0, 1, 2].map((k) => -11 * q0[k] + 18 * q1[k] - 9 * q2[k] + 2 * q3[k]);
  };
  const angles = [];
  for (let i = 0; i < 3; i++) {
    const gm = geomAt(f, us[i][0], us[i][1]);
    let t1 = tan(pts[i], false), t2 = tan(pts[(i + 2) % 3], true);
    t1 = V.sub(t1, V.mul(gm.n, V.dot(t1, gm.n)));
    t2 = V.sub(t2, V.mul(gm.n, V.dot(t2, gm.n)));
    angles.push(Math.acos(Math.max(-1, Math.min(1, V.dot(V.unit(t1), V.unit(t2))))));
  }
  // integral of K and of 1 over the triangle: fan from the centroid in chart coordinates
  const poly = [];
  for (const path of sides) for (let i = 0; i < path.length - 1; i++) poly.push(path[i]);
  const c = [(us[0][0] + us[1][0] + us[2][0]) / 3, (us[0][1] + us[1][1] + us[2][1]) / 3];
  const m = 48;
  let intK = 0, area = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    for (let j = 0; j < m; j++) {
      const t0 = j / m, t1 = (j + 1) / m, tm = (t0 + t1) / 2;
      // cell between radii t0 and t1 of the chart triangle (c, p, q); centroid on the middle ray
      const tc = (2 / 3) * (t1 * t1 * t1 - t0 * t0 * t0) / (t1 * t1 - t0 * t0);
      const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const a = c[0] + tc * (mid[0] - c[0]), b = c[1] + tc * (mid[1] - c[1]);
      const cross = (p[0] - c[0]) * (q[1] - c[1]) - (p[1] - c[1]) * (q[0] - c[0]);
      const dA = 0.5 * cross * (t1 * t1 - t0 * t0);
      const gm = geomAt(f, a, b);
      const w = Math.sqrt(Math.max(gm.det, 0)) * dA;
      intK += gm.K * w; area += w;
      void tm;
    }
  }
  const sign = area < 0 ? -1 : 1;
  return { pts, angles, sum: angles[0] + angles[1] + angles[2], intK: intK * sign, area: area * sign };
}

// Values shown for a selected point P in a user chart.
export function pointValues(S, uc, P) {
  const x = uc.fromP(P, S.p);
  const gm = geomAt(S.fUser(uc), x[0], x[1]);
  const ok = isFinite(gm.K) && isFinite(gm.Gam[0][0][0] + gm.Gam[0][1][1] + gm.Gam[1][0][1] + gm.Gam[1][1][1]) && gm.det > 1e-10;
  return { x, gm, ok, K: S.K(P) };
}

// Two neighboring geodesics, as in the picture of the two travelers: the second starts at the
// distance `sep` to the left of the first, in the direction parallel to the first.
export function geodesicPair(S, P0, dir3, length, sep) {
  const g1 = geodesic(S, P0, dir3, length);
  if (!g1) return null;
  const c = S.work(P0), u = c.from(P0), gm = geomAt(S.fWork(c), u[0], u[1]);
  const t = V.unit(V.sub(dir3, V.mul(gm.n, V.dot(dir3, gm.n))));
  const left = V.cross(gm.n, t);
  const link = geodesic(S, P0, left, sep, sep / 8);
  let g2 = null;
  if (link && link.ended === "length") {
    // at the end of the link, the direction perpendicular to it, on the same side as t
    const t2 = V.cross(link.tangent, link.normal);
    g2 = geodesic(S, link.endP, t2, length);
  }
  let seps = null;
  if (g2) {
    const n = Math.min(g1.pts.length, g2.pts.length);
    seps = [];
    for (let i = 0; i < n; i++) seps.push(V.len(V.sub(g1.pts[i], g2.pts[i])));
  }
  return { g1, g2, seps };
}
