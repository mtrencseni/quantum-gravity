"""Detailed pictures of band 3 of the Atlas: Superposition and the gravitational field."""
import math
from common import t, pts, path, snake

BAND = 3
TIP = "{Stealth[length=2.2pt, width=1.8pt]}"


def twoslit():
    """Source, wall with two slits, wave fronts, screen with its brightness, and the intensity |psi1 + psi2|^2."""
    cy, xs, xw, xsc = 0.65, 0.16, 0.62, 1.42          # center line, source, wall, screen
    d, lam, hw = 0.14, 0.07, 0.03                     # slits at cy +- d, wavelength, half width of a slit
    s = ""
    # wave fronts: from the source to the wall, and from each slit to the screen
    s += r"\begin{scope}\clip (%.3f,0.03) rectangle (%.3f,1.27);" % (xs, xw) + "\n"
    for k in range(1, 9):
        s += r"\draw[mcol!55, line width=0.25pt] (%.3f,%.3f) circle (%.3f);" % (xs, cy, k * lam) + "\n"
    s += r"\end{scope}" + "\n"
    s += r"\begin{scope}\clip (%.3f,0.03) rectangle (%.3f,1.27);" % (xw, xsc) + "\n"
    for sy in (cy + d, cy - d):
        for k in range(1, 15):
            s += r"\draw[mcol!55, line width=0.25pt] (%.3f,%.3f) circle (%.3f);" % (xw, sy, k * lam) + "\n"
    s += r"\end{scope}" + "\n"
    s += r"\fill (%.3f,%.3f) circle (0.04);" % (xs, cy) + "\n"
    for a, b in ((0.03, cy - d - hw), (cy - d + hw, cy + d - hw), (cy + d + hw, 1.27)):
        s += r"\draw[line width=1.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xw, a, xw, b) + "\n"
    # intensity on the screen, with the exact path difference of the two slits
    L = xsc - xw
    def amp(y, sy):
        return math.exp(-((y - sy) / 0.42) ** 2 / 2)
    def inten(y):
        a1, a2 = amp(y, cy + d), amp(y, cy - d)
        r1, r2 = math.hypot(L, y - cy - d), math.hypot(L, y - cy + d)
        return a1 * a1 + a2 * a2 + 2 * a1 * a2 * math.cos(2 * math.pi * (r1 - r2) / lam), a1 * a1 + a2 * a2
    imax = inten(cy)[0]
    N = 124
    for j in range(N):                                # the screen: bright where the particles arrive
        y = 0.03 + 1.24 * (j + 0.5) / N
        pc = min(100, max(0, 100 * inten(y)[0] / imax))
        s += r"\fill[white!%.0f!black] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (pc, xsc, y - 0.62 / N, xsc + 0.11, y + 0.66 / N) + "\n"
    s += r"\draw[line width=0.3pt] (%.3f,0.03) rectangle (%.3f,1.27);" % (xsc, xsc + 0.11) + "\n"
    x0, w = xsc + 0.19, 0.50
    s += r"\draw[gray!70, line width=0.3pt] (%.3f,0.03) -- (%.3f,1.27);" % (x0, x0) + "\n"
    ys = [0.03 + 1.24 * j / 248 for j in range(249)]
    s += r"\draw[gray, densely dashed, line width=0.3pt] plot coordinates {%s};" % pts([(x0 + w * inten(y)[1] / imax, y) for y in ys]) + "\n"
    s += r"\draw[pcol, line width=0.6pt, line join=round] plot coordinates {%s};" % pts([(x0 + w * inten(y)[0] / imax, y) for y in ys]) + "\n"
    s += t(2.58, 0.19, r"$|\psi_1 {+} \psi_2|^2$", 0.85)
    return s


PATHS = [
    [-0.01, 0.17, 0.39, 0.71, 0.45, 0.33, 0.10, 0.23], [-0.22, -0.13, -0.06, 0.33, 0.79, 0.85, 0.93, 0.76],
    [-0.15, -0.13, -0.13, 0.12, 0.46, 0.81, 0.77, 0.66], [0.08, 0.11, -0.03, -0.05, -0.17, -0.25, 0.12, 0.22],
    [-0.26, -0.10, 0.46, 1.02, 1.05, 0.80, 0.43, 0.31], [0.11, -0.02, -0.06, -0.01, 0.08, 0.43, 0.62, 0.53],
    [-0.13, -0.28, -0.21, 0.27, 0.39, 0.75, 0.72, 0.58], [-0.15, -0.54, -0.68, -0.25, 0.61, 0.86, 1.06, 0.62],
    [0.12, -0.04, -0.10, 0.18, 0.35, 0.76, 0.52, 0.41], [0.16, 0.36, 0.39, 0.12, -0.12, -0.28, -0.04, 0.33],
    [0.00, 0.16, 0.40, 0.61, 0.65, 0.90, 0.81, 0.56], [0.07, 0.22, 0.33, 0.66, 0.37, 0.33, 0.33, 0.37],
    [-0.15, -0.01, 0.54, 0.93, 1.01, 0.66, 0.34, 0.27], [0.21, 0.49, 0.63, 0.59, 0.46, 0.52, 0.37, 0.44]]


def paths():
    """All paths from A to B (the paths of the tutorial's figure), with the classical path in color."""
    ax, ay, sx, sy = 0.26, 0.50, 0.415, 0.60
    f = lambda x, y: (ax + sx * x, ay + sy * y)
    s = ""
    for k, p in enumerate(PATHS):
        ys = [0.0] + p + [0.5]
        dev = max(abs(y - 0.5 * i / 9) for i, y in enumerate(ys))       # distance from the straight path
        s += r"\draw[gray!%d, line width=0.3pt] plot[smooth] coordinates {%s};" % (95 - int(45 * min(1, dev / 0.7)), pts([f(0.4 * i, y) for i, y in enumerate(ys)])) + "\n"
    a, b = f(0, 0), f(3.6, 0.5)
    s += r"\draw[ecol, line width=0.8pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (a + b) + "\n"
    s += r"\fill (%.3f,%.3f) circle (0.04) (%.3f,%.3f) circle (0.04);" % (a + b) + "\n"
    s += t(a[0] - 0.1, a[1] + 0.02, "$A$", 0.85) + t(b[0] + 0.11, b[1] + 0.02, "$B$", 0.85)
    s += t(2.44, 0.86, r"{\fontsize{9}{10}\selectfont $\sum e^{iS/\hbar}$}") + t(2.44, 0.42, "over all paths")
    return s


def feynarg():
    """The ball up with its field plus the ball down with its field; the test mass is pulled in two directions."""
    s = ""
    for x0, up in ((0.36, True), (1.10, False)):
        yb = 0.65 + (0.33 if up else -0.33)
        s += r"\draw[gray!60, densely dashed, line width=0.3pt] (%.3f,0.65) -- (%.3f,0.65);" % (x0 - (0.27 if up else 0.13), x0 + 0.46) + "\n"
        s += r"\draw[gray, densely dashed, line width=0.3pt] (%.3f,%.3f) circle (0.1);" % (x0, 1.3 - yb) + "\n"
        for k in range(8):
            c, n_ = math.cos(k * math.pi / 4), math.sin(k * math.pi / 4)
            s += r"\draw[-%s, mcol, line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (TIP, x0 + 0.27 * c, yb + 0.27 * n_, x0 + 0.13 * c, yb + 0.14 * n_) + "\n"
        s += r"\draw[fill=gray!45, line width=0.4pt] (%.3f,%.3f) circle (0.1);" % (x0, yb) + "\n"
        xm = x0 + 0.40
        ang = math.atan2(yb - 0.65, x0 - xm)
        s += r"\draw[-%s, ecol, line width=0.8pt] (%.3f,0.65) -- (%.3f,%.3f);" % (TIP, xm, xm + 0.3 * math.cos(ang), 0.65 + 0.3 * math.sin(ang)) + "\n"
        s += r"\fill (%.3f,0.65) circle (0.035);" % xm + "\n"
    s += t(0.89, 0.65, r"$+$")
    s += t(2.31, 0.65, r"mass in two places\\ $\Rightarrow$ field in\\ superposition", 0.85, ", align=center")
    return s


def semiclass():
    """The semiclassical equation, and the three possible readings of Page and Geilker: A, the average, B."""
    s = t(1.55, 1.08, r"{\fontsize{9}{10}\selectfont $G_{\mu\nu} = \dfrac{8\pi G}{c^4}\, \langle \hat T_{\mu\nu} \rangle$}", 0.95)
    y = 0.59
    for xc, kind in ((0.55, "a"), (1.55, "m"), (2.55, "b")):
        for sgn in (-1, 1):
            full = (kind == "a" and sgn < 0) or (kind == "b" and sgn > 0)
            xa, xb = xc + sgn * 0.17, xc + sgn * 0.37
            if kind == "m":
                s += r"\draw[fill=gray!28, line width=0.3pt] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (xa, y - 0.1, xb, y + 0.1) + "\n"
            elif full:
                s += r"\draw[fill=gray!75, line width=0.3pt] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (xa, y - 0.1, xb, y + 0.1) + "\n"
            else:
                s += r"\draw[gray!70, densely dotted, line width=0.3pt] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (xa, y - 0.1, xb, y + 0.1) + "\n"
        s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xc, y - 0.14, xc, y + 0.14) + "\n"
        dx = {"a": -0.08, "m": 0.0, "b": 0.08}[kind]
        s += r"\fill[ecol] (%.3f,%.3f) circle (0.04);" % (xc + dx, y) + "\n"
        xm = xc + 0.0
        if kind == "m":       # the average is not what is measured
            s += r"\draw[scol, line width=0.7pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (xm - 0.43, y - 0.15, xm + 0.43, y + 0.15, xm - 0.43, y + 0.15, xm + 0.43, y - 0.15) + "\n"
    s += t(1.55, 0.17, r"experiment of Page and Geilker;\\ collapse models", 1.0, ", align=center")
    return s


def bmv():
    """Two masses, each in a superposition of two positions L and R; the four pairs of positions have different distances."""
    y = 0.72
    x = {"1L": 0.36, "1R": 1.01, "2L": 1.53, "2R": 2.18}
    s = r"\draw[gray, line width=0.3pt] (0.12,%.3f) -- (2.42,%.3f);" % (y, y) + "\n"
    for a, b, h in (("1L", "2R", 0.50), ("1L", "2L", 0.36), ("1R", "2R", 0.36), ("1R", "2L", 0.20)):
        dist = x[b] - x[a]
        lw = 0.3 + 0.9 * (0.52 / dist) ** 2                      # the phase of a pair grows as 1 / distance
        col = "ecol" if h < 0.25 else "ecol!%d" % (45 + int(40 * 0.52 / dist))
        xm = (x[a] + x[b]) / 2
        s += r"\draw[%s, line width=%.2fpt] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f);" % (
            col, lw, x[a], y + 0.11, x[a] + 0.25 * dist, y + 0.11 + 1.33 * h, x[b] - 0.25 * dist, y + 0.11 + 1.33 * h, x[b], y + 0.11) + "\n"
    for k, col in (("1L", "ccol"), ("1R", "ccol"), ("2L", "tcol"), ("2R", "tcol")):
        s += r"\draw[fill=%s, line width=0.4pt] (%.3f,%.3f) circle (0.115);" % (col, x[k], y) + "\n"
        s += t(x[k], y, k[1], 0.8)
    for a, b, lab in (("1L", "1R", "mass 1"), ("2L", "2R", "mass 2")):
        s += r"\draw[line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % (x[a], y - 0.15, x[a], y - 0.21, x[b], y - 0.21, x[b], y - 0.15) + "\n"
        s += t((x[a] + x[b]) / 2, y - 0.33, lab)
    s += r"\draw[gray, line width=0.3pt] (1.27,%.3f) -- (2.5,%.3f);" % (y + 0.31, y + 0.31) + "\n"
    s += t(2.7, y + 0.31, r"$\Delta\phi$")
    s += t(1.55, 0.1, r"phases differ $\Rightarrow$ entangled")
    return s


def alicebob():
    """Left: the setup in space.  Right: the timing; light from Bob's start reaches Alice after she has finished."""
    s = ""
    # Alice: a mass in a superposition of two positions
    s += r"\draw[gray, densely dashed, line width=0.3pt] (0.12,0.44) rectangle (0.72,1.12);" + "\n"
    for yy in (0.95, 0.61):
        s += r"\draw[densely dashed, fill=mcol!25, draw=mcol, line width=0.4pt] (0.36,%.3f) circle (0.105);" % yy + "\n"
    s += r"\draw[%s-%s, line width=0.3pt] (0.58,0.61) -- (0.58,0.95);" % (TIP, TIP) + "\n"
    s += t(0.42, 1.24, "Alice")
    # Bob: a test mass, released or not
    s += r"\draw[gray, densely dashed, line width=0.3pt] (1.42,0.44) rectangle (1.98,1.12);" + "\n"
    for a in (152, 208):
        s += r"\draw[-%s, pcol, line width=0.6pt] (1.8,0.78) -- (%.3f,%.3f);" % (TIP, 1.8 + 0.27 * math.cos(math.radians(a)), 0.78 + 0.27 * math.sin(math.radians(a))) + "\n"
    s += r"\fill[pcol] (1.8,0.78) circle (0.05);" + "\n"
    s += t(1.7, 1.24, "Bob")
    s += r"\draw[%s-%s, gray, line width=0.3pt] (0.66,1.24) -- (1.5,1.24);" % (TIP, TIP) + "\n"
    s += snake((0.76, 0.78), (1.3, 0.78), "ecol", ", line width=0.5pt")
    s += r"\draw[-%s, ecol, line width=0.5pt] (1.29,0.78) -- (1.37,0.78);" % TIP + "\n"
    # the timing
    ox, oy, xa, xb = 2.22, 0.47, 2.36, 2.84
    s += r"\draw[-%s, line width=0.3pt] (%.3f,%.3f) -- (3.02,%.3f);" % (TIP, ox, oy, oy) + "\n"
    s += r"\draw[-%s, line width=0.3pt] (%.3f,%.3f) -- (%.3f,1.32);" % (TIP, ox, oy, ox) + "\n"
    s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) -- (%.3f,1.26) (%.3f,%.3f) -- (%.3f,1.26);" % (xa, oy, xa, xb, oy, xb) + "\n"
    s += r"\draw[mcol, line width=1.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xa, oy + 0.09, xa, oy + 0.45) + "\n"
    s += r"\draw[pcol, line width=1.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xb, oy + 0.09, xb, oy + 0.45) + "\n"
    s += r"\draw[-%s, gray, densely dashed, line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (TIP, xb, oy + 0.09, xa, oy + 0.09 + xb - xa) + "\n"
    s += t(3.0, oy + 0.1, "$x$", 0.8) + t(ox + 0.09, 1.27, "$t$", 0.8)
    s += t(1.55, 0.17, r"a graviton is emitted, or\\ the measurement is limited", 1.0, ", align=center")
    return s


TILES = {0: twoslit, 1: paths, 2: feynarg, 3: semiclass, 4: bmv, 5: alicebob}
