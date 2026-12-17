"""Detailed pictures of band 4 of the Atlas: Gravitons and the perturbative theory."""
import math
from common import t, pts, path, snake

BAND = 4
TIP = "{Stealth[length=2.2pt, width=1.8pt]}"
SM_SYMBOLS = True      # particle symbols in the cells of the Standard Model chart


def wavy(col, a, b, lw=0.5):
    """A photon (mcol) or graviton (ecol) line between two points."""
    return r"\draw[%s, line width=%.2fpt, decorate, decoration={snake, amplitude=0.55pt, segment length=2.9pt}] (%.3f,%.3f) -- (%.3f,%.3f);" % (col, lw, a[0], a[1], b[0], b[1]) + "\n"


def osc():
    """The potential of the oscillator, the levels E_n = hbar omega (n + 1/2) and the densities |psi_n|^2."""
    xc, y0, step = 0.86, 0.03, 0.30
    k = 1.27 / 0.68 ** 2
    x1 = math.sqrt(0.5 * step / k)                       # turning point of n = 0, the unit of length
    s = r"\draw[-%s, line width=0.3pt] (0.12,%.3f) -- (1.66,%.3f);" % (TIP, y0, y0) + "\n"
    s += r"\draw[gray!60, line width=0.3pt] (%.3f,%.3f) -- (%.3f,1.3);" % (xc, y0, xc) + "\n"
    herm = [lambda z: 1.0, lambda z: 2 * z, lambda z: 4 * z * z - 2, lambda z: 8 * z ** 3 - 12 * z]
    for n in range(4):
        e = y0 + step * (n + 0.5)
        norm = 1.0 / (2 ** n * math.factorial(n) * math.sqrt(math.pi))
        zt = math.sqrt(2 * n + 1)
        zs = [-(zt + 1.25) + 2 * (zt + 1.25) * j / 120 for j in range(121)]
        ps = [(xc + x1 * z, e + 0.36 * norm * herm[n](z) ** 2 * math.exp(-z * z)) for z in zs]
        s += r"\fill[mcol!25] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % p for p in ps) + "\n"
        s += r"\draw[mcol, line width=0.3pt] %s;" % " -- ".join("(%.3f,%.3f)" % p for p in ps) + "\n"
        s += r"\draw[mcol, line width=0.8pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xc - x1 * zt, e, xc + x1 * zt, e) + "\n"
    s += r"\draw[line width=0.6pt] plot coordinates {%s};" % pts([(xc + 0.68 * (j - 30) / 30, y0 + k * (0.68 * (j - 30) / 30) ** 2) for j in range(61)]) + "\n"
    s += t(1.68, y0 + 0.11, "$q$", 0.8)
    s += t(2.42, 0.95, r"$[\hat q, \hat p] = i\hbar$") + t(2.4, 0.5, r"$E_n = \hbar\omega\, (n + \tfrac12)$", 0.85)
    return s


def qft():
    """The sum of Feynman diagrams for the scattering of two charges: one photon, then diagrams with four interactions."""
    sx, sy, yb = 0.27, 0.355, 0.51
    s = ""
    def legs(x0, kinks_l, kinks_r):
        o = ""
        for ks in (kinks_l, kinks_r):
            o += r"\draw[line width=0.6pt, line join=round] %s;" % " -- ".join("(%.3f,%.3f)" % (x0 + sx * x, yb + sy * y) for x, y in ks) + "\n"
        return o
    def dot(x0, x, y):
        return r"\fill (%.3f,%.3f) circle (0.026);" % (x0 + sx * x, yb + sy * y) + "\n"
    def ph(x0, a, b):
        return wavy("mcol", (x0 + sx * a[0], yb + sy * a[1]), (x0 + sx * b[0], yb + sy * b[1]))
    L1, R1 = [(0, 0), (0.3, 1.1), (0, 2.2)], [(1.7, 0), (1.4, 1.1), (1.7, 2.2)]
    xs = [0.10, 0.77, 1.44, 2.11]
    # one photon
    s += legs(xs[0], L1, R1) + ph(xs[0], (0.3, 1.1), (1.4, 1.1)) + dot(xs[0], 0.3, 1.1) + dot(xs[0], 1.4, 1.1)
    # two photons
    s += legs(xs[1], [(0, 0), (0.3, 0.7), (0.3, 1.5), (0, 2.2)], [(1.7, 0), (1.4, 0.7), (1.4, 1.5), (1.7, 2.2)])
    for y in (0.7, 1.5):
        s += ph(xs[1], (0.3, y), (1.4, y)) + dot(xs[1], 0.3, y) + dot(xs[1], 1.4, y)
    # a loop in the photon line
    s += legs(xs[2], L1, R1) + ph(xs[2], (0.3, 1.1), (0.58, 1.1)) + ph(xs[2], (1.12, 1.1), (1.4, 1.1))
    s += r"\draw[line width=0.6pt] (%.3f,%.3f) circle (%.3f);" % (xs[2] + sx * 0.85, yb + sy * 1.1, sx * 0.27) + "\n"
    for x in (0.3, 0.58, 1.12, 1.4):
        s += dot(xs[2], x, 1.1)
    # a photon emitted and absorbed by the same charge
    s += legs(xs[3], L1, R1) + ph(xs[3], (0.3, 1.1), (1.4, 1.1))
    c = [(xs[3] + sx * x, yb + sy * y) for x, y in ((1.45, 1.3), (2.05, 1.35), (2.15, 1.85), (1.65, 2.0))]
    s += r"\draw[mcol, line width=0.5pt, decorate, decoration={snake, amplitude=0.55pt, segment length=2.9pt}] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f);" % (c[0] + c[1] + c[2] + c[3]) + "\n"
    for x, y in ((0.3, 1.1), (1.4, 1.1), (1.45, 1.3), (1.65, 2.0)):
        s += dot(xs[3], x, y)
    for i in range(3):
        s += t(xs[i] + sx * 1.7 + 0.11, yb + sy * 1.1, "$+$", 0.85)
    s += t(2.83, yb + sy * 1.1, r"$+ \cdots$", 0.85)
    s += t(1.55, 0.32, r"fields $\to$ particles") + t(1.55, 0.1, "amplitude = sum of diagrams")
    return s


def sm():
    """The particles of the Standard Model: three generations of quarks and leptons, the carriers and the Higgs boson."""
    c, g, x0, ytop = 0.25, 0.03, 0.10, 1.22
    rows = [(("u", "c", "t"), "mcol"), (("d", "s", "b"), "mcol"), (("e", r"\mu", r"\tau"), "pcol"), ((r"\nu_e", r"\nu_\mu", r"\nu_\tau"), "pcol")]
    s = ""
    def cell(i, j, col, sym):
        xa, ya = x0 + i * (c + g) + (0.04 if i >= 3 else 0), ytop - j * (c + g) - c
        o = r"\draw[%s!75!black, fill=%s, line width=0.3pt, rounded corners=0.5pt] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (col.split("!")[0], col, xa, ya, xa + c, ya + c) + "\n"
        return o + (t(xa + c / 2, ya + c / 2, "$%s$" % sym, 0.8) if SM_SYMBOLS else "")
    for j, (syms, col) in enumerate(rows):
        for i, sym in enumerate(syms):
            s += cell(i, j, col + "!28", sym)
    for j, sym in enumerate((r"\gamma", "g", "W", "Z")):
        s += cell(3, j, "ecol!32", sym)
    s += cell(4, 0, "gray!35", "H")
    s += t(2.3, 0.8, "quarks, leptons,\\\\ carriers, Higgs", 0.9, ", align=center") + t(2.3, 0.3, "QED, weak, QCD", 0.9)
    return s


def graviton():
    """A wave of the deviation h and its effect on a ring of test masses during one period (spin 2: two axes of stretching)."""
    xs = [0.30, 0.72, 1.14, 1.56]
    per, ym, amp, yr, r, eps = 1.68, 1.15, 0.12, 0.64, 0.145, 0.32
    s = r"\draw[gray!70, line width=0.3pt] (0.1,%.3f) -- (1.72,%.3f);" % (ym, ym) + "\n"
    for i, x in enumerate(xs):
        h = math.cos(2 * math.pi * i / 4)
        s += r"\draw[gray!70, densely dotted, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x, yr + 0.22, x, ym + amp * h) + "\n"
        s += r"\draw[gray, densely dashed, line width=0.3pt] (%.3f,%.3f) circle (%.3f);" % (x, yr, r) + "\n"
        a, b = r * (1 + eps * h), r * (1 - eps * h)
        s += r"\draw[ecol!60, line width=0.3pt] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (x, yr, a, b) + "\n"
        for j in range(8):
            s += r"\fill (%.3f,%.3f) circle (0.022);" % (x + a * math.cos(j * math.pi / 4), yr + b * math.sin(j * math.pi / 4)) + "\n"
    ps = [(0.1 + 1.56 * j / 100, 0) for j in range(101)]
    s += r"\draw[-%s, ecol, line width=0.6pt] plot coordinates {%s} -- (1.72,%.3f);" % (
        TIP, pts([(x, ym + amp * math.cos(2 * math.pi * (x - xs[0]) / per)) for x, _ in ps]), ym + amp * math.cos(2 * math.pi * (1.66 - xs[0]) / per) + 0.02) + "\n"
    s += t(0.93, 0.17, r"quantum of $h_{\mu\nu}$")
    s += t(2.4, 0.9, "spin 2, massless", 0.88) + t(2.4, 0.48, r"$E = \hbar\omega$")
    return s


def spin2():
    """On the flat background: two masses exchange a graviton, and a graviton emits a graviton (the field couples to itself)."""
    s = ""
    for j in range(11):
        s += r"\draw[gray!30, line width=0.25pt] (0.10,%.3f) -- (1.40,%.3f) (%.3f,0.0) -- (%.3f,1.3);" % (0.13 * j, 0.13 * j, 0.10 + 0.13 * j, 0.10 + 0.13 * j) + "\n"
    sx, sy, yb = 0.25, 0.44, 0.08
    x0 = 0.16
    for ks in ([(0, 0), (0.5, 1.3), (0, 2.6)], [(2.4, 0), (1.9, 1.3), (2.4, 2.6)]):
        s += r"\draw[line width=0.7pt, line join=round] %s;" % " -- ".join("(%.3f,%.3f)" % (x0 + sx * x, yb + sy * y) for x, y in ks) + "\n"
    s += wavy("ecol", (x0 + sx * 0.5, yb + sy * 1.3), (x0 + sx * 1.9, yb + sy * 1.3), 0.6)
    x1 = 0.9
    v = (x1 + sx * 0.9, yb + sy * 1.3)
    for e in ((0.9, 0), (0.1, 2.6), (1.7, 2.6)):
        s += wavy("ecol", v, (x1 + sx * e[0], yb + sy * e[1]), 0.6)
    for p in ((x0 + sx * 0.5, yb + sy * 1.3), (x0 + sx * 1.9, yb + sy * 1.3), v):
        s += r"\fill (%.3f,%.3f) circle (0.032);" % p + "\n"
    s += t(2.24, 0.9, r"$g_{\mu\nu} = \eta_{\mu\nu} + h_{\mu\nu}$", 0.95) + t(2.24, 0.42, r"$\Rightarrow$ Einstein's\\ equations", 1.0, ", align=center")
    return s


def loops():
    """Left: the expansion parameter (E/E_P)^2 grows to 1 at the Planck energy (logarithmic axes), and a graviton loop.
    Right: the sizes of the terms of the potential on a logarithmic axis: Newton's term, the classical and the quantum correction."""
    ox, oy = 0.20, 0.52
    s = r"\draw[-%s, line width=0.3pt] (%.3f,%.3f) -- (1.24,%.3f);" % (TIP, ox, oy, oy) + "\n"
    s += r"\draw[-%s, line width=0.3pt] (%.3f,%.3f) -- (%.3f,1.32);" % (TIP, ox, oy, ox) + "\n"
    for j in range(1, 5):
        s += r"\draw[line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (ox + 0.215 * j, oy, ox + 0.215 * j, oy - 0.035, ox, oy + 0.167 * j, ox - 0.035, oy + 0.167 * j) + "\n"
    xp, y1 = ox + 0.86, oy + 0.668
    s += r"\draw[gray, densely dotted, line width=0.3pt] (%.3f,%.3f) -- (1.2,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (ox, y1, y1, xp, oy, xp, y1) + "\n"
    s += r"\draw[ecol, line width=0.8pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (ox + 0.02, oy + 0.03, xp + 0.07, y1 + 0.046) + "\n"
    s += r"\fill[ecol] (%.3f,%.3f) circle (0.035);" % (xp, y1) + "\n"
    s += t(ox - 0.1, y1, "$1$", 0.8) + t(1.32, oy + 0.01, "$E$", 0.8)
    cx, cy = 0.76, 0.70                                    # a graviton loop
    s += wavy("ecol", (cx - 0.25, cy), (cx - 0.09, cy)) + wavy("ecol", (cx + 0.09, cy), (cx + 0.25, cy))
    ring = [(cx + (0.09 + 0.014 * math.sin(8 * a)) * math.cos(a), cy + (0.09 + 0.014 * math.sin(8 * a)) * math.sin(a)) for a in [2 * math.pi * j / 160 for j in range(160)]]
    s += path(ring, "ecol, line width=0.5pt", closed=True)
    s += r"\fill (%.3f,%.3f) circle (0.022) (%.3f,%.3f) circle (0.022);" % (cx - 0.09, cy, cx + 0.09, cy) + "\n"
    s += t(0.74, 0.32, r"$G E^2 / \hbar c^5 \sim 1$", 0.85) + t(0.74, 0.11, r"at $E_{\mathrm P}$")
    s += r"\draw[gray!60, line width=0.3pt] (1.47,0.02) -- (1.47,1.3);" + "\n"
    s += t(2.27, 1.08, r"$V = -\dfrac{G m^2}{r}\, (1 + \ldots)$", 0.8)
    ya, xa, dec = 0.64, 1.68, 0.0172
    s += r"\draw[-%s, line width=0.4pt] (1.62,%.3f) -- (3.02,%.3f);" % (TIP, ya, ya) + "\n"
    for j in range(8):
        s += r"\draw[line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xa + 10 * dec * j, ya, xa + 10 * dec * j, ya - 0.04) + "\n"
    for col, d in (("black", 0.0), ("mcol", 26.35), ("ecol", 69.47)):
        s += r"\draw[%s, line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f);\fill[%s] (%.3f,%.3f) circle (0.04);" % (col, xa + dec * d, ya, xa + dec * d, ya + 0.13, col, xa + dec * d, ya + 0.13) + "\n"
    s += t(2.27, 0.24, r"low energies:\\ computable", 1.0, ", align=center")
    return s


TILES = {0: osc, 1: qft, 2: sm, 3: graviton, 4: spin2, 5: loops}
