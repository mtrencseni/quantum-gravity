// The Wheeler-DeWitt equation of a closed universe with a cosmological constant (Section 5.4):
//   psi'' = K^2 x^2 (1 - x^2) psi,   x = a/a0,   a0 = sqrt(3/Lambda),   K = (3 pi/2) (a0/l_P)^2.
// No boundary: the real solution that grows under the barrier (started at x = 0 with psi = 1, psi' = 0).
// Tunneling: for x > 1 only the wave exp(-iS), S = (K/3)(x^2 - 1)^(3/2); integrated inward from x = XS.
export const XMAX = 2.2, XS = 3, H = 1 / 4000;
export const Kof = (r) => 1.5 * Math.PI * r * r;                  // r = a0 / l_P
const rhs = (K, x, y) => K * K * x * x * (1 - x * x) * y;
function rk4(K, x, y, v, h) {
  const k1y = v, k1v = rhs(K, x, y);
  const k2y = v + 0.5 * h * k1v, k2v = rhs(K, x + 0.5 * h, y + 0.5 * h * k1y);
  const k3y = v + 0.5 * h * k2v, k3v = rhs(K, x + 0.5 * h, y + 0.5 * h * k2y);
  const k4y = v + h * k3v, k4v = rhs(K, x + h, y + h * k3y);
  return [y + h * (k1y + 2 * k2y + 2 * k3y + k4y) / 6, v + h * (k1v + 2 * k2v + 2 * k3v + k4v) / 6];
}
// returns arrays over x = i H, i = 0 .. XMAX/H: re, im, and the derivatives dre, dim
export function solve(K, kind) {
  const n = Math.round(XMAX / H), re = new Float64Array(n + 1), im = new Float64Array(n + 1), dre = new Float64Array(n + 1), dim = new Float64Array(n + 1);
  if (kind === "nb") {
    let y = 1, v = 0; re[0] = 1;
    for (let i = 0; i < n; i++) { [y, v] = rk4(K, i * H, y, v, H); re[i + 1] = y; dre[i + 1] = v; }
  } else {
    const q = Math.sqrt(XS * XS - 1), S = K / 3 * q ** 3, p = K * XS * q, dp = K * (q + XS * XS / q), A = 1 / Math.sqrt(p);
    // psi = p^(-1/2) exp(-iS),  psi' = (-i p - p'/(2p)) psi
    let yr = A * Math.cos(S), yi = -A * Math.sin(S), vr = -dp / (2 * p) * yr + p * yi, vi = -dp / (2 * p) * yi - p * yr;
    const m = Math.round(XS / H);
    for (let i = m; i > 0; i--) {
      if (i <= n) { re[i] = yr; im[i] = yi; dre[i] = vr; dim[i] = vi; }
      [yr, vr] = rk4(K, i * H, yr, vr, -H); [yi, vi] = rk4(K, i * H, yi, vi, -H);
    }
    re[0] = yr; im[0] = yi; dre[0] = vr; dim[0] = vi;
    // a constant phase is free: choose it so that psi(0) is real and positive
    const a0 = Math.hypot(yr, yi), cr = yr / a0, ci = yi / a0;
    for (let i = 0; i <= n; i++) { const r = re[i], q = im[i], dr = dre[i], dq = dim[i]; re[i] = r * cr + q * ci; im[i] = q * cr - r * ci; dre[i] = dr * cr + dq * ci; dim[i] = dq * cr - dr * ci; }
  }
  return { re, im, dre, dim, n };
}
export const abs2 = (s, i) => s.re[i] ** 2 + s.im[i] ** 2;
export const flux = (s, i) => s.re[i] * s.dim[i] - s.im[i] * s.dre[i];      // Im(psi* psi'), constant for a solution
export const index = (x) => Math.round(x / H);
// ln of |psi(a0)|^2 / |psi(0)|^2, and the WKB value +-2K/3
export const lnWeight = (s) => Math.log(abs2(s, index(1)) / abs2(s, 0));
