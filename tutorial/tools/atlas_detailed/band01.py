"""Detailed pictures for band 1 (Section 1, Theories of relativity)."""
import math
from common import t, pts, path, snake

BAND = 1
BIG = r"{\fontsize{9}{10}\selectfont %s}"


def newton():
    """Newton's check with the Moon: the stone falls with g, the Moon at 60 Earth radii with g/60^2."""
    ex, ey, r = 0.40, 0.45, 1.0
    s = r"\draw[gray, dashed, line width=0.3pt] (%.3f,%.3f) arc (-22:57:%.2f);" % (ex + r * math.cos(math.radians(-22)), ey + r * math.sin(math.radians(-22)), r) + "\n"
    s += r"\shade[ball color=mcol!45] (%.2f,%.2f) circle (0.19);\draw[mcol!70!black, line width=0.3pt] (%.2f,%.2f) circle (0.19);" % (ex, ey, ex, ey) + "\n"
    s += r"\draw[gray!70, line width=0.2pt] (%.2f,%.2f) -- (%.2f,%.2f);" % (ex + 0.19, ey, ex + r - 0.06, ey) + "\n"
    # stone
    s += r"\fill (%.2f,0.97) circle (0.03);\draw[->, line width=0.5pt] (%.2f,0.93) -- (%.2f,0.67);" % (ex, ex, ex) + "\n"
    s += t(ex + 0.13, 0.84, r"$g$", 0.85)
    # Moon: acceleration toward the Earth, velocity, path without gravity
    mx = ex + r
    s += r"\draw[densely dotted, line width=0.4pt] (%.2f,0.88) -- (%.2f,1.30);" % (mx, mx) + "\n"
    s += r"\draw[->, ecol, line width=0.6pt] (%.2f,%.2f) -- (%.2f,0.90);" % (mx, ey + 0.06, mx) + "\n"
    s += r"\draw[->, line width=0.5pt] (%.2f,%.2f) -- (%.2f,%.2f);" % (mx - 0.07, ey, mx - 0.36, ey) + "\n"
    s += r"\shade[ball color=gray!50] (%.2f,%.2f) circle (0.06);" % (mx, ey) + "\n"
    s += t(mx - 0.33, ey - 0.14, r"$g/60^2$", 0.85)
    # text and a clock
    s += t(2.33, 1.02, r"$F = G M m / r^2$") + t(2.33, 0.64, "absolute time")
    cx, cy, cr = 2.33, 0.25, 0.17
    s += r"\draw[line width=0.4pt, fill=gray!10] (%.2f,%.2f) circle (%.2f);" % (cx, cy, cr) + "\n"
    for k in range(12):
        a = math.radians(30 * k)
        r0 = cr - (0.045 if k % 3 == 0 else 0.025)
        s += r"\draw[line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx + r0 * math.cos(a), cy + r0 * math.sin(a), cx + cr * math.cos(a), cy + cr * math.sin(a))
    s += "\n" + r"\draw[line width=0.5pt, line cap=round] (%.3f,%.3f) -- (%.2f,%.2f) -- (%.3f,%.3f);\fill (%.2f,%.2f) circle (0.014);" % (cx, cy + 0.115, cx, cy, cx + 0.07, cy + 0.04, cx, cy) + "\n"
    return s


def flat():
    """Spacetime diagram of flat spacetime: grid, light cone of the origin at 45 degrees, two worldlines."""
    ox, oy, h = 0.75, 0.65, 0.6
    s = r"\fill[mcol!18] (%.2f,%.2f) -- (%.2f,%.2f) -- (%.2f,%.2f) -- cycle;" % (ox, oy, ox - h, oy + h, ox + h, oy + h)
    s += r"\fill[gray!22] (%.2f,%.2f) -- (%.2f,%.2f) -- (%.2f,%.2f) -- cycle;" % (ox, oy, ox - h, oy - h, ox + h, oy - h) + "\n"
    for k in range(-4, 5):
        d = 0.15 * k
        s += r"\draw[gray!55, line width=0.2pt] (%.3f,%.2f) -- (%.3f,%.2f) (%.2f,%.3f) -- (%.2f,%.3f);" % (ox + d, oy - h, ox + d, oy + h, ox - h, oy + d, ox + h, oy + d) + "\n"
    s += r"\draw[->, gray!50!black, line width=0.35pt] (%.2f,%.2f) -- (%.2f,%.2f);\draw[->, gray!50!black, line width=0.35pt] (%.2f,%.2f) -- (%.2f,%.2f);" % (ox - h, oy, ox + h + 0.1, oy, ox, oy - h, ox, oy + h + 0.07) + "\n"
    # worldlines: at rest (the ct axis) and with v = 0.4 c
    v = 0.4
    s += r"\draw[mcol, line width=0.6pt] (%.3f,%.2f) -- (%.3f,%.2f);" % (ox - v * h, oy - h, ox + v * h, oy + h) + "\n"
    g = 1 / math.sqrt(1 - v * v)
    for k in (-2, -1, 1, 2):
        s += r"\fill[mcol] (%.3f,%.3f) circle (0.022);" % (ox + 0.225 * g * v * k, oy + 0.225 * g * k)
    s += "\n" + r"\draw[ecol, line width=0.8pt] (%.2f,%.2f) -- (%.2f,%.2f) (%.2f,%.2f) -- (%.2f,%.2f);" % (ox - h, oy - h, ox + h, oy + h, ox + h, oy - h, ox - h, oy + h) + "\n"
    s += r"\fill (%.2f,%.2f) circle (0.032);" % (ox, oy) + "\n"
    s += t(ox + h + 0.07, oy - 0.1, r"$x$", 0.85) + t(ox - 0.13, oy + h + 0.02, r"$ct$", 0.85)
    s += t(2.3, 0.88, BIG % r"$\eta_{\mu\nu}$") + t(2.3, 0.42, r"flat spacetime,\\ light cones", extra=", align=center")
    return s


def muon():
    """Frisch and Smith: muons counted on the summit and at sea level."""
    g = 0.12
    s = r"\fill[mcol!18] (0.08,-0.03) rectangle (1.78,%.2f);" % g + "\n"
    ridge = [(0.10, g), (0.30, 0.42), (0.40, 0.38), (0.58, 0.78), (0.70, 1.02), (0.82, 0.84), (0.90, 0.88), (1.08, 0.50), (1.16, 0.46), (1.32, g)]
    s += r"\fill[gray!28] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % p for p in ridge) + "\n"
    s += r"\fill[gray!50] (0.70,1.02) -- (0.82,0.84) -- (0.90,0.88) -- (1.08,0.50) -- (1.16,0.46) -- (1.32,%.2f) -- (0.86,%.2f) -- (0.76,0.52) -- cycle;" % (g, g) + "\n"
    s += r"\fill[white] (0.70,1.02) -- (0.63,0.89) -- (0.69,0.92) -- (0.74,0.87) -- (0.79,0.90) -- cycle;" + "\n"
    s += path(ridge, "gray!55!black, line width=0.35pt, line join=round")
    s += r"\draw[line width=0.6pt] (0.08,%.2f) -- (1.78,%.2f);" % (g, g) + "\n"
    s += r"\draw[gray, dashed, line width=0.3pt] (0.70,1.02) -- (1.78,1.02);" + "\n"
    s += r"\draw[<->, line width=0.3pt, >={Stealth[length=2pt, width=1.8pt]}] (1.40,%.2f) -- (1.40,1.02);" % g + "\n"
    # the muon and its two counters
    mx = 1.60
    s += r"\draw[ecol!50, line width=0.4pt, densely dashed] (%.2f,1.33) -- (%.2f,1.06);" % (mx, mx) + "\n"
    s += r"\draw[->, ecol, line width=0.8pt] (%.2f,0.97) -- (%.2f,%.2f);" % (mx, mx, g + 0.07) + "\n"
    s += r"\fill[ecol] (%.2f,1.02) circle (0.045);" % mx + "\n"
    s += r"\draw[line width=0.3pt, fill=gray!30] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (mx - 0.1, g, mx + 0.1, g + 0.06) + "\n"
    s += t(mx + 0.12, 0.72, r"$\mu$")
    s += t(2.42, 0.88, "time dilation") + t(2.42, 0.42, r"muons reach\\ the ground", extra=", align=center")
    return s


def equiv():
    """A cabin accelerated by a rocket and a cabin at rest on the Earth: a ball falls, a light ray curves down."""
    s = r"\fill[mcol!22] (1.72,0.16) .. controls (2.1,0.42) and (2.6,0.42) .. (3.02,0.16) -- (3.02,-0.03) -- (1.72,-0.03) -- cycle;" + "\n"
    s += r"\draw[mcol!70!black, line width=0.3pt] (1.72,0.16) .. controls (2.1,0.42) and (2.6,0.42) .. (3.02,0.16);" + "\n"
    for (x, y) in ((0.12, 1.25), (0.32, 0.22), (1.28, 1.22), (1.36, 0.22), (1.25, 0.62), (0.1, 0.3)):
        s += r"\fill[gray!70] (%.2f,%.2f) circle (0.013);" % (x, y)
    s += "\n"
    for x0, rocket in ((0.45, True), (2.02, False)):
        x1, y0, y1 = x0 + 0.72, 0.36, 1.24
        if rocket:
            s += r"\fill[ecol!35] (%.2f,%.2f) -- (%.2f,%.2f) -- (%.2f,0.0) -- cycle;" % (x0 + 0.2, y0, x0 + 0.52, y0, x0 + 0.36)
            s += r"\fill[ecol] (%.2f,%.2f) -- (%.2f,%.2f) -- (%.2f,0.13) -- cycle;" % (x0 + 0.27, y0, x0 + 0.45, y0, x0 + 0.36) + "\n"
        s += r"\draw[line width=0.6pt, fill=white] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (x0, y0, x1, y1) + "\n"
        # light ray: straight outside, a parabola inside the cabin
        ya = 1.08
        s += r"\draw[gray, dashed, line width=0.25pt] (%.2f,%.2f) -- (%.2f,%.2f);" % (x0, ya, x1, ya) + "\n"
        par = [(x0 + 0.72 * u / 12, ya - 0.26 * (u / 12) ** 2) for u in range(13)]
        s += r"\draw[->, ecol, line width=0.6pt] (%.2f,%.2f) -- %s;" % (x0 - 0.2, ya, " -- ".join("(%.3f,%.3f)" % p for p in par)) + "\n"
        # ball
        s += r"\fill (%.2f,0.84) circle (0.04);\draw[->, line width=0.4pt] (%.2f,0.79) -- (%.2f,0.42);" % (x0 + 0.26, x0 + 0.26, x0 + 0.26) + "\n"
    s += r"\draw[->, line width=0.7pt] (0.22,0.45) -- (0.22,0.78);" + t(0.22, 0.91, r"$a$")
    s += r"\draw[->, line width=0.7pt] (2.92,0.80) -- (2.92,0.47);" + t(2.92, 0.92, r"$g$")
    s += t(1.6, 0.8, r"$=$")
    return s


def _warp(p, c, k=0.035, s2=0.03):
    dx, dy = c[0] - p[0], c[1] - p[1]
    f = min(k / (dx * dx + dy * dy + s2), 0.8)
    return (p[0] + dx * f, p[1] + dy * f)


def curved():
    """Coordinate grid drawn toward a mass, and the path of a body that passes the mass."""
    c = (0.77, 0.62)
    x0, x1, y0, y1 = 0.12, 1.42, 0.0, 1.28
    s = r"\begin{scope}\clip (%.2f,%.2f) rectangle (%.2f,%.2f);" % (x0, y0 - 0.03, x1, y1 + 0.03) + "\n"
    s += r"\shade[inner color=mcol!30, outer color=white] (%.2f,%.2f) circle (0.62);" % c + "\n"
    n = 11
    for k in range(n):
        xs = x0 + (x1 - x0) * k / (n - 1)
        ys = y0 + (y1 - y0) * k / (n - 1)
        s += r"\draw[gray!75, line width=0.25pt] plot[smooth] coordinates {%s};" % pts([_warp((xs, y0 + (y1 - y0) * j / 24), c) for j in range(25)]) + "\n"
        s += r"\draw[gray!75, line width=0.25pt] plot[smooth] coordinates {%s};" % pts([_warp((x0 + (x1 - x0) * j / 24, ys), c) for j in range(25)]) + "\n"
    # path of a body in the field of the mass (Newtonian orbit, integrated)
    x, y, vx, vy, gm, dt = x0, 0.30, 1.0, 0.0, 0.075, 0.004
    orbit = [(x, y)]
    while x0 - 0.01 <= x <= x1 and y0 <= y <= y1 and len(orbit) < 2000:
        r3 = ((x - c[0]) ** 2 + (y - c[1]) ** 2) ** 1.5
        vx += -gm * (x - c[0]) / r3 * dt; vy += -gm * (y - c[1]) / r3 * dt
        x += vx * dt; y += vy * dt
        orbit.append((x, y))
    orbit = orbit[:-8:6]
    s += r"\draw[gray!60!black, densely dashed, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x0, 0.30, x1, 0.30) + "\n"
    s += r"\draw[->, mcol, line width=0.7pt] plot[smooth] coordinates {%s};" % pts(orbit) + "\n"
    s += r"\shade[ball color=ecol!80] (%.2f,%.2f) circle (0.085);" % c + "\n"
    s += r"\end{scope}" + "\n"
    s += t(2.3, 0.88, BIG % r"$g_{\mu\nu}$") + t(2.3, 0.42, r"gravity = curved\\ spacetime", extra=", align=center")
    return s


def tests():
    """Deflection of starlight, the perihelion of Mercury, an interferometer and a gravitational wave."""
    # starlight: the ray turns toward the Sun, the star appears farther from the Sun
    sx, sy, yr = 0.55, 0.66, 0.97
    sl = math.tan(math.radians(13))
    s = r"\shade[ball color=ecol!55] (%.2f,%.2f) circle (0.18);" % (sx, sy) + "\n"
    s += r"\draw[gray!70!black, densely dashed, line width=0.3pt] (0.14,%.3f) -- (0.62,%.3f);" % (yr - 0.012 + 0.48 * sl, yr - 0.012) + "\n"
    s += r"\draw[->, mcol, line width=0.7pt] (0.14,%.2f) -- (0.44,%.2f) .. controls (0.55,%.2f) .. (0.62,%.3f) -- (0.98,%.3f);" % (yr, yr, yr, yr - 0.012, yr - 0.012 - 0.36 * sl) + "\n"
    s += r"\fill (0.14,%.2f) circle (0.032);\draw[line width=0.3pt, fill=white] (0.14,%.3f) circle (0.032);" % (yr, yr - 0.012 + 0.48 * sl) + "\n"
    s += r"\fill[mcol!70!black] (1.0,%.3f) circle (0.04);" % (yr - 0.02 - 0.38 * sl) + "\n"
    s += t(0.55, 0.1, "starlight")
    # Mercury: an ellipse with the Sun at a focus, turned by 28 degrees per orbit (exaggerated)
    a, e = 0.36, 0.66
    b, cf = a * math.sqrt(1 - e * e), a * e
    curves = []
    for w in (140, 170, 200):
        cw, sw = math.cos(math.radians(w)), math.sin(math.radians(w))
        el = [(-cf + a * math.cos(math.radians(u)), b * math.sin(math.radians(u))) for u in range(0, 361, 10)]
        curves.append(([(px * cw - py * sw, px * sw + py * cw) for px, py in el], ((a - cf) * cw, (a - cf) * sw)))
    allp = [p for cv, _ in curves for p in cv]
    fx = 1.55 - (min(p[0] for p in allp) + max(p[0] for p in allp)) / 2
    fy = 0.80 - (min(p[1] for p in allp) + max(p[1] for p in allp)) / 2
    for (cv, per), col in zip(curves, ("black", "black!55", "black!30")):
        s += r"\draw[%s, line width=0.4pt] plot[smooth cycle] coordinates {%s};" % (col, pts([(fx + px, fy + py) for px, py in cv[:-1]]))
        s += r"\draw[%s, densely dashed, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f);\fill[%s] (%.3f,%.3f) circle (0.028);" % (col, fx, fy, fx + per[0], fy + per[1], col, fx + per[0], fy + per[1]) + "\n"
    s += r"\shade[ball color=ecol!55] (%.3f,%.3f) circle (0.05);" % (fx, fy) + "\n"
    s += t(1.55, 0.1, "Mercury")
    # interferometer: laser, beam splitter, two arms with mirrors, detector; a wave arrives
    bx, by, L = 2.45, 0.62, 0.46
    s += r"\draw[ecol!45, line width=1.0pt] (%.2f,%.2f) -- (%.2f,%.2f) (%.2f,%.2f) -- (%.2f,%.2f);" % (bx - 0.2, by, bx + L, by, bx, by - 0.16, bx, by + L) + "\n"
    s += r"\draw[line width=0.9pt] (%.2f,%.2f) -- (%.2f,%.2f) (%.2f,%.2f) -- (%.2f,%.2f);" % (bx + L, by - 0.08, bx + L, by + 0.08, bx - 0.08, by + L, bx + 0.08, by + L) + "\n"
    s += r"\draw[line width=0.5pt] (%.2f,%.2f) -- (%.2f,%.2f);" % (bx - 0.07, by - 0.07, bx + 0.07, by + 0.07) + "\n"
    s += r"\draw[line width=0.3pt, fill=gray!35] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (bx - 0.34, by - 0.06, bx - 0.2, by + 0.06)
    s += r"\draw[line width=0.3pt, fill=mcol!35] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (bx - 0.07, by - 0.27, bx + 0.07, by - 0.16) + "\n"
    s += snake((2.98, 1.3), (2.66, 0.88), extra=", line width=0.5pt")
    s += r"\draw[->, ecol, line width=0.5pt] (2.66,0.88) -- (2.60,0.80);" + "\n"
    s += t(2.55, 0.1, "waves")
    return s


TILES = {0: newton, 1: flat, 2: muon, 3: equiv, 4: curved, 5: tests}
