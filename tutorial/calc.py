"""Recomputes the derived numbers quoted in the tutorial.  Run: python3 calc.py > calc.out

Inputs are of four kinds: physical constants (CODATA 2018, IAU), measured values taken from the
cited papers (GW150914 strain and frequency, the 1.7e5 amu clusters of Pedalino et al., the LHC
energy and circumference), illustrative choices (1 kg, 1 m, 1 m^3, K = 4, m = 4, the Bose et al.
parameters) and coefficients taken from the literature (41/10pi, gamma = 0.2375 from Meissner).
Numbers quoted from sources without computation (2.7 K, 1.6e26 m, the Fermi bound, 106/45,
the LQG log coefficients -1/2 and -3/2, the GW150914 masses and distance, the 31 GeV photon
and 7 Gyr travel time of GRB 090510, Feynman's 1 cm ball) are not recomputed here."""
from math import pi, sqrt, log, log10, factorial, exp, ceil

# CODATA 2018 / IAU values, SI
G = 6.67430e-11
c = 299792458.0
hbar = 1.054571817e-34
h = 2 * pi * hbar
kB = 1.380649e-23
eV = 1.602176634e-19
GeV = 1e9 * eV
Msun = 1.98841e30
Rsun = 6.957e8
Mearth = 5.9722e24
Rearth = 6.371e6
year = 365.25 * 86400
ly = c * year
amu = 1.66053907e-27
arcsec = pi / 180 / 3600

def show(name, val, unit=""):
    print(f"{name:58s} {val:.4g} {unit}")

print("== Planck units (Introduction)")
lP = sqrt(hbar * G / c**3); mP = sqrt(hbar * c / G); tP = lP / c; EP = mP * c**2
show("Planck length", lP, "m"); show("Planck time", tP, "s"); show("Planck mass", mP, "kg")
show("Planck energy", EP, "J"); show("Planck energy", EP / GeV, "GeV"); show("Planck area lP^2", lP**2, "m^2")

print("== Section 1")
show("corner radius of diamond with T = 2 s", c * 1.0, "m")

print("== Section 2")
show("8 pi G / c^4", 8 * pi * G / c**4, "s^2/(kg m)")
show("2GM/(R c^2), Earth surface", 2 * G * Mearth / (Rearth * c**2))
show("g = GM/R^2, Earth", G * Mearth / Rearth**2, "m/s^2")
hGW = 1e-21; L = 4000.0
show("LIGO arm change h L / 2", hGW * L / 2, "m")

print("== Section 3")
rs_sun = 2 * G * Msun / c**2; rs_earth = 2 * G * Mearth / c**2
show("r_s Sun", rs_sun, "m"); show("r_s Earth", rs_earth, "m")
show("Kretschmann at horizon, Sun: 12/r_s^4", 12 / rs_sun**4, "m^-4")
show("max proper time horizon->singularity, Sun: pi r_s/(2c)", pi * rs_sun / (2 * c), "s")

print("== Section 4 (BMV)")
m = 1e-14; dx = 250e-6; d = 450e-6; tau = 2.5
k = G * m**2 * tau / hbar
p_d, p_far, p_near = k / d, k / (d + dx), k / (d - dx)
show("G m^2 / hbar", G * m**2 / hbar, "m/s")
show("phase at d (LL, RR)", p_d, "rad"); show("phase at d+dx (LR)", p_far, "rad"); show("phase at d-dx (RL)", p_near, "rad")
show("entangling phase p_near + p_far - 2 p_d", p_near + p_far - 2 * p_d, "rad")
show("m in amu", m / amu); show("ratio to 1.7e5 amu cluster", m / amu / 1.7e5)
show("gravitational energy G m^2/(d-dx)", G * m**2 / (d - dx), "J")

print("== Section 5")
f = 150.0; w = 2 * pi * f
flux = c**3 * w**2 * hGW**2 / (32 * pi * G)
show("GW flux, h=1e-21, f=150 Hz", flux, "W/m^2")
show("graviton energy h f", h * f, "J")
show("gravitons per m^2 per s", flux / (h * f))
show("alpha", 1 / 137.035999)
E_lhc = 1.36e4 * GeV
show("(E/E_P)^2 at 13.6 TeV", (E_lhc / EP)**2)
defl = 4 * G * Msun / (c**2 * Rsun)
show("light deflection at solar limb 4GM/(c^2 R)", defl / arcsec, "arcsec")
show("half of it", defl / arcsec / 2, "arcsec")
m1 = m2 = 1.0; r = 1.0
show("classical correction 3G(m1+m2)/(r c^2)", 3 * G * (m1 + m2) / (r * c**2))
show("quantum correction (41/10pi) lP^2/r^2", 41 / (10 * pi) * lP**2 / r**2)
show("41/(10 pi)", 41 / (10 * pi))

print("== Section 7")
T = hbar * c**3 / (8 * pi * G * Msun * kB)
A = 4 * pi * rs_sun**2
S = A / (4 * lP**2)
show("Hawking T, Sun", T, "K"); show("horizon area, Sun", A, "m^2"); show("S/kB, Sun", S)
show("S/kB via 4 pi G M^2/(hbar c)", 4 * pi * G * Msun**2 / (hbar * c))
show("log10 of number of states = S/ln 10", S / log(10))
tev = 5120 * pi * G**2 * Msun**3 / (hbar * c**4)
show("evaporation time, Sun", tev / year, "yr")
show("T S = M c^2 / 2 check: TS kB/(M c^2)", T * S * kB / (Msun * c**2))

show("protons in the Sun, Msun/m_p", Msun / 1.67262192e-27)
print("== Section 8")
show("ring size for E_P at LHC field: 26.7 km * E_P/13.6 TeV", 26.7e3 * EP / E_lhc / ly, "light years")
show("E_P / 13.6 TeV", EP / E_lhc)

print("== Section 9")
V = 1.0; R = (3 * V / (4 * pi))**(1 / 3); Asph = 4 * pi * R**2
show("radius of 1 m^3 sphere", R, "m"); show("its area", Asph, "m^2")
show("Planck cells in 1 m^3", V / lP**3); show("area bound A/(4 lP^2)", Asph / (4 * lP**2))
show("ratio cells / area bound", (V / lP**3) / (Asph / (4 * lP**2)))
show("mass of black hole of that radius", R * c**2 / (2 * G), "kg")
K = 4
show("amplitudes 2^K", 2**K); show("max entropy K ln 2", K * log(2))
show("unitary parameters 4^K - 1", 4**K - 1)
dd = factorial(K) // factorial(K // 2)
show("pairings per step d", dd)
show("log10 of 4^255", 255 * log10(4))
show("steps D with 12^D >= 4^255", 255 * log(4) / log(12))
Dmin = ceil(255 * log(4) / log(12)); show("ceil, and gates = D K/2", Dmin); show("gates", Dmin * K // 2)
show("max entropy of half: (K/2) ln 2", K / 2 * log(2))
show("rate M c^2/(2 hbar) = TS/hbar, Sun", Msun * c**2 / (2 * hbar), "1/s")
rdS = 1.6e26
show("de Sitter entropy pi r^2 / lP^2, r=1.6e26 m", pi * rdS**2 / lP**2)

print("== Section 12")
show("257/90 - 1/2", 257 / 90 - 0.5); show("106/45", 106 / 45)
show("tidal c^2/r_s^2, Sun (Section 3)", c**2 / rs_sun**2, "1/s^2")
show("proton diameter 1.7e-15 m / Planck length", 1.7e-15 / lP); show("LIGO arm change / proton diameter", hGW * L / 2 / 1.7e-15)
show("60 L gasoline at 34 MJ/L", 60 * 34e6, "J")
print("== Section 10")
gamma = 0.2375
for j in (0.5, 1.0, 1.5):
    show(f"LQG area j={j}, gamma=0.2375", 8 * pi * gamma * lP**2 * sqrt(j * (j + 1)), "m^2")
show("three punctures 1/2,1/2,1", 8 * pi * gamma * lP**2 * (2 * sqrt(0.75) + sqrt(2)), "m^2")
show("in units of lP^2", 8 * pi * gamma * (2 * sqrt(0.75) + sqrt(2)))

# Section 1.1 (equivalence principle)
_g, _c = 9.81, 299792458.0
print("gh/c^2 for h = 1 m: %.2e" % (_g * 1.0 / _c**2))
print("relative acceleration, 1 m apart at Earth's surface, g d / R: %.2e m/s^2" % (_g * 1.0 / 6.371e6))

# Section 1.1 (Newton's Moon test)
import math as _m
print("g/60^2: %.2e m/s^2" % (9.81 / 3600))
print("4 pi^2 r / T^2 for the Moon: %.2e m/s^2" % (4 * _m.pi**2 * 3.84e8 / (27.3 * 86400)**2))
_r, _T = 3.84e8, 27.3 * 86400
_v = 2 * _m.pi * _r / _T
print("Moon: r/R_E = %.1f, T = %.3e s, v = %.3e m/s, v^2/r = %.2e m/s^2" % (_r / 6.371e6, _T, _v, _v**2 / _r))
print("fall in 1 s: stone %.2f m, Moon %.2e m" % (0.5 * 9.81, 0.5 * _v**2 / _r))

# Section 1.2 (speed of electromagnetic waves)
print("1/sqrt(eps0 mu0): %.3e m/s" % (1 / _m.sqrt(8.8541878e-12 * 1.25663706e-6)))
print("velocity addition u=v=0.5c: %.2f c; sqrt(1-0.6^2) = %.2f; mc^2 for 1 kg: %.2e J = %.2f years of 1 GW" % ((0.5 + 0.5) / (1 + 0.25), (1 - 0.36) ** 0.5, 299792458.0**2, 299792458.0**2 / (1e9 * 365.25 * 86400)))

# Section 1.3 (perihelion advance of Mercury)
_GM, _a, _e, _P = 1.32712440e20, 5.7909e10, 0.2056, 87.969
_dphi = 6 * _m.pi * _GM / (299792458.0**2 * _a * (1 - _e**2))
_n = 36525 / _P
print("Mercury: %.3e rad per orbit, %.0f orbits per century, %.1f arcsec per century" % (_dphi, _n, _dphi * _n * 206264.8))

# Section 1.2 (muon experiment of Frisch and Smith)
_h, _b, _tau = 1907.0, 0.995, 2.197e-6
_t = _h / (_b * 299792458.0); _gam = 1 / _m.sqrt(1 - _b**2)
print("muons: flight time %.2e s, gamma %.1f, survive without dilation %.3f, with %.3f, contracted height %.0f m"
      % (_t, _gam, _m.exp(-_t / _tau), _m.exp(-_t / (_gam * _tau)), _h / _gam))
show("mutual attraction, two 1 kg objects at 1 m, relative acceleration 2Gm/d^2 (Section 1.3)", 2 * G * 1.0 / 1.0**2, "m/s^2")

show("length contraction example: vL/c^2 for L = 1 m, v = 0.6c (Section 1.2)", 0.6 * 1.0 / 299792458.0, "s")
print("length contraction example: ruler moved %.2f m, contracted marks %.2f m" % (0.6**2, 0.8 * 0.8))

_a, _c = 1.0, 1.5
print("stretched sphere (half-axes r0, r0, 1.5 r0): K at the ends %.3f / r0^2, K at the middle %.3f / r0^2 (Section 2.3)" % (_c**2 / _a**4, 1 / _c**2))
print("worldline figure: gamma at 0.6c = %.3f" % (1 / _m.sqrt(1 - 0.36)))

show("energy density of water at rest, rho c^2 (Section 3.1)", 1000.0 * 299792458.0**2, "J/m^3")
print("coordinates example (Section 3.1): ln 2 = %.2f, ln 1.5 = %.2f" % (_m.log(2), _m.log(1.5)))
print("center of the Sun (Section 3.1): p / (rho c^2) = %.1e, with p = 2.5e16 Pa and rho = 1.5e5 kg/m^3 (values from memory)" % (2.5e16 / (1.5e5 * 299792458.0**2)))

# action of histories of the mass on a spring (Section 3.1, figure): m = 1 kg, k = 1 N/m, t from 0 to 2 s
def _spring_action(f, T=2.0, n=20000):
    h = T / n; S = 0.0
    for i in range(n):
        t = (i + 0.5) * h
        v = (f(t + h / 2) - f(t - h / 2)) / h
        S += (0.5 * v * v - 0.5 * f(t) ** 2) * h
    return S
_pi = _m.pi
for _name, _f in [("sin t", lambda t: _m.sin(t)),
                  ("straight line", lambda t: _m.sin(2.0) * t / 2.0),
                  ("sin t + 0.4 sin(pi t/2)", lambda t: _m.sin(t) + 0.4 * _m.sin(_pi * t / 2)),
                  ("sin t - 0.3 sin(pi t/2)", lambda t: _m.sin(t) - 0.3 * _m.sin(_pi * t / 2)),
                  ("sin t + 0.25 sin(pi t)", lambda t: _m.sin(t) + 0.25 * _m.sin(_pi * t))]:
    print("spring action, x(t) = %-26s S = %+.3f J s" % (_name + ":", _spring_action(_f)))
print("spring action along the family sin t + a sin(pi t/2): S(a) = S(0) + %.3f a^2" % (0.5 * ((_pi / 2) ** 2 - 1)))
print("uniform sphere (Section 3.2): Phi(R-) / (GM/R) = %.3f, Phi(0) / (GM/R) = %.3f, slopes at R: inside %.3f, outside %.3f (units GM/R^2)" % (-0.5 * (3 - 1), -1.5, 1.0, 1.0))
print("coordinate velocity of light at the edge of the Sun: 2GM/(R c^2) = %.2e" % (2 * G * Msun / (Rsun * c**2)))
print("neutron at c/100 past the edge of the Sun: 2GM/(R v^2) = %.4f rad = %.2f degrees" % (2*G*Msun/(Rsun*(c/100)**2), 2*G*Msun/(Rsun*(c/100)**2)*180/pi))
_g = 9.81
print("ball and bullet over 10 m: ball 5 m/s: T = %.2f s, rise %.2f m, cT = %.2e m; bullet 500 m/s: T = %.3f s, rise %.2e m, cT = %.2e m; c^2/g = %.2e m = %.2f light-years" % (2.0, _g*4/8, c*2.0, 0.02, _g*0.02**2/8, c*0.02, c*c/_g, c*c/_g/9.4607e15))
