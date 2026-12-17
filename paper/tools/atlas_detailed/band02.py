"""Detailed pictures for band 2 (Section 2, Spacetime and Einstein's equations)."""
import math
from common import t, pts, path, snake

BAND = 2
BIG = r"{\fontsize{9}{10}\selectfont %s}"
rad = math.radians


def metric():
    """A symmetric 4 x 4 matrix with the signs (-,+,+,+) on the diagonal, and worldlines with clock ticks and light cones."""
    x0, yt, c, gp = 0.16, 1.06, 0.185, 0.02
    s = ""
    for r in range(4):
        for k in range(4):
            fill = ("ecol!45" if r == 0 else "mcol!40") if r == k else ("gray!28" if k > r else "gray!12")
            xa, ya = x0 + (c + gp) * k, yt - (c + gp) * r
            s += r"\fill[%s] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (fill, xa, ya - c, xa + c, ya)
            if r == k:
                xm, ym, d = xa + c / 2, ya - c / 2, 0.05
                s += r"\draw[line width=0.45pt] (%.3f,%.3f) -- (%.3f,%.3f)%s;" % (xm - d, ym, xm + d, ym, "" if r == 0 else " (%.3f,%.3f) -- (%.3f,%.3f)" % (xm, ym - d, xm, ym + d))
        s += "\n"
    xb, yb = x0 + 4 * c + 3 * gp, yt - 4 * c - 3 * gp
    s += r"\draw[line width=0.5pt] (%.3f,%.3f) to[bend right=16] (%.3f,%.3f) (%.3f,%.3f) to[bend left=16] (%.3f,%.3f);" % (x0 - 0.04, yt + 0.03, x0 - 0.04, yb - 0.03, xb + 0.04, yt + 0.03, xb + 0.04, yb - 0.03) + "\n"
    # spacetime diagram: a body at rest and a body with v = 0.6 c, dots at equal intervals of proper time
    ox, oy, u = 1.2, 0.06, 0.135
    P = lambda x, ct: (ox + u * x, oy + u * ct)
    for (x, ct, col) in ((1.0, 3.0, "mcol"), (3.5, 2.5, "ecol")):
        a, b, d = P(x, ct), P(x - 1.3, ct + 1.3), P(x + 1.3, ct + 1.3)
        s += r"\fill[%s!22] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- cycle;\draw[%s!60, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % ((col,) + a + b + d + (col,) + b + a + d) + "\n"
    s += r"\draw[->, gray!50!black, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[->, gray!50!black, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (P(-0.3, 0) + P(5.6, 0) + P(0, -0.3) + P(0, 5.9)) + "\n"
    s += r"\draw[gray, dashed, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (P(0, 0) + P(5.3, 5.3)) + "\n"
    s += r"\draw[mcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (P(1, 0) + P(1, 5.3))
    s += r"\draw[ecol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (P(2, 0) + P(2 + 0.6 * 5.3, 5.3)) + "\n"
    for k in range(6):
        s += r"\fill[mcol] (%.3f,%.3f) circle (0.026);" % P(1, k)
    for k in range(5):
        s += r"\fill[ecol] (%.3f,%.3f) circle (0.026);" % P(2 + 0.75 * k, 1.25 * k)
    s += "\n"
    s += t(2.05, 1.2, r"$\dd s^2 = g_{\mu\nu}\, \dd x^\mu \dd x^\nu$", 0.82)
    s += t(2.52, 0.45, r"worldlines,\\ light cones", extra=", align=center")
    return s


def charts():
    """The same two points of the plane and the same distance, in Cartesian and in polar coordinates."""
    k, y0 = 0.32, 0.31
    w, h = 3.6 * k, 3.0 * k
    px, py, qx, qy = 1.8 * k, 1.2 * k, 2.4 * k, 2.4 * k
    rp, rq, thp = math.hypot(1.8, 1.2) * k, math.hypot(2.4, 2.4) * k, math.degrees(math.atan2(1.2, 1.8))
    s = ""
    for i, x0 in enumerate((0.2, 1.7)):
        s += r"\begin{scope}[shift={(%.2f,%.2f)}]\begin{scope}\clip (0,0) rectangle (%.3f,%.3f);" % (x0, y0, w, h) + "\n"
        s += r"\fill[gray!7] (0,0) rectangle (%.3f,%.3f);" % (w, h) + "\n"
        if i == 0:
            for j in range(1, 13):
                s += r"\draw[gray!65, line width=0.2pt] (%.3f,0) -- (%.3f,%.3f) (0,%.3f) -- (%.3f,%.3f);" % (0.3 * k * j, 0.3 * k * j, h, 0.3 * k * j, w, 0.3 * k * j) + "\n"
        else:
            for j in range(1, 17):
                s += r"\draw[gray!65, line width=0.2pt] (%.3f,0) arc (0:90:%.3f);" % (0.3 * k * j, 0.3 * k * j)
            for a in range(10, 90, 10):
                s += r"\draw[gray!65, line width=0.2pt] (%d:%.3f) -- (%d:2);" % (a, 0.3 * k, a)
            s += "\n"
        s += r"\end{scope}" + "\n"
        s += r"\draw[->, line width=0.35pt] (0,0) -- (%.3f,0);\draw[->, line width=0.35pt] (0,0) -- (0,%.3f);" % (w + 0.1, h + 0.08) + "\n"
        if i == 0:
            s += r"\draw[pcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % (px, py, qx, py, qx, qy) + "\n"
        else:
            s += r"\draw[pcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f:%.3f) arc (%.3f:45:%.3f);" % (px, py, thp, rq, thp, rq) + "\n"
        s += r"\draw[ecol, line width=0.9pt] (%.3f,%.3f) -- (%.3f,%.3f);\fill (%.3f,%.3f) circle (0.032) (%.3f,%.3f) circle (0.032);" % (px, py, qx, qy, px, py, qx, qy) + "\n"
        s += r"\end{scope}" + "\n"
    s += t(1.55, 0.1, r"same $\dd s$")
    return s


def sphere():
    """A sphere with its grid of meridians and parallels and the triangle with three right angles."""
    cx, cy, R, b = 0.72, 0.65, 0.6, rad(20)

    def P(lat, lon):
        la, lo = rad(lat), rad(lon)
        return (cx + R * math.cos(la) * math.sin(lo), cy + R * (math.sin(la) * math.cos(b) - math.cos(la) * math.cos(lo) * math.sin(b)))

    def vis(lat, lon):
        la, lo = rad(lat), rad(lon)
        return math.sin(la) * math.sin(b) + math.cos(la) * math.cos(lo) * math.cos(b) > 0.0

    def curve(ps, opts):
        """Draw the visible parts of a curve given as (lat, lon) points."""
        out, run = "", []
        for q in ps + [None]:
            if q is not None and vis(*q):
                run.append(P(*q))
            else:
                if len(run) > 1:
                    out += path(run, opts)
                run = []
        return out

    s = r"\shade[inner color=white, outer color=gray!22] (%.2f,%.2f) circle (%.2f);" % (cx, cy, R) + "\n"
    g = "gray!70, line width=0.2pt"
    for lon in range(-180, 180, 30):
        s += curve([(lat, lon) for lat in range(-90, 91, 3)], g)
    for lat in (-60, -30, 30, 60):
        s += curve([(lat, lon) for lon in range(-180, 181, 4)], g)
    s += curve([(0, lon) for lon in range(-180, 181, 4)], "gray!50!black, line width=0.3pt")
    tri = [(lat, -45) for lat in range(90, -1, -5)] + [(0, lon) for lon in range(-45, 46, 5)] + [(lat, 45) for lat in range(0, 91, 5)]
    s += r"\fill[pcol, opacity=0.3] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % P(*q) for q in tri) + "\n"
    d = 11
    for sq in ([(0, -45 + d), (d, -45 + d), (d, -45)], [(0, 45 - d), (d, 45 - d), (d, 45)], [(90 - d, -45), (90 - 1.35 * d, 0), (90 - d, 45)]):
        s += path([P(*q) for q in sq], "pcol!60!black, line width=0.3pt")
    s += path([P(*q) for q in tri], "pcol, line width=0.8pt, line join=round", closed=True)
    for q in ((90, 0), (0, -45), (0, 45)):
        s += r"\fill[pcol!50!black] (%.3f,%.3f) circle (0.025);" % P(*q)
    s += "\n" + r"\draw[gray!60!black, line width=0.3pt] (%.2f,%.2f) circle (%.2f);" % (cx, cy, R) + "\n"
    s += t(2.22, 0.9, r"angles $> 180^\circ$") + t(2.22, 0.42, r"geodesics,\\ Riemann tensor", extra=", align=center")
    return s


def einstein():
    """Top: a mass in a grid that it curves.  Bottom: histories between two fixed points, the one with stationary action thick."""
    # geometry and matter
    c = (0.56, 0.98)
    x0, x1, y0, y1 = 0.12, 1.0, 0.66, 1.3

    def warp(p, k=0.012, s2=0.012):
        dx, dy = c[0] - p[0], c[1] - p[1]
        f = min(k / (dx * dx + dy * dy + s2), 0.8)
        return (p[0] + dx * f, p[1] + dy * f)

    s = ""
    for j in range(9):
        xs = x0 + (x1 - x0) * j / 8
        s += r"\draw[mcol!70, line width=0.25pt] plot[smooth] coordinates {%s};" % pts([warp((xs, y0 + (y1 - y0) * i / 16)) for i in range(17)]) + "\n"
    for j in range(7):
        ys = y0 + (y1 - y0) * j / 6
        s += r"\draw[mcol!70, line width=0.25pt] plot[smooth] coordinates {%s};" % pts([warp((x0 + (x1 - x0) * i / 16, ys)) for i in range(17)]) + "\n"
    s += r"\shade[ball color=ecol!80] (%.2f,%.2f) circle (0.075);" % c + "\n"
    # the action: histories x(t) of the mass on a spring from t = 0 to t = 2 (the thick one is sin t)
    ax, ay, kx, ky = 0.14, 0.03, 0.40, 0.36
    s += r"\draw[->, gray!50!black, line width=0.3pt] (%.2f,%.2f) -- (%.2f,%.2f);\draw[->, gray!50!black, line width=0.3pt] (%.2f,%.2f) -- (%.2f,%.2f);" % (ax, ay, ax + 0.9, ay, ax, ay, ax, ay + 0.52) + "\n"
    hist = [("black!50", 0.4, lambda u: 0.4546 * u), ("scol", 0.4, lambda u: math.sin(u) + 0.25 * math.sin(math.pi * u)),
            ("pcol", 0.4, lambda u: math.sin(u) - 0.3 * math.sin(math.pi * u / 2)), ("mcol", 0.4, lambda u: math.sin(u) + 0.4 * math.sin(math.pi * u / 2)),
            ("ecol", 0.9, lambda u: math.sin(u))]
    for col, lw, f in hist:
        s += r"\draw[%s, line width=%.1fpt] plot[smooth] coordinates {%s};" % (col, lw, pts([(ax + kx * 2 * i / 24, ay + ky * f(2 * i / 24)) for i in range(25)])) + "\n"
    s += r"\fill (%.3f,%.3f) circle (0.028) (%.3f,%.3f) circle (0.028);" % (ax, ay, ax + 2 * kx, ay + ky * math.sin(2)) + "\n"
    s += t(2.05, 1.03, BIG % r"$G_{\mu\nu} = \dfrac{8\pi G}{c^4}\, T_{\mu\nu}$")
    s += t(2.05, 0.6, r"\textcolor{mcol}{geometry} $\leftrightarrow$ \textcolor{ecol}{matter}")
    s += t(2.05, 0.2, r"action $S \propto \int R\, \sqrt{-g}\; \dd^4 x$", 0.8)
    return s


def newtlimit():
    """The potential of a body of radius R and constant density along a line through its center."""
    cx, R, yz, d = 0.78, 0.2, 1.14, 0.56       # d: the depth GM/R in cm
    X = 3.3
    s = r"\fill[ecol!18] (%.3f,0.22) rectangle (%.3f,%.3f);" % (cx - R, cx + R, yz) + "\n"
    s += r"\draw[ecol!70, densely dashed, line width=0.3pt] (%.3f,0.22) -- (%.3f,%.3f) (%.3f,0.22) -- (%.3f,%.3f);" % (cx - R, cx - R, yz, cx + R, cx + R, yz) + "\n"
    s += r"\draw[->, gray!50!black, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx - X * R, yz, cx + X * R + 0.08, yz) + "\n"
    for j in (-3, -2, -1, 1, 2, 3):
        s += r"\draw[gray!50!black, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx + j * R, yz - 0.03, cx + j * R, yz + 0.03)
    s += "\n" + r"\draw[gray, densely dotted, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx - X * R, yz - d, cx + X * R, yz - d) + "\n"
    phi = lambda u: -0.5 * (3 - u * u) if abs(u) < 1 else -1 / abs(u)
    us = [-X + 2 * X * i / 120 for i in range(121)]
    s += r"\draw[mcol, line width=0.9pt] plot[smooth] coordinates {%s};" % pts([(cx + R * u, yz + d * phi(u)) for u in us]) + "\n"
    s += t(cx, 1.26, r"$\rho$", 0.85, ", ecol!80!black") + t(cx, 0.1, r"$\Phi(r)$")
    s += t(2.3, 0.88, r"$\nabla^2 \Phi = 4\pi G \rho$") + t(2.3, 0.42, r"weak field,\\ slow motion", extra=", align=center")
    return s


def gw():
    """A ring of freely falling particles under the two polarizations, at a quarter and at three quarters of a period."""
    s = ""
    r, e = 0.34, 0.26
    for cx, rot, col, lab in ((0.52, 0, "ecol", r"$h_+$"), (1.50, 45, "pcol", r"$h_\times$")):
        cy = 0.76
        s += r"\begin{scope}[shift={(%.2f,%.2f)}, rotate=%d]" % (cx, cy, rot) + "\n"
        s += r"\draw[gray!45, line width=0.2pt] (%.2f,0) -- (%.2f,0) (0,%.2f) -- (0,%.2f);" % (-r * (1 + e), r * (1 + e), -r * (1 + e), r * (1 + e)) + "\n"
        s += r"\draw[gray, dashed, line width=0.3pt] (0,0) circle (%.2f);" % r + "\n"
        s += r"\draw[%s!35, line width=0.3pt] (0,0) ellipse (%.3f and %.3f);" % (col, r * (1 - e), r * (1 + e))
        s += r"\draw[%s!75, line width=0.3pt] (0,0) ellipse (%.3f and %.3f);" % (col, r * (1 + e), r * (1 - e)) + "\n"
        for k in range(12):
            a = rad(30 * k)
            s += r"\fill[%s!35] (%.3f,%.3f) circle (0.026);" % (col, r * (1 - e) * math.cos(a), r * (1 + e) * math.sin(a))
        for k in range(12):
            a = rad(30 * k)
            s += r"\fill[%s] (%.3f,%.3f) circle (0.03);" % (col, r * (1 + e) * math.cos(a), r * (1 - e) * math.sin(a))
        s += "\n"
        for sg in (1, -1):
            s += r"\draw[->, line width=0.3pt, >={Stealth[length=1.8pt, width=1.6pt]}] (%.3f,0) -- (%.3f,0);\draw[->, line width=0.3pt, >={Stealth[length=1.8pt, width=1.6pt]}] (0,%.3f) -- (0,%.3f);" % (sg * (r - 0.14), sg * (r - 0.02), sg * (r - 0.02), sg * (r - 0.14)) + "\n"
        s += r"\end{scope}" + "\n"
        s += t(cx, 0.12, lab, 1.0, ", %s!85!black" % col)
    s += t(2.5, 0.88, BIG % r"$h_{\mu\nu}$") + t(2.5, 0.42, r"2 polar-\\ izations", extra=", align=center")
    return s


TILES = {0: metric, 1: charts, 2: sphere, 3: einstein, 4: newtlimit, 5: gw}
