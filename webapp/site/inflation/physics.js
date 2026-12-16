// One wave of a massless field during inflation with a constant rate H (de Sitter space).
// N is the time in units of 1/H, so the scale factor grows as e^N. x = k c/(a H) is 2 pi times c/H divided by
// the wavelength; it falls as e^(-N) and is 1 at N = Nx. The wave obeys  f'' + 3 f' + x^2 f = 0  (derivatives in N).
// Its two solutions, in units of the value at which the wave is frozen:  cos x + x sin x  and  x cos x - sin x.
export const xOf = (N, Nx) => Math.exp(Nx - N);
export const wave = (N, Nx, th) => { const x = xOf(N, Nx); return Math.cos(th) * (Math.cos(x) + x * Math.sin(x)) + Math.sin(th) * (x * Math.cos(x) - Math.sin(x)); };
export const envelope = (N, Nx) => Math.sqrt(1 + xOf(N, Nx) ** 2);   // size of the fluctuation, 1 when frozen
export const lambdaOverHorizon = (N, Nx) => 2 * Math.PI / xOf(N, Nx); // wavelength divided by c/H
