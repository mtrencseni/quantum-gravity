// The Friedmann equation for flat space with radiation, matter and a cosmological constant.
// Fractions of H0^2 today: OR (radiation), OM (matter), OL (the term with Lambda), with OR + OM + OL = 1.
export const OR = 0.315 / 3401;                      // radiation equal to matter at a = 1/3401 for OM = 0.315
export const MPC = 3.0857e22, YEAR = 3.15576e7;
export const hubbleTimeGyr = (H0) => MPC / (H0 * 1000) / YEAR / 1e9;   // 1/H0 for H0 in km/s per Mpc
export const model = (OL) => ({ OL, OM: 1 - OL - OR, OR });
export const E2 = (m, a) => m.OR / a ** 4 + m.OM / a ** 3 + m.OL;       // (H/H0)^2
export const fractions = (m, a) => { const r = m.OR / a ** 4, mm = m.OM / a ** 3, T = r + mm + m.OL; return { r: r / T, m: mm / T, L: m.OL / T }; };
// time since a = 0, in units of 1/H0: the integral of da / (a E), with a = u^2 to remove the singular factor
export function time(m, a, n = 2000) {
  const U = Math.sqrt(a), f = (u) => 2 * u ** 3 / Math.sqrt(m.OR + m.OM * u * u + m.OL * u ** 8);
  let s = f(0) + f(U);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(U * i / n);
  return s * U / n / 3;
}
// second derivative of a divided by a, in units of H0^2: negative while the expansion slows down
export const accel = (m, a) => -(m.OR / a ** 4) - 0.5 * m.OM / a ** 3 + m.OL;
// table of (t, a) for a from 0 to amax
export function curve(m, amax = 3, n = 300) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = amax * (i / n) ** 2; out.push([a === 0 ? 0 : time(m, a, 400), a]); }
  return out;
}
