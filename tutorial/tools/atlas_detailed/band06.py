"""Detailed pictures of band 6 of the Atlas: Black hole thermodynamics."""
import math
from common import t, pts, path, snake

BAND = 6


def horizon():
    """6.1: light cones in a spacetime diagram (r to the right, time up), in the coordinates of the tutorial's figure:
    the edges of a cone at radius r have dr/dt = -sqrt(r_s/r) - 1 and -sqrt(r_s/r) + 1."""
    x0, rs, L, top = 0.20, 0.50, 0.235, 1.20
    X = lambda r: x0 + rs * r
    s = r"\fill[gray!12] (%.3f,0) rectangle (%.3f,%.3f);" % (x0, X(1), top) + "\n"
    s += r"\draw[->, line width=0.35pt] (%.3f,0) -- (%.3f,0);" % (x0, X(3.08)) + "\n"
    s += r"\draw[mcol, dashed, line width=0.6pt] (%.3f,0) -- (%.3f,%.3f);" % (X(1), X(1), top) + "\n"
    s += r"\begin{scope}\clip (%.3f,-0.02) rectangle (%.3f,%.3f);" % (x0, X(3.1), top + 0.02) + "\n"
    for y in (0.07, 0.47, 0.87):
        for r in (0.42, 1.0, 1.55, 2.1, 2.65):
            v = math.sqrt(1 / r)
            e = []
            for d in (-v - 1, -v + 1):
                h = math.hypot(d, 1)
                e.append((X(r) + L * d / h, y + L / h))
            s += r"\fill[ecol!25] (%.3f,%.3f) -- %s -- cycle;" % (X(r), y, " -- ".join("(%.3f,%.3f)" % p for p in e)) + "\n"
            s += r"\draw[ecol, line width=0.55pt, line join=round] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % (e[0] + (X(r), y) + e[1]) + "\n"
            if abs(r - 1.0) > 0.01:
                s += r"\draw[black, densely dotted, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (X(r), y, X(r), y + L) + "\n"
            s += r"\fill (%.3f,%.3f) circle (0.022);" % (X(r), y) + "\n"
    r0 = 2.36                                   # an observer falling from rest far away: dr/dt = -sqrt(r_s/r)
    obs = [(X(r0 * (1 - j / 30) ** 2), 0.0 + rs * (2 / 3) * (r0 ** 1.5 - (r0 * (1 - j / 30) ** 2) ** 1.5)) for j in range(31)]
    s += r"\draw[pcol, line width=0.8pt] plot coordinates {%s};" % pts(obs) + "\n"
    s += r"\end{scope}" + "\n"
    s += r"\draw[line width=0.6pt, decorate, decoration={zigzag, amplitude=0.7pt, segment length=2.6pt}] (%.3f,0) -- (%.3f,%.3f);" % (x0, x0, top) + "\n"
    s += t(X(1), top + 0.085, r"$r_s$", 0.9, ", mcol") + t(X(3.02), 0.1, r"$r$", 0.9)
    s += t(2.45, 0.92, r"$r_s = 2GM/c^2$") + t(2.45, 0.45, r"light cones\\ tilt inward", extra=", align=center")
    return s


def tube(x, y, ln, r, dots):
    """The interior at one moment: a tube of length ln whose cross-section is a sphere of radius r (drawn as an ellipse)."""
    a = max(0.3 * r, 0.012)
    s = r"\fill[gray!20] (%.3f,%.3f) rectangle (%.3f,%.3f);\fill[gray!20] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (x, y - r, x + ln, y + r, x + ln, y, a, r) + "\n"
    for j in range(1, 6):                       # cross-sections at equal steps of t
        s += r"\draw[gray!70, line width=0.2pt] (%.3f,%.3f) arc (-90:90:%.3f and %.3f);" % (x + ln * j / 6, y - r, a, r) + "\n"
    s += r"\draw[line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f) arc (90:-90:%.3f and %.3f) -- (%.3f,%.3f);" % (x, y + r, x + ln, y + r, a, r, x, y - r) + "\n"
    s += r"\fill[gray!38] (%.3f,%.3f) ellipse (%.3f and %.3f);\draw[line width=0.35pt] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (x, y, a, r, x, y, a, r) + "\n"
    s += r"\fill[pcol] (%.3f,%.3f) circle (0.028);\fill[ecol] (%.3f,%.3f) circle (0.028);" % (x + dots[0] * ln, y, x + dots[1] * ln, y) + "\n"
    return s


def singularity():
    """6.2: the interior at three moments (three values of r): the spheres shrink, the tube stretches, and r = 0 is the last moment."""
    s = r"\draw[->, gray, line width=0.4pt] (0.17,1.26) -- (0.17,0.02);" + "\n"
    s += tube(0.36, 1.03, 0.32, 0.225, (0.3, 0.82))
    s += tube(0.36, 0.58, 0.58, 0.125, (0.2, 0.8))
    s += tube(0.36, 0.30, 1.08, 0.04, (0.2, 0.8))
    s += r"\draw[line width=0.6pt, decorate, decoration={zigzag, amplitude=0.7pt, segment length=2.6pt}] (0.30,0.07) -- (1.50,0.07);" + "\n"
    s += r"\draw[scol, line width=0.5pt] (0.54,1.03) ellipse (0.067 and 0.225);" + "\n"
    s += t(1.0, 1.03, r"$0.9\, r_s$", 0.8) + t(1.25, 0.58, r"$0.5\, r_s$", 0.8)
    s += t(2.29, 0.66, r"$r = 0$: a moment\\ in the future,\\ not a place", extra=", align=center")
    return s


def temp():
    """6.3: Hawking radiation as pair production at the horizon: one quantum falls in (blue, dashed), one escapes (orange)."""
    cx, cy, R = 0.66, 0.66, 0.25
    s = ""
    for k, r in enumerate((0.60, 0.50, 0.40, 0.31)):
        s += r"\fill[ecol!%d] (%.3f,%.3f) circle (%.3f);" % (5 + 4 * k, cx, cy, r) + "\n"
    s += r"\fill[black] (%.3f,%.3f) circle (%.3f);\draw[mcol, dashed, line width=0.4pt] (%.3f,%.3f) circle (%.3f);" % (cx, cy, R, cx, cy, 0.375) + "\n"
    for j, a in enumerate((12, 63, 118, 170, 228, 287, 335)):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        p = (cx + (R + 0.055) * ca, cy + (R + 0.055) * sa)
        b = math.radians(a + 55)                # the partner moves inward, at an angle
        s += r"\draw[->, ecol, line width=0.45pt, decorate, decoration={snake, amplitude=0.6pt, segment length=3pt, post length=1.6pt}] (%.3f,%.3f) -- (%.3f,%.3f);" % (p[0], p[1], cx + 0.60 * ca, cy + 0.60 * sa) + "\n"
        s += r"\draw[->, mcol!60, densely dashed, line width=0.4pt, >={Stealth[length=2pt, width=1.6pt]}] (%.3f,%.3f) -- (%.3f,%.3f);" % (p[0], p[1], p[0] - 0.15 * math.cos(b - math.radians(55) + 0.5), p[1] - 0.15 * math.sin(b - math.radians(55) + 0.5)) + "\n"
        s += r"\fill[white] (%.3f,%.3f) circle (0.026);\fill[ecol!60!black] (%.3f,%.3f) circle (0.018);" % (p + p) + "\n"
    s += t(2.18, 0.78, r"{\fontsize{9}{10}\selectfont $T = \dfrac{\hbar c^3}{8\pi G M k_{\mathrm B}}$}") + t(2.18, 0.22, "Hawking radiation")
    return s


def entropy():
    """6.3: the horizon divided into cells of four Planck areas; one cell is marked."""
    R, tau, cx, cy, st = 0.59, math.radians(20), 0.72, 0.65, 15
    def proj(phi, lam):
        phi, lam = math.radians(phi), math.radians(lam)
        return (cx + R * math.cos(phi) * math.sin(lam),
                cy + R * (math.sin(phi) * math.cos(tau) - math.cos(phi) * math.cos(lam) * math.sin(tau)),
                math.sin(phi) * math.sin(tau) + math.cos(phi) * math.cos(lam) * math.cos(tau))
    s = r"\shade[ball color=gray!22] (%.3f,%.3f) circle (%.3f);" % (cx, cy, R) + "\n"
    a0, b0 = 15, 15
    cell = [proj(a0, b0 + i * st / 5)[:2] for i in range(6)] + [proj(a0 + st, b0 + st - i * st / 5)[:2] for i in range(6)]
    s += r"\fill[ecol!70] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % q for q in cell) + "\n"
    curves = [[proj(ph, l) for l in range(-180, 181, 5)] for ph in range(-75, 76, st)]
    curves += [[proj(ph, l) for ph in range(-90, 91, 5)] for l in range(-90, 91, st)]
    for c in curves:
        seg = []
        for x, y, z in c + [(0, 0, -1)]:
            if z > 0.02:
                seg.append((x, y))
            else:
                if len(seg) > 1:
                    s += r"\draw[gray!85, line width=0.25pt] plot coordinates {%s};" % pts(seg) + "\n"
                seg = []
    s += r"\draw[ecol!70!black, line width=0.4pt] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % q for q in cell) + "\n"
    s += r"\draw[line width=0.5pt] (%.3f,%.3f) circle (%.3f);" % (cx, cy, R) + "\n"
    m = proj(a0 + st / 2, b0 + st / 2)
    s += r"\draw[ecol, line width=0.35pt] (%.3f,%.3f) -- (1.37,0.52) -- (1.43,0.52);\fill[ecol] (%.3f,%.3f) circle (0.02);" % (m[0], m[1], m[0], m[1]) + "\n"
    s += t(2.25, 0.98, r"{\fontsize{9}{10}\selectfont $S = A / 4 \ell_{\mathrm P}^2$}") + t(2.21, 0.43, r"one unit per\\ four Planck areas", extra=", align=center")
    return s


def evap():
    """6.4: an evaporating black hole at four times: the mass falls, the temperature rises (shorter wavelengths, more quanta), and a final burst."""
    y = 0.80
    s = r"\draw[->, gray, line width=0.4pt] (0.10,0.33) -- (3.0,0.33);" + "\n"
    for cx, R, nq, seg, ln in ((0.47, 0.22, 6, 4.2, 0.15), (1.20, 0.15, 8, 3.3, 0.15), (1.80, 0.09, 10, 2.6, 0.15), (2.30, 0.045, 12, 2.0, 0.15)):
        s += r"\fill[ecol!10] (%.3f,%.3f) circle (%.3f);" % (cx, y, R + 0.03 + ln) + "\n"
        for j in range(nq):
            a = 2 * math.pi * (j + 0.5 * (nq % 4 == 0)) / nq + 0.2
            ca, sa = math.cos(a), math.sin(a)
            s += r"\draw[->, ecol, line width=0.4pt, >={Stealth[length=1.8pt, width=1.5pt]}, decorate, decoration={snake, amplitude=0.5pt, segment length=%.1fpt, post length=1.3pt}] (%.3f,%.3f) -- (%.3f,%.3f);" % (
                seg, cx + (R + 0.03) * ca, y + (R + 0.03) * sa, cx + (R + 0.03 + ln) * ca, y + (R + 0.03 + ln) * sa) + "\n"
        s += r"\fill[black] (%.3f,%.3f) circle (%.3f);" % (cx, y, R) + "\n"
        s += r"\draw[gray, line width=0.3pt] (%.3f,0.30) -- (%.3f,0.36);" % (cx, cx) + "\n"
    bx = 2.79                                    # the end of the evaporation
    s += r"\fill[ecol!12] (%.3f,%.3f) circle (0.2);\fill[ecol!30] (%.3f,%.3f) circle (0.1);" % (bx, y, bx, y) + "\n"
    for j in range(16):
        a = 2 * math.pi * j / 16
        r1 = 0.2 if j % 2 == 0 else 0.14
        s += r"\draw[ecol, line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (bx + 0.04 * math.cos(a), y + 0.04 * math.sin(a), bx + r1 * math.cos(a), y + r1 * math.sin(a)) + "\n"
    s += r"\draw[gray, line width=0.3pt] (%.3f,0.30) -- (%.3f,0.36);" % (bx, bx) + "\n"
    s += t(1.55, 0.14, r"$T$ rises as $M$ falls")
    return s


def page():
    """6.4: entropy of the radiation against time: Hawking's calculation (dashed), the Page curve (green), and the entropy
    of the black hole (gray), S_BH = S_0 (1 - t/t_ev)^(2/3) as in the tutorial's figure."""
    x0, y0, w, h = 0.31, 0.14, 0.93, 0.98
    sbh = lambda u: (1 - u) ** (2 / 3)
    us = [j / 60 for j in range(61)]
    up = 1 - 0.5 ** 1.5                          # the Page time: the two entropies are equal
    P = lambda u, v: (x0 + w * u, y0 + h * v)
    page_ = [P(u, 1 - sbh(u)) for u in us if u < up] + [P(up, 0.5)] + [P(u, sbh(u)) for u in us if u > up]
    s = r"\fill[pcol!15] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % p for p in page_) + "\n"
    s += r"\draw[gray!60, densely dotted, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (P(0, 1) + P(1, 1) + P(1, 0) + P(up, 0) + P(up, 0.5)) + "\n"
    s += r"\draw[gray, line width=0.5pt] plot coordinates {%s};" % pts([P(u, sbh(u)) for u in us]) + "\n"
    s += r"\draw[ecol, dashed, line width=0.55pt] plot coordinates {%s};" % pts([P(u, 1 - sbh(u)) for u in us if u >= up]) + "\n"
    s += r"\draw[pcol, line width=0.9pt, line join=round] plot coordinates {%s};" % pts(page_) + "\n"
    s += r"\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x0, y0, x0 + w + 0.17, y0, x0, y0, x0, y0 + h + 0.16) + "\n"
    s += r"\draw[line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (
        x0 + w * up, y0 - 0.03, x0 + w * up, y0 + 0.03, x0 + w, y0 - 0.03, x0 + w, y0 + 0.03, x0 - 0.03, y0 + h, x0 + 0.03, y0 + h) + "\n"
    s += r"\fill[pcol] (%.3f,%.3f) circle (0.03);" % P(up, 0.5) + "\n"
    s += t(x0 - 0.13, y0 + h, r"$S_0$", 0.8) + t(x0 + w + 0.02, y0 - 0.1, r"$t_{\mathrm{ev}}$", 0.8)
    s += t(2.23, 0.95, "Page curve", extra=", pcol") + t(2.23, 0.47, r"is the evaporation\\ unitary?", extra=", align=center")
    return s


TILES = {0: horizon, 1: singularity, 2: temp, 3: entropy, 4: evap, 5: page}
