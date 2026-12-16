// Two-slit model. Lengths are in arbitrary units: the wall is at x = XW, the screen at x = XS.
export const XW = 24, XS = 64, YMAX = 32, WENV = 13;

// Amplitudes of the two paths at the height y of the screen: magnitude a and phase ph.
// Slit 1 is the upper slit, at y = +d/2. A closed slit has magnitude 0.
export function amps(st, y) {
  const k = 2 * Math.PI / st.lam, out = [];
  for (let j = 0; j < 2; j++) {
    const yj = (j === 0 ? 1 : -1) * st.d / 2;
    const r = Math.hypot(XS - XW, y - yj);
    const a = Math.exp(-(y - yj) * (y - yj) / (2 * WENV * WENV));
    out.push({ a: st.open[j] ? a : 0, ph: k * r });
  }
  return out;
}

// Probability at the height y. The record of the slit, rec between 0 and 1, multiplies the interference term by 1 - rec.
export function prob(st, y) {
  const [p, q] = amps(st, y), g = 1 - st.rec;
  const P1 = p.a * p.a, P2 = q.a * q.a, delta = q.ph - p.ph;
  const inter = 2 * g * p.a * q.a * Math.cos(delta);
  return { a1: p.a, a2: q.a, P1, P2, delta, inter, sum: P1 + P2, P: P1 + P2 + inter, full: P1 + P2 + 2 * p.a * q.a * Math.cos(delta) };
}
