"""Detailed pictures of band 7 of the Atlas: Cosmology and the early universe."""
import math, random
from common import t, pts, path, snake

BAND = 7
BIG = r"{\fontsize{9}{10}\selectfont %s}"


def axes(x0, y0, x1, y1, xl="", yl=""):
    s = r"\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x0, y0, x1, y0, x0, y0, x0, y1) + "\n"
    if xl: s += t(x1 - 0.05, y0 - 0.1, xl, 0.85)
    if yl: s += t(x0 - 0.09, y1 - 0.08, yl, 0.85)
    return s


def expand():
    """Galaxies on a grid of fixed coordinates at two times (fig:expansion a): all distances grow by the same factor."""
    gal = [(0.5, 0.5), (1.5, 0.6), (2.6, 0.4), (3.4, 1.3), (0.6, 1.7), (2.0, 1.9), (1.2, 2.8), (3.0, 2.6), (0.4, 3.5), (2.2, 3.5), (3.6, 3.6)]
    def patch(x0, y0, L, r):
        c = L / 4
        s = r"\fill[mcol!7] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (x0, y0, x0 + L, y0 + L)
        for k in range(5):
            s += r"\draw[gray!70, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (x0 + k * c, y0, x0 + k * c, y0 + L, x0, y0 + k * c, x0 + L, y0 + k * c)
        for gx, gy in gal:
            s += r"\fill[mcol] (%.3f,%.3f) circle (%.3f);" % (x0 + gx * c, y0 + gy * c, r)
        return s + "\n"
    xa, ya, La = 0.12, 0.40, 0.44
    xb, yb, Lb = 0.74, 0.10, 0.98
    s = r"\draw[gray!60, line width=0.25pt, densely dashed] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (xa + La, ya + La, xb, yb + Lb, xa + La, ya, xb, yb) + "\n"
    s += patch(xa, ya, La, 0.022) + patch(xb, yb, Lb, 0.032)
    # the same cell at the two times
    s += r"\draw[ecol, line width=0.6pt] (%.3f,%.3f) rectangle (%.3f,%.3f) (%.3f,%.3f) rectangle (%.3f,%.3f);" % (xa + La / 4, ya + La / 4, xa + La / 2, ya + La / 2, xb + Lb / 4, yb + Lb / 4, xb + Lb / 2, yb + Lb / 2) + "\n"
    s += t(xa + La / 2, ya - 0.13, "earlier", 0.85) + t(xb + Lb / 2, yb + Lb + 0.09, "later", 0.85)
    s += t(2.42, 0.85, BIG % r"$H = \dot a / a$", 0.95) + t(2.40, 0.42, r"scale factor $a(t)$", 0.82)
    return s


def bigbang():
    """a(t) from the Friedmann equation with radiation, matter and Lambda (schematic fractions, as in fig:expansion b); the density (dashed) grows without limit as t -> 0."""
    X0, Y0 = 0.24, 0.12
    Or, Om, Ol = 1.0, 0.8, 0.08
    a, tt, da, c = 0.0, 0.0, 0.0025, []
    while a < 5.0:                                   # dt = da / (da/dt)
        c.append((tt, a, 0 if Or / max(a, 1e-9) > Om else (1 if Om > Ol * a ** 3 else 2)))
        am = a + da / 2
        tt += da / math.sqrt(Or / am ** 2 + Om / am + Ol * am ** 2); a += da
    sx, sy = 1.38 / c[-1][0], 1.08 / c[-1][1]
    f = lambda p: (X0 + sx * p[0], Y0 + sy * p[1])
    s, seg = "", [[f(p) for p in c if p[2] == k] for k in range(3)]
    seg[1].insert(0, seg[0][-1]); seg[2].insert(0, seg[1][-1])
    for k, col in enumerate(("ecol!10", "mcol!10", "pcol!12")):
        s += r"\fill[%s] %s -- (%.3f,%.3f) -- (%.3f,%.3f) -- cycle;" % (col, " -- ".join("(%.3f,%.3f)" % p for p in seg[k][::8] + seg[k][-1:]), seg[k][-1][0], Y0, seg[k][0][0], Y0) + "\n"
    rho = [(X0 + sx * p[0], Y0 + 0.07 * (Or / p[1] ** 4 + Om / p[1] ** 3 + Ol)) for p in c[6::6] if 0.07 * (Or / p[1] ** 4 + Om / p[1] ** 3 + Ol) < 1.12]
    s += path(rho, "gray, line width=0.4pt, densely dashed")
    s += axes(X0, Y0, 1.74, 1.3, "$t$", "$a$")
    for k, col in enumerate(("ecol", "mcol", "pcol")):
        s += path(seg[k][::8] + seg[k][-1:], col + ", line width=0.9pt")
    s += r"\fill (%.3f,%.3f) circle (0.045);" % (X0, Y0) + "\n"
    s += t(0.47, 1.12, r"$\rho$", 0.85, ", gray")
    s += t(2.42, 0.92, r"$a = 0$ at $t = 0$", 0.9) + t(2.42, 0.45, r"infinite density\\ and curvature", 0.9, ", align=center")
    return s


def inflation():
    """a(t) grows exponentially while the field phi changes slowly; then phi oscillates and the growth is slow (fig:phit)."""
    X0, Y0, xe, x1 = 0.24, 0.12, 1.12, 1.74
    s = r"\fill[gray!14] (%.3f,%.3f) rectangle (%.3f,1.27);\draw[gray, line width=0.3pt, densely dotted] (%.3f,%.3f) -- (%.3f,1.27);" % (X0, Y0, xe, xe, Y0, xe) + "\n"
    # the field: slow decrease, then damped oscillation around zero (dashed line)
    yz, phi = 0.36, []
    for k in range(101):
        x = X0 + (x1 - X0) * k / 100
        if x <= xe: v = 0.84 - 0.74 * (x - X0) / (xe - X0)
        else:
            u = (x - xe) / (x1 - xe)
            v = 0.1 * math.cos(2 * math.pi * 3.2 * u) / (1 + 5.0 * u) - 0.0 * u
        phi.append((x, yz + v))
    s += r"\draw[gray, line width=0.3pt, densely dashed] (%.3f,%.3f) -- (%.3f,%.3f);" % (X0, yz, x1, yz) + "\n"
    s += path(phi, "ecol, line width=0.6pt")
    # the scale factor: exponential, then a power of t with the same slope at the join
    H = 4.6
    a0 = 0.013; ae = a0 * math.exp(H * (xe - X0))
    infl = [(X0 + (xe - X0) * k / 40, Y0 + a0 * math.exp(H * (xe - X0) * k / 40)) for k in range(41)]
    after = [(xe + (x1 - xe) * k / 20, Y0 + ae + 0.488 * (math.sqrt((x1 - xe) * k / 20 + 0.005) - math.sqrt(0.005))) for k in range(21)]
    s += path(infl, "pcol, line width=0.9pt") + path(after, "pcol, line width=0.9pt")
    s += axes(X0, Y0, 1.82, 1.3, "$t$")
    s += t(0.42, 1.14, r"$\phi$", 0.9, ", ecol") + t(0.93, 0.80, r"$a$", 0.9, ", pcol!80!black") + t(0.68, 0.01, "inflation", 0.8, ", gray!60!black")
    s += t(2.46, 0.88, BIG % r"$a \propto e^{Ht}$") + t(2.46, 0.42, r"growth by a\\ factor $10^{26}$", 1.0, ", align=center")
    return s


def fluct():
    """One wave of R oscillates and then keeps a constant amplitude (fig:horizonexit b); the variations grow into galaxies (fig:structure)."""
    X0, x1, yz, A = 0.16, 1.72, 1.02, 0.27
    xs = 0.92                                 # the wavelength becomes longer than c/H here
    w, env = [], []
    for k in range(141):
        x = X0 + (x1 - X0) * k / 140
        u = (x - xs) / (xs - X0)              # -1 at the start, 0 at the exit
        e = 0.42 + 0.58 * math.exp(-3.2 * (u + 1)) if u < 0 else 0.42 + 0.58 * math.exp(-3.2) * math.exp(-4 * u)
        ph = 2 * math.pi * 3.25 * (1 - math.exp(-2.2 * (u + 1))) / (1 - math.exp(-2.2))   # the phase stops changing after the exit
        v = e * math.cos(ph) if u < 0 else e * (1 - (1 - math.cos(ph)) * math.exp(-5 * u))
        w.append((x, yz + A * v)); env.append((x, e))
    s = r"\fill[gray!14] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (xs, yz - A - 0.02, x1, yz + A + 0.03)
    s += r"\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (X0, yz, x1 + 0.08, yz, X0, yz - A - 0.02, X0, yz + A + 0.03) + "\n"
    s += path([(x, yz + A * e) for x, e in env if x <= xs], "gray, line width=0.3pt, densely dashed") + path([(x, yz - A * e) for x, e in env if x <= xs], "gray, line width=0.3pt, densely dashed")
    s += r"\draw[gray, line width=0.3pt, densely dotted] (%.3f,%.3f) -- (%.3f,%.3f);" % (xs, yz - A - 0.02, xs, yz + A + 0.03) + "\n"
    s += path(w, "ecol, line width=0.7pt")
    s += t(1.34, yz - 0.14, "constant", 0.8)
    # two boxes: nearly uniform matter, then galaxies
    rnd = random.Random(7)
    L, ya, xa, xb = 0.56, -0.01, 0.16, 1.16
    dens = lambda x, y: math.sin(2 * math.pi * (1.0 * x + 0.3)) * math.cos(2 * math.pi * (1.0 * y + 0.1)) + 0.6 * math.sin(2 * math.pi * (2 * x - y + 0.2))
    P = [((i + 0.5 + 0.5 * (rnd.random() - 0.5)) / 9, (j + 0.5 + 0.5 * (rnd.random() - 0.5)) / 9) for i in range(9) for j in range(9)]
    def moved(p, amt):
        x, y = p; h = 0.01
        gx = (dens(x + h, y) - dens(x - h, y)) / (2 * h); gy = (dens(x, y + h) - dens(x, y - h)) / (2 * h)
        return (min(0.97, max(0.03, x + amt * gx)), min(0.97, max(0.03, y + amt * gy)))
    for x0, amt, r in ((xa, 0.0015, 0.014), (xb, 0.016, 0.016)):
        s += r"\fill[mcol!6] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (x0, ya, x0 + L, ya + L)
        s += r"\fill[mcol] " + " ".join("(%.3f,%.3f) circle (%.3f)" % (x0 + L * q[0], ya + L * q[1], r) for q in (moved(p, amt) for p in P)) + ";\n"
        s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (x0, ya, x0 + L, ya + L) + "\n"
    s += r"\draw[->, line width=0.5pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xa + L + 0.08, ya + L / 2, xb - 0.08, ya + L / 2) + "\n"
    s += t(2.50, 0.62, r"quantum\\ fluctuations\\ $\to$ galaxies", 1.0, ", align=center")
    return s


def cc():
    """The measured energy density of empty space and the two estimates on a logarithmic axis (fig:ccsides)."""
    X0, u, ya = 0.2, 2.62 / 13.0, 0.72
    xm, x1, x2 = X0 + 0.996 * u, X0 + 6.435 * u, X0 + 12.415 * u
    s = t(1.55, 1.2, BIG % r"$\Lambda = 1.1 \times 10^{-52}\ \mathrm{m^{-2}}$", 0.92)
    s += r"\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (X0 - 0.08, ya, X0 + 13 * u + 0.16, ya) + "\n"
    for k in range(8):
        s += r"\draw[line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (X0 + k * 1.857 * u, ya - 0.035, X0 + k * 1.857 * u, ya + 0.035)
    s += "\n" + r"\fill[mcol] (%.3f,%.3f) circle (0.05);\fill[ecol] (%.3f,%.3f) circle (0.05) (%.3f,%.3f) circle (0.05);" % (xm, ya, x1, ya, x2, ya) + "\n"
    s += t(xm + 0.02, ya + 0.17, "measured", 0.85, ", mcol!80!black") + t((x1 + x2) / 2, ya + 0.2, "estimated", 0.85, ", ecol!80!black")
    s += r"\draw[ecol, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (x1 + 0.03, ya + 0.06, (x1 + x2) / 2 - 0.37, ya + 0.19, x2 - 0.03, ya + 0.06, (x1 + x2) / 2 + 0.37, ya + 0.19) + "\n"
    for xe, yy in ((x1, ya - 0.14), (x2, ya - 0.24)):
        s += r"\draw[gray, line width=0.3pt, densely dotted] (%.3f,%.3f) -- (%.3f,%.3f);\draw[<->, line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xe, ya - 0.06, xe, yy, xm, yy, xe, yy) + "\n"
    s += r"\draw[gray, line width=0.3pt, densely dotted] (%.3f,%.3f) -- (%.3f,%.3f);" % (xm, ya - 0.06, xm, ya - 0.24) + "\n"
    s += t(1.55, 0.17, r"estimate of the energy of empty\\ space: $10^{58}$ to $10^{123}$ times larger", 0.9, ", align=center")
    return s


def qcosmo():
    """Psi(a) of the model with one variable: a barrier U(a) between 0 and a_0, an oscillating wave function beyond it."""
    X0, yz, sa, k = 0.2, 0.66, 0.62, 7.5          # sa: length of a_0 in cm
    amax, n = 2.36, 1180
    h = amax / n
    U = lambda a: a * a - a ** 4
    psi, dpsi, vals = 0.0, 1.0, []
    for i in range(n + 1):                       # psi'' = k^2 U psi, the solution that grows under the barrier
        a = i * h
        vals.append((a, psi))
        def acc(a_, p_): return k * k * U(a_) * p_
        k1p, k1v = dpsi, acc(a, psi)
        k2p, k2v = dpsi + h / 2 * k1v, acc(a + h / 2, psi + h / 2 * k1p)
        k3p, k3v = dpsi + h / 2 * k2v, acc(a + h / 2, psi + h / 2 * k2p)
        k4p, k4v = dpsi + h * k3v, acc(a + h, psi + h * k3p)
        psi += h / 6 * (k1p + 2 * k2p + 2 * k3p + k4p); dpsi += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
    m = max(abs(v) for a, v in vals)
    xe = X0 + sa * amax
    bar = [(X0 + sa * i / 40, yz + 1.25 * U(i / 40)) for i in range(41)]
    s = r"\fill[gray!22] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % p for p in bar) + path(bar, "gray, line width=0.4pt")
    s += r"\fill[mcol!7] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (X0 + sa, yz - 0.47, xe, yz + 0.47) + "\n"
    s += r"\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (X0, yz, xe + 0.12, yz, X0, yz - 0.47, X0, yz + 0.62) + "\n"
    s += r"\draw[gray, line width=0.3pt, densely dotted] (%.3f,%.3f) -- (%.3f,%.3f);" % (X0 + sa, yz - 0.47, X0 + sa, yz + 0.52) + "\n"
    s += path([(X0 + sa * a, yz + 0.42 * v / m) for a, v in vals[::4]], "mcol, line width=0.7pt")
    s += t(X0 + sa, yz - 0.58, "$a_0$", 0.85) + t(X0 + 0.3, yz + 0.47, "$U$", 0.85, ", gray!50!black")
    s += t(1.4, yz - 0.58, r"radius $a$", 0.9)
    s += t(2.45, 0.98, BIG % r"$\Psi(a)$", 1.0, ", mcol!80!black") + t(2.45, 0.45, r"wave function\\ of the universe", 0.9, ", align=center")
    return s


TILES = {0: expand, 1: bigbang, 2: inflation, 3: fluct, 4: cc, 5: qcosmo}
