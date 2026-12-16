// Quantum harmonic oscillator. The position x is in units of sqrt(hbar/(m omega)), the energy in units of hbar omega.
// Wave function of the state with exactly n quanta, by the recurrence of the normalized Hermite functions.
export function psiN(n, x) {
  let a = Math.pow(Math.PI, -0.25) * Math.exp(-x * x / 2);
  if (n === 0) return a;
  let b = Math.SQRT2 * x * a;
  for (let k = 1; k < n; k++) { const c = Math.sqrt(2 / (k + 1)) * x * b - Math.sqrt(k / (k + 1)) * a; a = b; b = c; }
  return b;
}
// Probability density of the position.
export const densityN = (n, x) => { const p = psiN(n, x); return p * p; };
// Wave with N quanta on average (a coherent state) at the phase t of the oscillation: a packet of fixed width around x0.
export const center = (N, t) => Math.sqrt(2 * N) * Math.cos(t);
export const densityC = (N, t, x) => { const d = x - center(N, t); return Math.exp(-d * d) / Math.sqrt(Math.PI); };
// Probability of finding exactly n quanta in the wave with N on average (Poisson distribution).
export function poisson(N, n) {
  let lg = -N + n * Math.log(N);
  for (let k = 2; k <= n; k++) lg -= Math.log(k);
  return Math.exp(lg);
}
