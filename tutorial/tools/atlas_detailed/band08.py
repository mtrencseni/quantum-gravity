"""Detailed pictures of band 8 of the Atlas: Holography and counting arguments."""
import math
from common import t, pts, path, snake

BAND = 8


def gate(x, ya, yb, col):
    """A gate on two qubit lines, drawn as in fig:timesteps: a dot, a line and a square."""
    return r"\draw[%s, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);\fill[%s] (%.3f,%.3f) circle (0.032) (%.3f,%.3f) rectangle (%.3f,%.3f);" % (col, x, ya, x, yb, col, x, ya, x - 0.034, yb - 0.034, x + 0.034, yb + 0.034) + "\n"


def dof():
    """The two counts of fig:holo: cells in the volume and cells on the surface of the same region."""
    R, y, xa, xb = 0.46, 0.76, 0.58, 1.72
    s = r"\fill[mcol!7] (%.3f,%.3f) circle (%.3f);\begin{scope}\clip (%.3f,%.3f) circle (%.3f);" % (xa, y, R, xa, y, R)
    for k in range(-6, 7):
        s += r"\draw[mcol!75, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (xa + 0.077 * k, y - R, xa + 0.077 * k, y + R, xa - R, y + 0.077 * k, xa + R, y + 0.077 * k)
    s += r"\end{scope}\draw[line width=0.7pt] (%.3f,%.3f) circle (%.3f);" % (xa, y, R) + "\n"
    r1 = R - 0.085
    s += r"\fill[ecol!18, even odd rule] (%.3f,%.3f) circle (%.3f) (%.3f,%.3f) circle (%.3f);\fill[gray!6] (%.3f,%.3f) circle (%.3f);" % (xb, y, R, xb, y, r1, xb, y, r1)
    for k in range(36):
        c, sn = math.cos(math.radians(10 * k)), math.sin(math.radians(10 * k))
        s += r"\draw[ecol, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xb + r1 * c, y + r1 * sn, xb + R * c, y + R * sn)
    s += r"\draw[ecol, line width=0.3pt] (%.3f,%.3f) circle (%.3f);\draw[line width=0.7pt] (%.3f,%.3f) circle (%.3f);" % (xb, y, r1, xb, y, R) + "\n"
    s += t(xa, 0.12, "volume") + t(xb, 0.12, "area") + t(2.64, 0.76, r"$S_{\max}$\\ $\propto A$", 1.0, ", align=center")
    return s


def ads():
    """The solid cylinder of fig:adscft: the bulk with a black hole, and the boundary with the field theory."""
    xc, R, ry, y0, y1 = 0.95, 0.56, 0.13, 0.14, 1.12
    s = r"\draw[->, line width=0.35pt] (0.17,%.3f) -- (0.17,%.3f);" % (y0 - 0.05, y1 + 0.12) + "\n"
    s += r"\fill[mcol!9] (%.3f,%.3f) -- (%.3f,%.3f) arc (180:0:%.3f and %.3f) -- (%.3f,%.3f) arc (0:-180:%.3f and %.3f);" % (xc - R, y0, xc - R, y1, R, ry, xc + R, y0, R, ry) + "\n"
    s += r"\draw[ecol, line width=0.3pt, densely dashed] (%.3f,%.3f) arc (0:180:%.3f and %.3f);" % (xc + R, y0, R, ry) + "\n"
    # slices of constant time inside, and the lines of the boundary on its front half
    for k in (1, 2, 3):
        yy = y0 + (y1 - y0) * k / 4
        s += r"\draw[mcol!45, line width=0.25pt] (%.3f,%.3f) arc (180:360:%.3f and %.3f);" % (xc - R, yy, R, ry)
    for k in range(1, 8):
        a = math.radians(180 + 22.5 * k)
        s += r"\draw[ecol!55, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xc + R * math.cos(a), y0 + ry * math.sin(a), xc + R * math.cos(a), y1 + ry * math.sin(a))
    s += "\n" + r"\fill[mcol!18] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (xc, y1, R, ry)
    s += r"\draw[ecol, line width=0.8pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) ellipse (%.3f and %.3f) (%.3f,%.3f) arc (180:360:%.3f and %.3f);" % (xc - R, y0, xc - R, y1, xc + R, y0, xc + R, y1, xc, y1, R, ry, xc - R, y0, R, ry) + "\n"
    s += r"\fill[mcol!9] (%.3f,0.50) rectangle (%.3f,0.74);" % (xc - 0.22, xc + 0.22) + t(xc, 0.62, "bulk", 0.95, ", mcol!70!black")
    s += r"\fill (%.3f,%.3f) circle (0.06);" % (xc + 0.24, 0.36) + "\n"
    s += t(2.33, 0.65, r"gravity inside\\ = QFT on the\\ boundary", 1.0, ", align=center")
    return s


def complexity():
    """The two curves of the random evolution of K qubits (schematic, as in the last figure of 8.2), and the circuit of fig:timesteps."""
    X0, Y0, x1 = 0.2, 0.12, 1.72
    xa, xb, ye, yc = 0.36, 1.42, 0.42, 1.1
    s = r"\fill[gray!13] (%.3f,%.3f) rectangle (%.3f,1.24);\draw[gray, line width=0.3pt, densely dotted] (%.3f,%.3f) -- (%.3f,1.24) (%.3f,%.3f) -- (%.3f,1.24);" % (xa, Y0, xb, xa, Y0, xa, xb, Y0, xb) + "\n"
    s += r"\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,%.3f);\draw[->, line width=0.35pt] (%.3f,%.3f) -- (%.3f,1.3);" % (X0, Y0, x1 + 0.1, Y0, X0, Y0, X0) + "\n"
    s += r"\draw[mcol, line width=0.9pt] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f) -- (%.3f,%.3f);" % (X0, Y0, X0 + 0.06, ye - 0.02, X0 + 0.09, ye, xa, ye, x1, ye) + "\n"
    s += r"\draw[ecol, line width=0.9pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f);" % (X0, Y0, xb, yc, x1, yc) + "\n"
    s += t(1.0, ye - 0.13, "entropy", 0.9, ", mcol!80!black") + t(0.69, 1.04, "complexity", 0.9, ", ecol!80!black")
    # the circuit: four qubit lines, three steps, each a pairing of the qubits
    cx, ys = 2.0, [1.12, 0.94, 0.76, 0.58]
    for k, col in enumerate(("mcol", "ecol", "pcol")):
        s += r"\fill[%s!10] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (col, cx + 0.3 * k, ys[3] - 0.09, cx + 0.3 * (k + 1), ys[0] + 0.09)
    for y in ys:
        s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (cx - 0.06, y, cx + 0.96, y)
    s += "\n" + gate(cx + 0.1, ys[0], ys[1], "mcol") + gate(cx + 0.2, ys[2], ys[3], "mcol")
    s += gate(cx + 0.4, ys[0], ys[2], "ecol") + gate(cx + 0.5, ys[3], ys[1], "ecol")
    s += gate(cx + 0.7, ys[3], ys[0], "pcol") + gate(cx + 0.8, ys[1], ys[2], "pcol")
    s += t(cx + 0.45, 0.27, r"$K$ qubits")
    return s


def interior():
    """The tube of fig:cv, whose length grows with time, above a circuit whose number of gates grows in the same way."""
    xa, yt, hh, rx = 0.18, 1.04, 0.24, 0.06
    xs = [0.50, 0.94, 1.56]                     # the end of the tube at three times
    xe = xs[-1]
    s = r"\fill[ecol!13] (%.3f,%.3f) -- (%.3f,%.3f) arc (90:-90:%.3f and %.3f) -- (%.3f,%.3f) arc (-90:-270:%.3f and %.3f);" % (xa, yt + hh, xe, yt + hh, rx, hh, xa, yt - hh, rx, hh) + "\n"
    for k in range(1, 4):                       # lines along the tube
        yy = yt + hh * math.sin(math.radians(-90 + 45 * k)); dx = rx * math.cos(math.radians(-90 + 45 * k))
        s += r"\draw[ecol!45, line width=0.25pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xa + dx, yy, xe + dx, yy)
    for x in xs[:2]:
        s += r"\draw[ecol, line width=0.35pt] (%.3f,%.3f) arc (90:-90:%.3f and %.3f);\draw[ecol, line width=0.3pt, densely dashed] (%.3f,%.3f) arc (90:270:%.3f and %.3f);" % (x, yt + hh, rx, hh, x, yt + hh, rx, hh)
    s += "\n" + r"\fill[ecol!24] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (xa, yt, rx, hh)
    s += r"\draw[ecol, line width=0.8pt] (%.3f,%.3f) ellipse (%.3f and %.3f) (%.3f,%.3f) -- (%.3f,%.3f) arc (90:-90:%.3f and %.3f) -- (%.3f,%.3f);" % (xa, yt, rx, hh, xa, yt + hh, xe, yt + hh, rx, hh, xa, yt - hh) + "\n"
    s += r"\draw[->, ecol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xe + rx + 0.03, yt, xe + rx + 0.2, yt) + "\n"
    # the circuit below, with layers up to the same three times
    ys = [0.41, 0.28, 0.15, 0.02]
    for y in ys:
        s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xa - 0.06, y, xe + 0.06, y)
    s += "\n"
    n = 10
    for k in range(n):
        x = xa + 0.07 + (xe - xa - 0.1) * k / (n - 1)
        if k % 2 == 0: s += r"\draw[mcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (x, ys[0], x, ys[1], x, ys[2], x, ys[3])
        else: s += r"\draw[mcol, line width=0.6pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (x - 0.025, ys[0], x - 0.025, ys[2], x + 0.025, ys[1], x + 0.025, ys[3])
    s += "\n"
    for x in xs:
        s += r"\draw[gray, line width=0.3pt, densely dotted] (%.3f,%.3f) -- (%.3f,%.3f);" % (x + 0.03, yt - hh - 0.02, x + 0.03, ys[3] - 0.04)
    s += r"\draw[<->, line width=0.4pt, >={Stealth[length=2.2pt, width=1.9pt]}] (0.74,%.3f) -- (0.74,%.3f);" % (ys[0] + 0.05, yt - hh - 0.04) + "\n"
    s += t(2.47, 0.65, r"growth of the\\ interior $\leftrightarrow$\\ complexity", 0.95, ", align=center")
    return s


def erepr():
    """The Einstein-Rosen bridge of fig:erbridge a (two sheets and a tube), and the two entangled black holes of fig:erepr."""
    def sheet(y, op=""):
        p = "(0.10,%.3f) -- (1.22,%.3f) -- (1.52,%.3f) -- (0.40,%.3f) -- cycle" % (y, y, y + 0.3, y + 0.3)
        return r"\fill[mcol!9%s] %s;\draw[mcol, line width=0.4pt] %s;" % (op, p, p) + "\n"
    xc, yb, yt, rx, ry, w = 0.81, 0.17, 1.07, 0.25, 0.075, 0.13
    ym = (yb + yt) / 2
    s = sheet(yb - 0.15)
    left = "(%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f)" % (xc - rx, yt, xc - w, ym + 0.25, xc - w, ym - 0.25, xc - rx, yb)
    right = "(%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f)" % (xc + rx, yb, xc + w, ym - 0.25, xc + w, ym + 0.25, xc + rx, yt)
    s += r"\fill[ecol!14] %s arc (180:360:%.3f and %.3f) -- %s -- cycle;" % (left, rx, ry, right) + "\n"
    for f in (-0.5, 0.0, 0.5):                  # lines along the tube
        s += r"\draw[ecol!50, line width=0.25pt] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f);" % (xc + f * rx, yt - ry * math.sqrt(1 - f * f), xc + f * w, ym + 0.25, xc + f * w, ym - 0.25, xc + f * rx, yb - ry * math.sqrt(1 - f * f))
    s += r"\draw[ecol, line width=0.8pt] %s arc (180:360:%.3f and %.3f) %s;" % (left, rx, ry, right) + "\n"
    s += r"\draw[pcol, line width=0.9pt] (%.3f,%.3f) arc (180:360:%.3f and %.3f);" % (xc - 0.142, ym, 0.142, 0.04) + "\n"
    s += sheet(yt - 0.15, ", fill opacity=0.85")
    s += r"\fill[ecol!28] (%.3f,%.3f) ellipse (%.3f and %.3f);\draw[ecol, line width=0.8pt] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (xc, yt, rx, ry, xc, yt, rx, ry) + "\n"
    # the same state as two black holes far apart
    xl, xr, yh = 1.95, 2.75, 0.80
    s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);\fill (%.3f,%.3f) circle (0.085) (%.3f,%.3f) circle (0.085);" % (xl - 0.2, yh, xr + 0.2, yh, xl, yh, xr, yh)
    s += r"\draw[mcol, line width=0.7pt, densely dashed] (%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f);" % (xl, yh - 0.11, xl + 0.15, yh - 0.36, xr - 0.15, yh - 0.36, xr, yh - 0.11) + "\n"
    s += t(2.35, 1.14, "ER = EPR") + t(2.35, 0.2, r"entanglement $\leftrightarrow$\\ connection", 0.9, ", align=center")
    return s


def desitter():
    """The horizon of fig:desitter a: light from inside reaches the observer, light from beyond does not; the distances grow in proportion to the distance."""
    xc, yc, R = 0.90, 0.65, 0.47
    s = r"\fill[mcol!9] (%.3f,%.3f) circle (%.3f);" % (xc, yc, R)
    for r in (0.157, 0.313):
        s += r"\draw[mcol!30, line width=0.25pt] (%.3f,%.3f) circle (%.3f);" % (xc, yc, r)
    s += r"\draw[ecol, line width=0.8pt, densely dashed] (%.3f,%.3f) circle (%.3f);" % (xc, yc, R) + "\n"
    gal = [(35, 0.24), (100, 0.36), (165, 0.20), (215, 0.38), (285, 0.27), (335, 0.37), (50, 0.58), (130, 0.58), (180, 0.58), (232, 0.58), (308, 0.58), (0, 0.58)]
    for a, r in gal:                            # the speed away from the observer is proportional to the distance
        c, sn = math.cos(math.radians(a)), math.sin(math.radians(a))
        col = "mcol" if r < R else "gray"
        s += r"\draw[->, %s, line width=0.45pt, >={Stealth[length=2.2pt, width=1.9pt]}] (%.3f,%.3f) -- (%.3f,%.3f);\fill[%s] (%.3f,%.3f) circle (0.032);" % (col, xc + r * c, yc + r * sn, xc + 1.3 * r * c + 0.04 * c, yc + 1.3 * r * sn + 0.04 * sn, col, xc + r * c, yc + r * sn) + "\n"
    a, r = math.radians(100), 0.36
    s += r"\draw[->, mcol, line width=0.4pt, decorate, decoration={snake, amplitude=0.5pt, segment length=3pt, post length=2pt}, >={Stealth[length=2.2pt, width=1.9pt]}] (%.3f,%.3f) -- (%.3f,%.3f);" % (xc + 0.86 * r * math.cos(a), yc + 0.86 * r * math.sin(a), xc + 0.07 * math.cos(a), yc + 0.07 * math.sin(a)) + "\n"
    s += r"\fill (%.3f,%.3f) circle (0.045);" % (xc, yc) + "\n"
    s += t(2.39, 0.65, r"a horizon around\\ every observer", 0.9, ", align=center")
    return s


TILES = {0: dof, 1: ads, 2: complexity, 3: interior, 4: erepr, 5: desitter}
