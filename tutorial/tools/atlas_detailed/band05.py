"""Detailed pictures of band 5 of the Atlas: Background independence and time."""
import math
from common import t, pts, path, snake

BAND = 5


def background():
    """5.1: the same two events x and y in two metrics; y is outside the light cone of x in one and inside in the other."""
    s = ""
    hw, hh, oy = 0.60, 0.70, 0.57
    for ox, k in ((0.72, 1.0), (2.38, 2.4)):          # k = half width of the cone per unit of height
        s += r"\begin{scope}[shift={(%.3f,%.3f)}]" % (ox, oy) + "\n"
        s += r"\begin{scope}\clip (%.3f,0) rectangle (%.3f,%.3f);" % (-hw, hw, hh) + "\n"
        s += r"\fill[ecol!18] (0,0) -- (%.3f,1) -- (%.3f,1) -- cycle;" % (-k, k) + "\n"
        for j in range(1, 5):                           # events at equal times after x
            y = 0.14 * j
            s += r"\draw[ecol!55, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (-k * y, y, k * y, y) + "\n"
        s += r"\draw[ecol, line width=0.7pt] (%.3f,1) -- (0,0) -- (%.3f,1);" % (-k, k) + "\n"
        s += r"\end{scope}" + "\n"
        s += r"\draw[->, line width=0.35pt] (%.3f,0) -- (%.3f,0);\draw[->, line width=0.35pt] (0,-0.05) -- (0,%.3f);" % (-hw - 0.04, hw + 0.07, hh + 0.06) + "\n"
        if k > 1.5:
            s += r"\draw[->, mcol, line width=0.5pt] (0.035,0.024) -- (0.385,0.257);" + "\n"
        else:
            s += r"\draw[gray, densely dotted, line width=0.4pt] (0.035,0.024) -- (0.385,0.257);" + "\n"
        s += r"\fill (0,0) circle (0.036) (0.42,0.28) circle (0.036);" + "\n"
        s += t(-0.09, -0.085, r"$x$") + (t(0.50, 0.40, r"$y$") if k > 1.5 else t(0.53, 0.17, r"$y$"))
        s += r"\end{scope}" + "\n"
    s += t(1.55, 0.92, r"{\fontsize{9}{10}\selectfont $+$}")
    s += t(1.55, 0.15, r"metric in superposition:\\ spacelike or timelike?", extra=", align=center")
    return s


def observables():
    """5.2: left, a collision of two particles on a curved coordinate grid; right, particles prepared and detected at a distant boundary."""
    s0, ox, oy = 0.3, 0.13, 0.36
    f = lambda u, v: (ox + s0 * (u + 0.243 * v), oy + s0 * (v + 0.22 * math.sin(1.717 * u)))
    s = ""
    for k in range(9):
        c = 0.35 * k
        w = "gray!75, line width=0.3pt" if k % 2 == 0 else "gray!45, line width=0.2pt"
        s += r"\draw[%s] plot[smooth] coordinates {%s};" % (w, pts([f(c, 0.2 * j) for j in range(15)])) + "\n"
        s += r"\draw[%s] plot[smooth] coordinates {%s};" % (w, pts([f(0.2 * j, c) for j in range(15)])) + "\n"
    P = lambda x, y: (ox + s0 * x, oy + s0 * y)
    s += path([P(0.50, 0.20), P(1.83, 3.00)], "mcol, line width=0.8pt") + path([P(2.60, 0.20), P(0.83, 3.00)], "pcol, line width=0.8pt")
    s += r"\draw[ecol, line width=0.6pt] (%.3f,%.3f) circle (0.055);" % f(1.4, 2.1) + "\n"
    s += r"\fill (%.3f,%.3f) circle (0.045);" % P(1.4, 2.1) + "\n"
    s += t(0.68, 0.12, "relational")
    # right: the boundary far away
    cx, cy, k = 2.25, 0.80, 0.215
    Q = lambda x, y: (cx + k * x, cy + k * y)
    s += r"\draw[gray, dashed, line width=0.4pt] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (cx, cy, 3.3 * k, 2.1 * k) + "\n"
    s += r"\fill[gray!22] (%.3f,%.3f) ellipse (%.3f and %.3f);\fill[gray!42] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (cx, cy, 1.2 * k, 0.85 * k, cx, cy, 0.7 * k, 0.48 * k) + "\n"
    s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (cx, cy, 1.2 * k, 0.85 * k) + "\n"
    for a, b in (((-2.70, -1.20), (-1.02, -0.52)), ((2.70, -1.20), (1.02, -0.52))):
        s += r"\draw[->, mcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (Q(*a) + Q(*b)) + "\n"
        s += r"\fill[mcol] (%.3f,%.3f) circle (0.035);" % Q(*a) + "\n"
    for a, b in (((-0.98, 0.49), (-2.62, 1.165)), ((0, 0.85), (0, 2.02)), ((0.98, 0.49), (2.62, 1.165))):
        s += r"\draw[->, pcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (Q(*a) + Q(*b)) + "\n"
    for a in ((-2.70, 1.20), (0, 2.10), (2.70, 1.20)):
        s += r"\fill[pcol] (%.3f,%.3f) circle (0.035);" % Q(*a) + "\n"
    s += t(2.25, 0.12, "at the boundary")
    return s


def slices():
    """5.3: spacetime cut into slices; lapse N and shift N^i between two neighboring slices, the metric h_ij within a slice."""
    xs = [0.10 + 0.08 * j for j in range(21)]
    lo = lambda x: 0.42 + 0.045 * math.sin(3.3 * x + 0.4)
    hi = lambda x: 0.93 - 0.05 * math.sin(3.0 * x - 0.3)
    s = r"\fill[mcol!8] %s -- %s -- cycle;" % (" -- ".join("(%.3f,%.3f)" % (x, lo(x)) for x in xs), " -- ".join("(%.3f,%.3f)" % (x, hi(x)) for x in reversed(xs))) + "\n"
    for g, w in ((lambda x: 0.12 + 0.03 * math.sin(3.6 * x + 1.2), "mcol!45, line width=0.35pt"), (lambda x: 1.27 - 0.03 * math.sin(2.7 * x + 0.5), "mcol!45, line width=0.35pt"),
                 (lo, "mcol, line width=0.8pt"), (hi, "mcol, line width=0.8pt")):
        s += r"\draw[%s] plot[smooth] coordinates {%s};" % (w, pts([(x, g(x)) for x in xs])) + "\n"
    xp, xq = 0.52, 1.02
    s += r"\draw[gray, densely dashed, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xp, lo(xp), xq, hi(xq)) + "\n"
    s += r"\draw[->, ecol, line width=0.7pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xp, lo(xp) + 0.03, xp, hi(xp) - 0.015) + "\n"
    s += r"\draw[->, ecol, line width=0.7pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xp + 0.03, hi(xp + 0.03) + 0.0, xq - 0.04, hi(xq - 0.04)) + "\n"
    s += r"\fill (%.3f,%.3f) circle (0.04) (%.3f,%.3f) circle (0.04);" % (xp, lo(xp), xq, hi(xq)) + "\n"
    s += t(0.40, 0.69, r"$N$", extra=", ecol") + t(0.78, 1.09, r"$N^i$", extra=", ecol")
    seg = [(1.22 + 0.06 * j, lo(1.22 + 0.06 * j)) for j in range(7)]
    s += r"\draw[pcol, line width=1.3pt] plot[smooth] coordinates {%s};" % pts(seg) + "\n"
    s += r"\draw[pcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (seg[0][0], seg[0][1] - 0.06, seg[0][0], seg[0][1] + 0.06, seg[-1][0], seg[-1][1] - 0.06, seg[-1][0], seg[-1][1] + 0.06) + "\n"
    s += t(1.40, 0.60, r"$h_{ij}$", extra=", pcol")
    s += t(2.40, 0.98, r"$h_{ij}$, $\pi^{ij}$") + t(2.40, 0.64, r"$\cH = 0$, $\cH_i = 0$", 0.85) + t(2.40, 0.32, "constraints")
    return s


def wdw():
    """5.4: the state assigns an amplitude (arrow in a circle) to each geometry of space; three geometries drawn as surfaces."""
    s = t(1.55, 1.17, r"{\fontsize{9}{10}\selectfont $\hat\cH\, \Psi[h_{ij}] = 0$}")
    bump = lambda u, v, u0, v0, a, w: a * math.exp(-((u - u0) ** 2 + (v - v0) ** 2) / w)
    hs = [lambda u, v: 0.0,
          lambda u, v: bump(u, v, 0.5, 0.5, 0.26, 0.05),
          lambda u, v: bump(u, v, 0.27, 0.55, 0.2, 0.028) + bump(u, v, 0.73, 0.45, 0.2, 0.028)]
    for k, h in enumerate(hs):
        x0, y0 = 0.10 + 1.0 * k, 0.43
        f = lambda u, v: (x0 + 0.66 * u + 0.24 * v, y0 + 0.24 * v + h(u, v))
        edge = [f(j / 20, 0) for j in range(21)] + [f(1, j / 20) for j in range(21)] + [f(1 - j / 20, 1) for j in range(21)] + [f(0, 1 - j / 20) for j in range(21)]
        s += r"\fill[mcol!10] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % p for p in edge) + "\n"
        for j in range(1, 7):
            s += r"\draw[mcol!80, line width=0.25pt] plot coordinates {%s};" % pts([f(j / 7, i / 20) for i in range(21)]) + "\n"
        for j in range(1, 5):
            s += r"\draw[mcol!80, line width=0.25pt] plot coordinates {%s};" % pts([f(i / 30, j / 5) for i in range(31)]) + "\n"
        s += r"\draw[mcol, line width=0.5pt] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % p for p in edge) + "\n"
        cx, cy, a = x0 + 0.45, 0.17, math.radians((40, 150, 262)[k])
        s += r"\draw[gray, densely dotted, line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx, 0.31, cx, 0.42) + "\n"
        s += r"\fill[white] (%.3f,%.3f) circle (0.13);\draw[gray, line width=0.35pt] (%.3f,%.3f) circle (0.13);" % (cx, cy, cx, cy) + "\n"
        s += r"\draw[gray!70, line width=0.2pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (cx - 0.13, cy, cx + 0.13, cy, cx, cy - 0.13, cx, cy + 0.13) + "\n"
        s += r"\draw[->, ecol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx, cy, cx + 0.125 * math.cos(a), cy + 0.125 * math.sin(a)) + "\n"
    return s


def time_():
    """5.4: the state does not depend on the time label: there is no clock outside the system."""
    cx, cy, R = 0.45, 0.70, 0.31
    s = r"\fill[gray!10] (%.3f,%.3f) circle (%.3f);\draw[gray, line width=0.6pt] (%.3f,%.3f) circle (%.3f);\draw[gray, line width=0.25pt] (%.3f,%.3f) circle (%.3f);" % (cx, cy, R, cx, cy, R, cx, cy, R - 0.035) + "\n"
    for j in range(12):
        a = math.radians(30 * j)
        r1 = R - (0.105 if j % 3 == 0 else 0.075)
        s += r"\draw[gray!70!black, line width=%.2fpt] (%.3f,%.3f) -- (%.3f,%.3f);" % (0.5 if j % 3 == 0 else 0.3, cx + r1 * math.cos(a), cy + r1 * math.sin(a), cx + (R - 0.045) * math.cos(a), cy + (R - 0.045) * math.sin(a)) + "\n"
    s += r"\draw[gray!60!black, line width=0.6pt, line cap=round] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx, cy, cx + 0.13 * math.cos(math.radians(-25)), cy + 0.13 * math.sin(math.radians(-25))) + "\n"
    s += r"\draw[gray!60!black, line width=0.4pt, line cap=round] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx, cy, cx, cy + 0.2) + "\n"
    s += r"\fill[gray!60!black] (%.3f,%.3f) circle (0.022);" % (cx, cy) + "\n"
    s += r"\draw[ecol, line width=0.9pt, line cap=round] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (cx - 0.36, cy - 0.36, cx + 0.36, cy + 0.36, cx - 0.36, cy + 0.36, cx + 0.36, cy - 0.36) + "\n"
    # the system: everything there is
    bx, by = 1.28, 0.70
    blob = [(bx + (0.30 + 0.03 * math.sin(3 * a + 0.6)) * math.cos(a), by + (0.44 + 0.03 * math.cos(2 * a)) * math.sin(a)) for a in [2 * math.pi * j / 40 for j in range(40)]]
    s += r"\draw[mcol, line width=0.6pt, fill=mcol!12] plot[smooth cycle] coordinates {%s};" % pts(blob) + "\n"
    for dx, dy, r in ((-0.12, 0.26, 0.022), (0.1, 0.22, 0.016), (0.14, -0.2, 0.022), (-0.1, -0.27, 0.016), (-0.17, -0.02, 0.014), (0.02, -0.33, 0.012), (0.17, 0.04, 0.012)):
        s += r"\fill[mcol!70] (%.3f,%.3f) circle (%.3f);" % (bx + dx, by + dy, r) + "\n"
    s += t(bx, by, r"$\Psi$", 1.15)
    s += t(2.34, 0.95, r"$\partial \Psi / \partial t = 0$") + t(2.34, 0.47, r"no time outside\\ the system", extra=", align=center")
    return s


QT = [(0.000, 0.800), (0.212, 0.684), (0.417, 0.379), (0.612, -0.006), (0.790, -0.361), (0.949, -0.615), (1.085, -0.754), (1.198, -0.799), (1.290, -0.786), (1.361, -0.746),
      (1.416, -0.697), (1.459, -0.650), (1.495, -0.603), (1.531, -0.551), (1.573, -0.486), (1.625, -0.396), (1.694, -0.268), (1.781, -0.092), (1.891, 0.134), (2.024, 0.391),
      (2.179, 0.632), (2.354, 0.783), (2.546, 0.767), (2.750, 0.549), (2.961, 0.168), (3.173, -0.263), (3.381, -0.611), (3.577, -0.785), (3.758, -0.770), (3.920, -0.616),
      (4.061, -0.395), (4.178, -0.170), (4.273, 0.024)]


def interp():
    """5.5: the variable q against the reading T of a clock inside the system (the curve of the tutorial's figure)."""
    x0, y0, kx, ky = 0.24, 0.66, 0.25, 0.52
    X = lambda T: x0 + kx * T
    Y = lambda q: y0 + ky * q
    s = ""
    for j in range(1, 5):
        s += r"\draw[gray!35, line width=0.2pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (X(j), Y(-1.0), X(j), Y(1.0)) + "\n"
    for q in (-0.8, 0.8):
        s += r"\draw[gray!35, line width=0.2pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x0, Y(q), X(4.4), Y(q)) + "\n"
    s += r"\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x0, y0, X(4.62), y0, x0, Y(-1.08), x0, Y(1.2)) + "\n"
    for j in range(1, 5):
        s += r"\draw[line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (X(j), y0 - 0.03, X(j), y0 + 0.03) + "\n"
    s += r"\draw[pcol, line width=0.8pt] plot[smooth] coordinates {%s};" % pts([(X(a), Y(b)) for a, b in QT[:31]]) + "\n"
    Tm, qm = 2.024, 0.391
    s += r"\draw[ecol, densely dotted, line width=0.5pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % (X(Tm), y0, X(Tm), Y(qm), x0, Y(qm)) + "\n"
    s += r"\fill[ecol] (%.3f,%.3f) circle (0.04);" % (X(Tm), Y(qm)) + "\n"
    s += t(X(4.4), y0 + 0.11, r"$T$") + t(x0 - 0.1, Y(1.05), r"$q$")
    s += t(2.28, 0.66, r"$q$ when a clock\\ inside the system\\ shows $T$", extra=", align=center")
    return s


TILES = {0: background, 1: observables, 2: slices, 3: wdw, 4: time_, 5: interp}
