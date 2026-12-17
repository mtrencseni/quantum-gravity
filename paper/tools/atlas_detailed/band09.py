"""Detailed pictures of band 9 of the Atlas: Checks and experiments."""
import math
from common import t, pts, path, snake

BAND = 9
ARR = "{Stealth[length=2.2pt, width=1.8pt]}"


def wave(a, b, amp, n, opts, tail=0.0):
    """A sine wave of n periods from a to b; the last 'tail' cm are straight (room for an arrowhead)."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy); ux, uy = dx / L, dy / L
    Lw = L - tail; ps = []
    for k in range(int(16 * n) + 1):
        s = Lw * k / (16 * n); w = amp * math.sin(2 * math.pi * n * s / Lw)
        ps.append((a[0] + ux * s - uy * w, a[1] + uy * s + ux * w))
    if tail: ps.append(b)
    return path(ps, opts)


def frame(x, y, w, h, col):
    return r"\draw[%s!70, fill=%s!7, rounded corners=1pt, line width=0.3pt] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (col, col, x, y - h / 2, x + w, y + h / 2) + "\n"


# ---------------------------------------------------------------- pictograms of the checks (center cx, cy)
def p_einstein(cx, cy):
    """C1: a grid that is curved by a mass (Einstein's equations)."""
    def warp(x, y):
        f = 1 - 0.42 * math.exp(-(x * x + y * y) / 0.014)
        return (cx + x * f, cy + y * f)
    s = ""
    for k in range(7):
        x = -0.27 + 0.09 * k
        s += path([warp(x, -0.15 + 0.3 * i / 20) for i in range(21)], "gray, line width=0.25pt")
    for k in range(5):
        y = -0.15 + 0.075 * k
        s += path([warp(-0.27 + 0.54 * i / 30, y) for i in range(31)], "gray, line width=0.25pt")
    return s + r"\fill[mcol] (%.3f,%.3f) circle (0.04);" % (cx, cy) + "\n"


def p_graviton(cx, cy):
    """C2: two masses that exchange a graviton (Newton's law at low energy)."""
    s = wave((cx - 0.17, cy), (cx + 0.17, cy), 0.035, 3.5, "ecol, line width=0.4pt")
    for sg, r in ((-1, 0.065), (1, 0.045)):
        s += r"\draw[line width=0.3pt, fill=gray!45] (%.3f,%.3f) circle (%.3f);" % (cx + sg * 0.225, cy, r) + "\n"
    return s


def p_horizon(cx, cy):
    """C3: a horizon divided into cells of area (count of the states of a black hole)."""
    R = 0.15
    s = r"\fill[black] (%.3f,%.3f) circle (%.3f);" % (cx, cy, R) + "\n"
    for la in (-50, -20, 10, 40):                     # circles of latitude, seen from 20 degrees above
        y0 = R * math.sin(math.radians(la)) * math.cos(math.radians(20)); rx = R * math.cos(math.radians(la))
        s += path([(cx + rx * math.cos(a), cy + y0 - rx * math.sin(math.radians(20)) * math.sin(a)) for a in [math.pi * i / 16 for i in range(17)]], "white, line width=0.25pt")
    for lo in (-60, -30, 0, 30, 60):                  # meridians
        ps = []
        for i in range(-7, 9):
            la = math.radians(10 * i)
            x, yy, z = math.cos(la) * math.sin(math.radians(lo)), math.sin(la), math.cos(la) * math.cos(math.radians(lo))
            if yy * math.sin(math.radians(20)) + z * math.cos(math.radians(20)) >= -0.02:
                ps.append((cx + R * x, cy + R * (yy * math.cos(math.radians(20)) - z * math.sin(math.radians(20)))))
        s += path(ps, "white, line width=0.25pt")
    return s + r"\draw[line width=0.3pt] (%.3f,%.3f) circle (%.3f);" % (cx, cy, R) + "\n"


def checks():
    s = ""
    rows = (("C1", "classical limit", p_einstein), ("C2", "low-energy limit", p_graviton), ("C3", "black hole entropy", p_horizon))
    for k, (c, txt, pic) in enumerate(rows):
        y = 1.09 - 0.44 * k
        s += frame(0.12, y, 0.68, 0.38, "pcol") + pic(0.46, y)
        s += t(0.92, y, r"\textbf{%s} %s" % (c, txt), extra=", anchor=west")
    return s


# ---------------------------------------------------------------- pictograms of the requirements
def p_questions(cx, cy):
    """R1: the four questions that the theory has to answer."""
    s = ""
    for i in range(2):
        for j in range(2):
            x, y = cx - 0.215 + 0.24 * i, cy + 0.065 - 0.13 * j
            s += r"\draw[mcol, line width=0.4pt] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (x, y - 0.035, x + 0.07, y + 0.035)
            s += r"\draw[gray, line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x + 0.1, y, x + 0.2, y) + "\n"
    return s


def p_scatter(cx, cy):
    """R2: two gravitons scatter at the Planck energy."""
    s = ""
    for sx in (-1, 1):
        for sy in (-1, 1):
            s += wave((cx + sx * 0.24, cy + sy * 0.105), (cx + sx * 0.05, cy + sy * 0.02), 0.022, 3, "ecol, line width=0.35pt")
    return s + r"\draw[line width=0.3pt, fill=gray!35] (%.3f,%.3f) circle (0.075);" % (cx, cy) + t(cx, cy, "?", 0.8)


def p_page(cx, cy):
    """R3: entropy of the radiation against time; Hawking (dashed) and Page."""
    x0, y0, w, h = cx - 0.22, cy - 0.105, 0.43, 0.2
    q = lambda u, v: (x0 + w * u / 3.5, y0 + h * v / 1.9)
    s = r"\draw[line width=0.3pt, -%s] (%.3f,%.3f) -- (%.3f,%.3f);\draw[line width=0.3pt, -%s] (%.3f,%.3f) -- (%.3f,%.3f);" % (ARR, x0, y0, x0 + w + 0.03, y0, ARR, x0, y0, x0, y0 + h + 0.03) + "\n"
    s += r"\draw[ecol, dash pattern=on 1.1pt off 0.7pt, line width=0.4pt] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f);" % (q(0, 0) + q(1.2, 0.55) + q(2.3, 1.2) + q(3.1, 1.75)) + "\n"
    s += r"\draw[pcol, line width=0.6pt] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f);" % (
        q(0, 0) + q(0.677, 0.310) + q(1.322, 0.653) + q(1.9, 0.991) + q(2.35, 0.95) + q(2.9, 0.4) + q(3.1, 0)) + "\n"
    return s


def p_bigbang(cx, cy):
    """R4: the scale factor a(t), which is zero at t = 0."""
    x0, y0, w, h = cx - 0.22, cy - 0.105, 0.43, 0.2
    q = lambda u, v: (x0 + w * u / 5.6, y0 + h * v / 2.75)
    s = r"\draw[line width=0.3pt, -%s] (%.3f,%.3f) -- (%.3f,%.3f);\draw[line width=0.3pt, -%s] (%.3f,%.3f) -- (%.3f,%.3f);" % (ARR, x0, y0, x0 + w + 0.03, y0, ARR, x0, y0, x0, y0 + h + 0.03) + "\n"
    rng = lambda a, b, m: [a + (b - a) * i / m for i in range(m + 1)]
    s += path([q(x, 0.85 * math.sqrt(x)) for x in rng(0, 2.2, 24)], "ecol, line width=0.6pt")
    s += path([q(x, 1.2607 * (x / 2.2) ** 0.6667) for x in rng(2.2, 4.0, 10)], "mcol, line width=0.6pt")
    s += path([q(x, 1.8781 * math.exp(0.32 * (x - 4.0))) for x in rng(4.0, 5.2, 8)], "pcol, line width=0.6pt")
    return s + r"\fill (%.3f,%.3f) circle (0.028);" % (x0, y0) + "\n"


def requirements():
    s = ""
    rows = (("R1", "conceptual structure", p_questions), ("R2", "high energies", p_scatter), ("R3", "unitary evaporation", p_page), ("R4", "the beginning", p_bigbang))
    for k, (c, txt, pic) in enumerate(rows):
        y = 1.15 - 0.335 * k
        s += frame(0.1, y, 0.56, 0.295, "mcol") + pic(0.38, y)
        s += t(0.74, y, r"\textbf{%s} %s" % (c, txt), extra=", anchor=west")
    return s


# ---------------------------------------------------------------- experiments
def cow():
    """The neutron interferometer of Colella, Overhauser and Werner: three slices of one crystal, two paths at different heights."""
    xs, ym, dy = (0.62, 1.2, 1.78), 0.66, 0.36
    s = r"\draw[line width=0.3pt, fill=gray!25] (0.5,0.06) rectangle (1.9,0.14);" + "\n"            # the base of the crystal
    s += r"\fill[ecol!10] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- cycle;" % (xs[0], ym, xs[1], ym + dy, xs[2], ym, xs[1], ym - dy) + "\n"
    s += r"\draw[gray, densely dashed, line width=0.25pt] (0.3,%.3f) -- (2.0,%.3f);" % (ym - dy, ym - dy) + "\n"
    s += r"\draw[gray, densely dashed, line width=0.25pt] (0.3,%.3f) -- (2.0,%.3f);" % (ym + dy, ym + dy) + "\n"
    s += r"\draw[ecol, line width=0.8pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % (xs[0], ym, xs[1], ym + dy, xs[2], ym) + "\n"
    s += r"\draw[mcol, line width=0.8pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % (xs[0], ym, xs[1], ym - dy, xs[2], ym) + "\n"
    for x in xs:
        s += r"\draw[line width=0.3pt, fill=gray!25, fill opacity=0.85] (%.3f,0.14) rectangle (%.3f,1.2);" % (x - 0.035, x + 0.035) + "\n"
    s += r"\draw[line width=0.6pt, -%s] (0.1,%.3f) -- (%.3f,%.3f);" % (ARR, ym, xs[0] - 0.04, ym) + "\n"
    for sg in (1, -1):
        s += r"\draw[line width=0.6pt, -%s] (%.3f,%.3f) -- (2.06,%.3f);" % (ARR, xs[2] + 0.04, ym, ym + sg * 0.17) + "\n"
        s += r"\draw[line width=0.3pt, fill=gray!25] (2.06,%.3f) rectangle (2.16,%.3f);" % (ym + sg * 0.17 - 0.055, ym + sg * 0.17 + 0.055) + "\n"
    s += r"\draw[line width=0.3pt, {Stealth[length=1.8pt, width=1.5pt]}-{Stealth[length=1.8pt, width=1.5pt]}] (0.36,%.3f) -- (0.36,%.3f);" % (ym - dy, ym + dy) + "\n"
    s += r"\draw[ecol, line width=0.6pt, -%s] (0.2,1.3) -- (0.2,0.9);" % ARR + t(0.3, 1.2, r"$g$")
    s += t(2.62, 0.66, "neutron\\\\ interfer-\\\\ ometry", extra=", align=center")
    return s


def proposed():
    """Left: two masses, each at two positions, coupled by gravity.  Right: a bar that takes up one quantum from a gravitational wave."""
    y = 0.98
    xa, xb = (0.2, 0.58), (0.98, 1.36)
    s = ""
    for (i, j, bend, w) in ((1, 0, 0, 0.7), (0, 0, 0.17, 0.3), (1, 1, -0.17, 0.3), (0, 1, 0.34, 0.3)):     # the four pairs of positions
        x1, x2 = xa[i], xb[j]
        if bend == 0:
            s += wave((x1 + 0.075, y), (x2 - 0.075, y), 0.03, 2.5, "ecol, line width=%.1fpt" % w)
        else:
            sg = 1 if bend > 0 else -1
            s += r"\draw[ecol!60, line width=%.1fpt] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f);" % (
                w, x1, y + sg * 0.075, x1 + 0.12, y + 1.33 * bend + sg * 0.05, x2 - 0.12, y + 1.33 * bend + sg * 0.05, x2, y + sg * 0.075) + "\n"
    for xs, col in ((xa, "mcol"), (xb, "pcol")):
        s += r"\draw[%s, fill=%s!65, line width=0.4pt] (%.3f,%.3f) circle (0.07);" % (col, col, xs[0], y)
        s += r"\draw[%s, fill=%s!15, densely dashed, line width=0.4pt] (%.3f,%.3f) circle (0.07);" % (col, col, xs[1], y) + "\n"
    # the bar, the wave and the levels of the vibration
    s += wave((1.72, y), (2.06, y), 0.04, 2, "ecol, line width=0.5pt, -%s" % ARR, tail=0.07)
    s += r"\draw[line width=0.3pt, fill=gray!30, rounded corners=0.6pt] (2.1,%.3f) rectangle (2.56,%.3f);" % (y - 0.11, y + 0.11) + "\n"
    s += r"\draw[gray, line width=0.25pt] (2.1,%.3f) -- (2.56,%.3f);" % (y + 0.05, y + 0.05) + "\n"
    for k in range(4):
        s += r"\draw[line width=%s] (2.7,%.3f) -- (2.96,%.3f);" % ("0.5pt" if k < 2 else "0.3pt, gray", 0.72 + 0.17 * k, 0.72 + 0.17 * k) + "\n"
    s += r"\draw[ecol, line width=0.5pt, -%s] (2.83,0.72) -- (2.83,0.885);" % ARR + "\n"
    s += t(0.78, 0.4, r"entanglement\\ through gravity", extra=", align=center")
    s += t(2.34, 0.4, r"detection of\\ one graviton", extra=", align=center")
    s += t(1.55, 0.06, "(proposed)")
    return s


def grb():
    """Photons of low and of high energy from a gamma-ray burst, a detector in orbit, and the arrival times."""
    sx, sy = 0.3, 1.02
    s = r"\fill[ecol!40] (%.3f,%.3f) circle (0.085);" % (sx, sy) + "\n"
    for k in range(12):
        a = math.radians(30 * k); r0, r1 = 0.115, (0.2 if k % 2 == 0 else 0.16)
        s += r"\draw[ecol, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (sx + r0 * math.cos(a), sy + r0 * math.sin(a), sx + r1 * math.cos(a), sy + r1 * math.sin(a)) + "\n"
    s += wave((0.62, 1.14), (2.6, 1.14), 0.045, 6, "mcol, line width=0.5pt, -%s" % ARR, tail=0.08)
    s += wave((0.62, 0.9), (2.3, 0.9), 0.045, 24, "ecol, line width=0.5pt, -%s" % ARR, tail=0.08)
    s += r"\draw[gray, densely dashed, line width=0.25pt] (2.6,0.8) -- (2.6,1.24);" + "\n"
    # the detector: a satellite with two panels
    s += r"\draw[line width=0.3pt, fill=mcol!25] (2.8,1.13) rectangle (2.92,1.32) (2.8,0.72) rectangle (2.92,0.91);\draw[line width=0.25pt] (2.8,1.225) -- (2.92,1.225) (2.8,0.815) -- (2.92,0.815);" + "\n"
    s += r"\draw[line width=0.5pt, fill=gray!30] (2.76,0.91) rectangle (2.96,1.13);" + "\n"
    # arrival times
    x1, x2, ya = 1.78, 2.66, 0.2
    s += r"\draw[line width=0.3pt, -%s] (1.58,%.3f) -- (3.0,%.3f);" % (ARR, ya, ya) + "\n"
    for dx in (0.0, 0.035, 0.08, 0.11, 0.17, 0.26):
        s += r"\fill[mcol] (%.3f,%.3f) circle (0.022);" % (x1 + dx, ya + 0.06)
    s += r"\fill[ecol] (%.3f,%.3f) circle (0.028);" % (x2, ya + 0.06) + "\n"
    s += r"\draw[mcol, line width=0.5pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[ecol, line width=0.5pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x1, ya - 0.05, x1, ya + 0.05, x2, ya - 0.05, x2, ya + 0.05) + "\n"
    s += r"\draw[line width=0.3pt, {Stealth[length=1.8pt, width=1.5pt]}-{Stealth[length=1.8pt, width=1.5pt]}] (%.3f,0.4) -- (%.3f,0.4);" % (x1, x2) + t((x1 + x2) / 2, 0.52, r"$\Delta t$", 0.9)
    s += t(0.78, 0.56, "GRB 090510") + t(0.78, 0.22, r"arrival times\\ of photons", extra=", align=center")
    return s


def hawkobs():
    """A black hole with its weak radiation, and the two temperatures on a logarithmic scale."""
    cx, cy, R = 0.55, 0.66, 0.2
    s = r"\fill[ecol!10] (%.3f,%.3f) circle (0.46);\fill[ecol!18] (%.3f,%.3f) circle (0.32);" % (cx, cy, cx, cy) + "\n"
    for k in range(8):
        a = math.radians(22.5 + 45 * k)
        s += wave((cx + 0.25 * math.cos(a), cy + 0.25 * math.sin(a)), (cx + 0.46 * math.cos(a), cy + 0.46 * math.sin(a)), 0.03, 1.5, "ecol!60, line width=0.4pt")
    s += r"\fill[black] (%.3f,%.3f) circle (%.3f);" % (cx, cy, R) + "\n"
    # the scale of temperature: one tick for each factor of 10
    xa, lg = 1.2, lambda T: 0.2 + 0.125 * (math.log10(T) - math.log10(6e-8))
    s += r"\draw[line width=0.3pt, -%s] (%.3f,0.08) -- (%.3f,1.32);" % (ARR, xa, xa) + "\n"
    for d in range(-8, 1):
        s += r"\draw[gray, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xa, lg(10.0 ** d), xa + 0.04, lg(10.0 ** d)) + "\n"
    s += r"\draw[ecol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[mcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xa - 0.05, lg(6e-8), xa + 0.07, lg(6e-8), xa - 0.05, lg(2.7), xa + 0.07, lg(2.7)) + "\n"
    s += t(xa + 0.12, lg(2.7), "2.7 K", 0.85, ", anchor=west, mcol")
    s += t(xa + 0.12, lg(6e-8), r"$6 \times 10^{-8}$ K for $M_\odot$", 0.85, ", anchor=west")
    s += t(2.2, 0.68, r"Hawking radiation\\ of real black holes", extra=", align=center")
    return s


TILES = {0: checks, 1: requirements, 2: cow, 3: proposed, 4: grb, 5: hawkobs}
