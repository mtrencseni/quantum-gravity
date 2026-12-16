// The estimate of the energy density of empty space against the measured value.
export const G = 6.6743e-11, c = 299792458, hbar = 1.054571817e-34, EV = 1.602176634e-19;
export const LAMBDA0 = 1.1e-52;                                   // measured cosmological constant, in 1/m^2
export const LP = Math.sqrt(hbar * G / c ** 3);                   // Planck length
export const measured = LAMBDA0 * c ** 4 / (8 * Math.PI * G);     // energy density that corresponds to Lambda, in J/m^3
export const estimate = (l) => hbar * c / l ** 4;                 // all waves longer than l, order of magnitude
export const lgRatio = (l) => Math.log10(estimate(l) / measured);
export const lengthOfEnergy = (E_eV) => hbar * c / (E_eV * EV);   // hbar c / E
export const agree = Math.pow(hbar * c / measured, 0.25);         // the length for which the estimate equals the measured value
