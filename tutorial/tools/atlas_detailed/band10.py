"""Detailed pictures of band 10 of the Atlas: Approaches to quantum gravity."""
import math, random
from common import t, pts, path, snake

BAND = 10
ARR = "{Stealth[length=2.2pt, width=1.8pt]}"


def spinnet():
    """The spin network of the tutorial (five vertices, six edges), with the surface that three of its edges cross."""
    q = lambda x, y: (0.95 + 0.28 * x, 0.66 + 0.28 * y)
    v = {"a": q(-0.2, -1.5), "b": q(0.4, 1.7), "c": q(-1.5, 1.4), "d": q(1.9, 1.5), "e": q(1.6, -1.4)}
    surf = [q(-2.6, -0.35), q(2.2, -0.35), q(3.2, 0.55), q(-1.6, 0.55)]
    ysurf = q(0, 0.1)[1]
    edges = (("a", "c", r"$\tfrac12$", 0.26, (-0.1, 0.0)), ("a", "b", r"$\tfrac12$", 0.26, (0.1, 0.0)), ("e", "d", r"$1$", 0.24, (0.08, 0.0)),
             ("a", "e", r"$1$", 0.5, (0.0, -0.1)), ("c", "b", r"$\tfrac12$", 0.5, (0.0, -0.14)), ("b", "d", r"$1$", 0.5, (0.0, 0.09)))
    cut = lambda p, r, f: (p[0] + (r[0] - p[0]) * f, p[1] + (r[1] - p[1]) * f)
    s, top, dots = "", "", ""
    for a, b, lab, pos, off in edges:
        p, r = v[a], v[b]
        if p[1] < ysurf < r[1]:                                   # the edge crosses the surface: the lower part is behind it
            f = (ysurf - p[1]) / (r[1] - p[1])
            s += path([p, cut(p, r, f)], "line width=0.8pt")
            top += path([cut(p, r, f), r], "line width=0.8pt")
            dots += r"\fill[ecol] (%.3f,%.3f) circle (0.04);" % cut(p, r, f) + "\n"
        else:
            if max(p[1], r[1]) < ysurf: s += path([p, r], "line width=0.8pt")
            else: top += path([p, r], "line width=0.8pt")
        m = cut(p, r, pos)
        top += t(m[0] + off[0], m[1] + off[1], lab, 0.9)
    s += r"\fill[ccol, opacity=0.5] %s -- cycle;\draw[ccol!60!black, line width=0.3pt] %s -- cycle;" % (" -- ".join("(%.3f,%.3f)" % p for p in surf), " -- ".join("(%.3f,%.3f)" % p for p in surf)) + "\n"
    s += top + dots
    for p in v.values():
        s += r"\fill (%.3f,%.3f) circle (0.045);" % p
    s += "\n" + t(2.5, 0.66, r"edges with\\ spins $j$", extra=", align=center")
    return s


def string():
    """A point particle traces a line and a closed string traces a tube; one string becomes two on a smooth surface."""
    y0, y1 = 0.16, 1.2
    s = r"\draw[line width=0.3pt, -%s] (0.13,%.3f) -- (0.13,%.3f);" % (ARR, y0 - 0.06, y1 + 0.1) + "\n"
    s += r"\draw[mcol, line width=0.8pt] (0.28,%.3f) -- (0.28,%.3f);\fill[mcol] (0.28,%.3f) circle (0.035) (0.28,%.3f) circle (0.035);" % (y0, y1, y0, y1) + "\n"
    # the tube
    xl, xr, rx, ry = 0.43, 0.75, 0.16, 0.05
    s += r"\fill[ecol!12] (%.3f,%.3f) -- (%.3f,%.3f) arc (180:0:%.3f and %.3f) -- (%.3f,%.3f) arc (0:-180:%.3f and %.3f);" % (xl, y0, xl, y1, rx, ry, xr, y0, rx, ry) + "\n"
    for k in range(1, 6):
        y = y0 + (y1 - y0) * k / 6
        s += r"\draw[ecol!55, line width=0.25pt] (%.3f,%.3f) arc (180:360:%.3f and %.3f);" % (xl, y, rx, ry) + "\n"
    s += r"\draw[ecol, densely dashed, line width=0.3pt] (%.3f,%.3f) arc (0:180:%.3f and %.3f);" % (xr, y0, rx, ry) + "\n"
    s += r"\draw[ecol, line width=0.8pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) arc (180:360:%.3f and %.3f);" % (xl, y0, xl, y1, xr, y0, xr, y1, xl, y0, rx, ry) + "\n"
    s += r"\draw[ecol, line width=0.8pt, fill=ecol!25] (%.3f,%.3f) ellipse (%.3f and %.3f);" % ((xl + xr) / 2, y1, rx, ry) + "\n"
    # one string becomes two (the tutorial's figure, reduced)
    cx, ax, ay = 1.09, 0.19, (y1 - y0) / 2.7
    q = lambda x, y: (cx + ax * x, y0 + ay * y)
    rxa, rya, rxb, ryb = 0.38 * ax, 0.045, 0.5 * ax, 0.05
    c1 = q(-0.5, 0) + q(-0.5, 1.2) + q(-1.2, 1.6) + q(-1.2, 2.7)
    c2 = q(-0.44, 2.7) + q(-0.44, 2.0) + q(-0.2, 1.55) + q(0, 1.55) + q(0.2, 1.55) + q(0.44, 2.0) + q(0.44, 2.7)
    c3 = q(1.2, 2.7) + q(1.2, 1.6) + q(0.5, 1.2) + q(0.5, 0)
    B = "(%.3f,%.3f) .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f)"
    B2 = B + " .. controls (%.3f,%.3f) and (%.3f,%.3f) .. (%.3f,%.3f)"
    s += r"\fill[ecol!12] " + B % c1 + " arc (180:0:%.3f and %.3f) -- " % (rxa, rya) + B2 % c2 + " arc (180:0:%.3f and %.3f) -- " % (rxa, rya) + B % c3 + " arc (0:-180:%.3f and %.3f);" % (rxb, ryb) + "\n"
    for f in (0.3, 0.6):                                                  # the string at two earlier times
        yy = ay * 2.7 * f * 0.55
        s += r"\draw[ecol!55, line width=0.25pt] (%.3f,%.3f) arc (180:360:%.3f and %.3f);" % (cx - rxb - 0.012 * f, y0 + yy, rxb + 0.012 * f, ryb) + "\n"
    s += r"\draw[ecol, densely dashed, line width=0.3pt] (%.3f,%.3f) arc (0:180:%.3f and %.3f);" % (cx + rxb, y0, rxb, ryb) + "\n"
    s += r"\draw[ecol, line width=0.8pt] " + B % c1 + " " + B2 % c2 + " " + B % c3 + " arc (0:-180:%.3f and %.3f);" % (rxb, ryb) + "\n"
    for sg in (-1, 1):
        s += r"\draw[ecol, line width=0.8pt, fill=ecol!25] (%.3f,%.3f) ellipse (%.3f and %.3f);" % (cx + sg * 0.82 * ax, y1, rxa, rya) + "\n"
    s += t(2.2, 0.9, "closed strings") + t(2.2, 0.44, r"the graviton is\\ one of the states", extra=", align=center")
    return s


def cdt():
    """A causal triangulation: five slices, and triangles between neighboring slices."""
    rnd = random.Random(7)
    x0, x1, ys = 0.36, 1.84, [0.1 + 0.29 * k for k in range(5)]
    rows = []
    for nv in (6, 5, 7, 5, 6):
        g = (x1 - x0) / (nv - 1)
        rows.append([x0] + [x0 + g * (i + rnd.uniform(-0.3, 0.3)) for i in range(1, nv - 1)] + [x1])
    fills, tl = "", ""
    for k in range(4):
        b, tp, i, j = rows[k], rows[k + 1], 0, 0
        ya, yb = ys[k], ys[k + 1]
        tl += path([(b[0], ya), (tp[0], yb)], "ecol, line width=0.4pt")
        while i < len(b) - 1 or j < len(tp) - 1:
            if j == len(tp) - 1 or (i < len(b) - 1 and b[i + 1] <= tp[j + 1]):
                fills += r"\fill[mcol!13] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- cycle;" % (b[i], ya, b[i + 1], ya, tp[j], yb) + "\n"   # base in the lower slice
                i += 1
            else:
                fills += r"\fill[ecol!9] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- cycle;" % (tp[j], yb, tp[j + 1], yb, b[i], ya) + "\n"   # base in the upper slice
                j += 1
            tl += path([(b[i], ya), (tp[j], yb)], "ecol, line width=0.4pt")
    s = fills + tl
    for k, row in enumerate(rows):
        s += path([(row[0], ys[k]), (row[-1], ys[k])], "mcol, line width=0.9pt")
        s += r"\fill " + " ".join("(%.3f,%.3f) circle (0.03)" % (x, ys[k]) for x in row) + ";\n"
        s += r"\draw[gray, line width=0.3pt] (0.2,%.3f) -- (0.26,%.3f);" % (ys[k], ys[k]) + "\n"
    s += r"\draw[line width=0.3pt, -%s] (0.2,0.02) -- (0.2,1.33);" % ARR + t(0.11, 1.22, r"$t$", 0.9)
    s += t(2.48, 0.68, r"sum over\\ triangulated\\ geometries", extra=", align=center")
    return s


def causet():
    """Points placed at random in a causal diamond; the lines are the links of the causal order."""
    rnd = random.Random(11)
    cx, cy, h = 0.76, 0.65, 0.62
    q = lambda u, v: (cx + (u - v) * h, cy - h + (u + v) * h)
    uv = [(0.035, 0.035), (0.965, 0.965)]
    while len(uv) < 26:
        c = (rnd.uniform(0.04, 0.96), rnd.uniform(0.04, 0.96))
        if all(math.hypot(q(*c)[0] - q(*o)[0], q(*c)[1] - q(*o)[1]) > 0.105 for o in uv): uv.append(c)
    n = len(uv)
    before = lambda a, b: uv[a][0] < uv[b][0] and uv[a][1] < uv[b][1]
    s = r"\draw[gray!70, fill=gray!8, line width=0.3pt] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % q(*c) for c in ((0, 0), (1, 0), (1, 1), (0, 1))) + "\n"
    for a in range(n):
        for b in range(n):
            if before(a, b) and not any(before(a, c) and before(c, b) for c in range(n)):      # a link: no element between a and b
                s += path([q(*uv[a]), q(*uv[b])], "mcol, line width=0.3pt")
    s += r"\fill " + " ".join("(%.3f,%.3f) circle (0.032)" % q(*c) for c in uv) + ";\n"
    s += t(2.26, 0.9, "order + number") + t(2.26, 0.44, r"elements with a\\ causal order", extra=", align=center")
    return s


def others():
    """Top: a coupling that approaches a constant at high energy.  Bottom: a classical metric that fluctuates, and a mass at two positions."""
    # asymptotic safety: the dimensionless coupling against the energy
    x0, y0, w, h = 0.2, 0.84, 1.02, 0.4
    s = r"\draw[line width=0.3pt, -%s] (%.3f,%.3f) -- (%.3f,%.3f);\draw[line width=0.3pt, -%s] (%.3f,%.3f) -- (%.3f,%.3f);" % (ARR, x0, y0, x0 + w + 0.06, y0, ARR, x0, y0, x0, y0 + h + 0.08) + "\n"
    s += r"\draw[gray, densely dashed, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (x0, y0 + 0.82 * h, x0 + w, y0 + 0.82 * h) + "\n"
    us = [i / 40 for i in range(41)]
    s += path([(x0 + w * u, y0 + h * 9 * u * u) for u in us if 9 * u * u <= 1.1], "gray, line width=0.4pt")                   # constant G: grows as E^2
    s += path([(x0 + w * u, y0 + 0.82 * h * (16 * u * u) / (1 + 16 * u * u)) for u in us], "mcol, line width=0.8pt")       # approaches the fixed point
    s += t(x0 + w + 0.14, y0, r"$E$", 0.85)
    # classical gravity with quantum matter
    rnd = random.Random(5)
    gx0, gy0, gw, gh, nx, ny = 0.14, 0.04, 1.14, 0.5, 8, 4
    P = [[(gx0 + gw * i / nx + rnd.uniform(-0.022, 0.022), gy0 + gh * j / ny + rnd.uniform(-0.022, 0.022)) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx + 1): s += path(P[i], "mcol!60, line width=0.3pt")
    for j in range(ny + 1): s += path([P[i][j] for i in range(nx + 1)], "mcol!60, line width=0.3pt")
    ym = gy0 + gh / 2
    s += r"\draw[pcol, densely dashed, line width=0.4pt, fill=pcol!15] (0.92,%.3f) circle (0.085);" % ym
    s += r"\draw[pcol, line width=0.4pt, fill=pcol!65] (0.5,%.3f) circle (0.085);" % ym + "\n"
    s += t(1.44, 1.06, "asymptotic safety", extra=", anchor=west")
    s += t(1.44, ym, r"classical gravity,\\ quantum matter", extra=", anchor=west, align=left")
    return s


def summary():
    """A table: the four approaches against C1 to C3 and R1 to R4, with empty cells."""
    xl, xc, cw, yt, rh = 0.1, 1.05, 0.277, 1.14, 0.205
    cols = ("C1", "C2", "C3", "R1", "R2", "R3", "R4"); rows = ("LQG", "strings", "CDT", "causal sets")
    xr, yb = xc + cw * len(cols), yt - rh * len(rows)
    s = r"\fill[pcol!14] (%.3f,%.3f) rectangle (%.3f,%.3f);\fill[mcol!14] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (xc, yt, xc + 3 * cw, yt + rh, xc + 3 * cw, yt, xr, yt + rh) + "\n"
    for k in (1, 3):
        s += r"\fill[gray!10] (%.3f,%.3f) rectangle (%.3f,%.3f);" % (xl, yt - rh * k, xr, yt - rh * (k + 1)) + "\n"
    for k in range(len(rows) + 1):
        s += r"\draw[gray, line width=0.3pt] (%.3f,%.3f) -- (%.3f,%.3f);" % (xl, yt - rh * k, xr, yt - rh * k) + "\n"
    for k in range(len(cols) + 1):
        s += r"\draw[gray, line width=%s] (%.3f,%.3f) -- (%.3f,%.3f);" % ("0.3pt", xc + cw * k, yt + rh, xc + cw * k, yb) + "\n"
    s += r"\draw[line width=0.5pt] (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f);" % (xl, yt, xr, yt, xc, yt + rh, xc, yb, xc + 3 * cw, yt + rh, xc + 3 * cw, yb) + "\n"
    s += r"\draw[line width=0.4pt] (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- (%.3f,%.3f) -- cycle;" % (xl, yt, xl, yb, xr, yb, xr, yt + rh, xc, yt + rh, xc, yt) + "\n"
    for k, c in enumerate(cols):
        s += t(xc + cw * (k + 0.5), yt + rh / 2, c, 0.88)
    for k, r in enumerate(rows):
        s += t(xl + 0.04, yt - rh * (k + 0.5), r, 0.85, ", anchor=west")
    s += t(1.55, 0.12, "result for each check")
    return s


TILES = {0: spinnet, 1: string, 2: cdt, 3: causet, 4: others, 5: summary}
