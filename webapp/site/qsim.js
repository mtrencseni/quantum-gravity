// A small simulator of K qubits for the toy models of Section 7: states, two-qubit gates, entanglement entropy.
// A state is { re, im }, two arrays of 2^K numbers. Qubit 1 is the leftmost digit of |q1 q2 ... qK>.

export function rng(seed) {                      // a repeatable random number generator (mulberry32)
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// A random unitary matrix of size 4 x 4, as { re, im } with 16 entries each, row by row.
// The rows are random complex vectors made orthonormal one after the other.
export function randomGate(seed) {
  const r = rng(seed), re = new Float64Array(16), im = new Float64Array(16);
  for (let i = 0; i < 16; i++) { re[i] = gauss(r); im[i] = gauss(r); }
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < a; b++) {                // subtract the part along row b
      let pr = 0, pi = 0;
      for (let k = 0; k < 4; k++) { pr += re[4 * b + k] * re[4 * a + k] + im[4 * b + k] * im[4 * a + k]; pi += re[4 * b + k] * im[4 * a + k] - im[4 * b + k] * re[4 * a + k]; }
      for (let k = 0; k < 4; k++) { re[4 * a + k] -= pr * re[4 * b + k] - pi * im[4 * b + k]; im[4 * a + k] -= pr * im[4 * b + k] + pi * re[4 * b + k]; }
    }
    let n = 0;
    for (let k = 0; k < 4; k++) n += re[4 * a + k] ** 2 + im[4 * a + k] ** 2;
    n = Math.sqrt(n);
    for (let k = 0; k < 4; k++) { re[4 * a + k] /= n; im[4 * a + k] /= n; }
  }
  return { re, im };
}

export function basisState(K, index = 0) {
  const n = 1 << K, s = { re: new Float64Array(n), im: new Float64Array(n) };
  s.re[index] = 1;
  return s;
}

// Apply the gate g to the ordered pair of qubits (a, b), counted from 1. The gate acts on the index 2 q_a + q_b.
export function applyGate(s, K, g, a, b) {
  const n = 1 << K, ma = 1 << (K - a), mb = 1 << (K - b), { re, im } = s;
  const xr = [0, 0, 0, 0], xi = [0, 0, 0, 0], idx = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    if (i & (ma | mb)) continue;
    idx[0] = i; idx[1] = i | mb; idx[2] = i | ma; idx[3] = i | ma | mb;
    for (let k = 0; k < 4; k++) { xr[k] = re[idx[k]]; xi[k] = im[idx[k]]; }
    for (let j = 0; j < 4; j++) {
      let yr = 0, yi = 0;
      for (let k = 0; k < 4; k++) { const gr = g.re[4 * j + k], gi = g.im[4 * j + k]; yr += gr * xr[k] - gi * xi[k]; yi += gr * xi[k] + gi * xr[k]; }
      re[idx[j]] = yr; im[idx[j]] = yi;
    }
  }
}

// One step of a circuit: the gate on each ordered pair of the list, for example [[1, 2], [3, 4]].
export function applyStep(s, K, g, pairs) { for (const [a, b] of pairs) applyGate(s, K, g, a, b); }

// A random way to group the K qubits into ordered pairs; every way has the same probability.
export function randomPairing(K, r) {
  const p = []; for (let i = 1; i <= K; i++) p.push(i);
  for (let i = K - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
  const out = []; for (let i = 0; i < K; i += 2) out.push([p[i], p[i + 1]]);
  return out;
}

// The 12 ways to group four qubits into two ordered pairs: three splits, and four choices of the first qubits.
export const PAIRINGS4 = [];
for (const [[a, b], [c, d]] of [[[1, 2], [3, 4]], [[1, 3], [2, 4]], [[1, 4], [2, 3]]]) {
  PAIRINGS4.push([[a, b], [c, d]], [[b, a], [c, d]], [[a, b], [d, c]], [[b, a], [d, c]]);
}

export function norm2(s) { let n = 0; for (let i = 0; i < s.re.length; i++) n += s.re[i] ** 2 + s.im[i] ** 2; return n; }

// Eigenvalues of a real symmetric matrix of size n x n (row by row in A, which is overwritten), by Jacobi rotations.
export function symEig(A, n) {
  for (let sweep = 0; sweep < 50; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p * n + q] ** 2;
    if (off < 1e-24) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const apq = A[p * n + q];
      if (Math.abs(apq) < 1e-18) continue;
      const th = (A[q * n + q] - A[p * n + p]) / (2 * apq);
      const t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), sn = t * c;
      for (let k = 0; k < n; k++) { const x = A[k * n + p], y = A[k * n + q]; A[k * n + p] = c * x - sn * y; A[k * n + q] = sn * x + c * y; }
      for (let k = 0; k < n; k++) { const x = A[p * n + k], y = A[q * n + k]; A[p * n + k] = c * x - sn * y; A[q * n + k] = sn * x + c * y; }
    }
  }
  const ev = new Float64Array(n);
  for (let i = 0; i < n; i++) ev[i] = A[i * n + i];
  return ev;
}

// The probabilities p_i of the first h qubits: the eigenvalues of M M†, where M is the table of the amplitudes
// with one row for each state of the first h qubits and one column for each state of the others.
export function partProbabilities(s, K, h) {
  const nr = 1 << h, nc = 1 << (K - h), { re, im } = s;
  const N = 2 * nr, A = new Float64Array(N * N);   // the Hermitian matrix X + iY as the real symmetric matrix [[X, -Y], [Y, X]]
  for (let r1 = 0; r1 < nr; r1++) for (let r2 = r1; r2 < nr; r2++) {
    let x = 0, y = 0;
    for (let c = 0; c < nc; c++) {
      const ar = re[r1 * nc + c], ai = im[r1 * nc + c], br = re[r2 * nc + c], bi = im[r2 * nc + c];
      x += ar * br + ai * bi; y += ai * br - ar * bi;
    }
    A[r1 * N + r2] = x; A[r2 * N + r1] = x; A[(r1 + nr) * N + r2 + nr] = x; A[(r2 + nr) * N + r1 + nr] = x;
    A[r1 * N + r2 + nr] = -y; A[(r2 + nr) * N + r1] = -y; A[(r1 + nr) * N + r2] = y; A[r2 * N + r1 + nr] = y;
  }
  const ev = Array.from(symEig(A, N)).sort((a, b) => b - a), p = [];
  for (let i = 0; i < N; i += 2) p.push(Math.max(0, (ev[i] + ev[i + 1]) / 2));   // every eigenvalue appears twice
  return p;
}
export function entropyOf(p) { let S = 0; for (const x of p) if (x > 1e-15) S -= x * Math.log(x); return S; }
export const entanglementEntropy = (s, K, h) => entropyOf(partProbabilities(s, K, h));

// Page's formula for the average entropy of a part with m states, in a random state of a system with m n states, m <= n.
export function pageAverage(m, n) { let S = -(m - 1) / (2 * n); for (let k = n + 1; k <= m * n; k++) S += 1 / k; return S; }

// Counting of Section 8.2. All large numbers are returned as logarithms to the base 10.
export function fact(n) { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }
export function counts(K, m) {
  const params = Math.pow(4, K) - 1, d = fact(K) / fact(K / 2);
  const logUnitaries = params * Math.log10(m), stepsExact = params * Math.log(m) / Math.log(d), steps = Math.ceil(stepsExact - 1e-9);
  return { params, d, logUnitaries, stepsExact, steps, gates: steps * K / 2 };
}
