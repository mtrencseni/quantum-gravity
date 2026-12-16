// A variable q and a clock with the reading T, described with a label t that has no physical meaning. No DOM access.
// The motion is stated with one choice of the label, s from 0 to 1. Any other label t is related to it by s = f(t).
export const TMAX = 10;                                            // largest clock reading
export const q = (s) => Math.cos(3 * Math.PI * s);                 // the variable: one and a half oscillations
// Clock A advances in proportion to s. Clock B advances unevenly, and its reading also increases everywhere.
export const CLOCKS = ["A", "B"];
export const clock = (c, s) => (c === "B" ? TMAX * (s - 0.8 * Math.sin(2 * Math.PI * s) / (2 * Math.PI)) : TMAX * s);
// The relabelings s = f(t): increasing, with f(0) = 0 and f(1) = 1. The number w from -1 to 1 sets how far f is from uniform.
// "exp": s increases faster at small t for w > 0 and faster at large t for w < 0. "wave": the rate changes by up to a factor of 19.
export const KINDS = ["exp", "wave"];
export function relabel(kind, w, t) {
  if (kind === "wave") return t - w * 0.9 * Math.sin(6 * Math.PI * t) / (6 * Math.PI);
  const k = -3 * w;
  return Math.abs(k) < 1e-9 ? t : Math.expm1(k * t) / Math.expm1(k);
}
export const PRESETS = {
  uniform: { kind: "exp", w: 0 },
  start: { kind: "exp", w: 0.6 },
  end: { kind: "exp", w: -0.6 },
  strong: { kind: "wave", w: 1 },
};
// Everything at the label value t.
export function state(kind, w, c, t) {
  const s = relabel(kind, w, t);
  return { t, s, q: q(s), T: clock(c, s) };
}
// The relation between q and T, sampled at n + 1 equal steps of the label t: a list of pairs [T, q].
export function relation(kind, w, c, n = 400) {
  const out = [];
  for (let i = 0; i <= n; i++) { const p = state(kind, w, c, i / n); out.push([p.T, p.q]); }
  return out;
}
// The relation without any label: the value of q when the clock c shows T. The clock reading is inverted by bisection.
export function sAtT(c, T) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (clock(c, m) < T) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
export const qAtT = (c, T) => q(sAtT(c, T));
