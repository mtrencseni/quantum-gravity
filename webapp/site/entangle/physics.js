// Entanglement of two masses through their Newtonian potential energy.
export const G = 6.674e-11, HBAR = 1.0546e-34;
export const PROPOSAL = { m: 1e-14, d: 450e-6, dx: 250e-6, tau: 2.5 };   // numbers of the proposed experiment

// m in kg, d and dx in m, tau in s. Each mass is in a superposition of L and R, a distance dx apart;
// the centers of the two superpositions are a distance d apart.
export function phases(o) {
  const k = G * o.m * o.m * o.tau / HBAR;       // phase times distance, in m
  const rLL = o.d, rRR = o.d, rLR = o.d + o.dx, rRL = o.d - o.dx;
  const ph = { LL: k / rLL, LR: k / rLR, RL: k / rRL, RR: k / rRR };
  const dphi = ph.LR + ph.RL - ph.LL - ph.RR;
  const C = Math.abs(Math.sin(dphi / 2));        // concurrence of the state
  const vis = Math.abs(Math.cos(dphi / 2));      // interference left for one mass alone
  return { k, r: { LL: rLL, LR: rLR, RL: rRL, RR: rRR }, ph, dphi, C, vis, energy: G * o.m * o.m / rRL };
}
