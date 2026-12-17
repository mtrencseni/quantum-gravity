#!/usr/bin/env python3
"""Generates tutorial/atlas.tex: a one-page map of the tutorial (tiles with small graphics, and arrows)."""
import math, os, re

W, GX = 3.1, 0.3          # tile width, horizontal gap
SHOW_INCOMING = False        # short arrows above a tile that name its sources
TT, TH = (0.70, 1.46) if SHOW_INCOMING else (0.38, 1.74)           # band title strip (title and incoming stubs), tile height
PAD, PADB = 0.15, 0.34        # margins of the gray background: sides, and below the tiles (outgoing stubs)
GY = PADB + 0.23   # band title line, tile height, gap below tiles
BH = TT + TH + GY

WIDE = False   # True while a tile that uses its full width for graphics is drawn

def n(x, y, txt, extra=""):
    if not WIDE and "anchor=west" not in extra:
        if x >= 1.75: x += 0.2
        elif abs(x - 1.3) < 0.01: x += 0.25
    sc = 0.72
    m = re.search(r", scale=([0-9.]+)", extra)
    if m:
        sc *= float(m.group(1)); extra = extra.replace(m.group(0), "")
    return r"\node[tn, scale=%.3f%s] at (%.2f,%.2f) {%s};" % (sc, extra, x, y, txt) + "\n"

def pts(ps):
    return " ".join("(%.3f,%.3f)" % p for p in ps)

def snake(a, b, col="ecol", extra=""):
    return r"\draw[%s, decorate, decoration={snake, amplitude=0.6pt, segment length=3.2pt}%s] (%.2f,%.2f) -- (%.2f,%.2f);" % (col, extra, a[0], a[1], b[0], b[1]) + "\n"

def checks_row(y=0.62):
    s = ""
    for k, lab in enumerate(("C1", "C2", "C3", "R1", "R2", "R3", "R4")):
        x = 0.22 + 0.32 * k
        s += r"\draw[gray] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (x, y - 0.11, x + 0.22, y + 0.11) + "\n"
        s += n(x + 0.11, y - 0.26, lab)
    return s

# ---------------------------------------------------------------- icons
def i_newton():
    s = r"\fill[mcol!35] (0.62,0.62) circle (0.2);\draw[gray, dashed] (0.62,0.62) circle (0.47);\fill[gray] (0.98,0.92) circle (0.06);" + "\n"
    s += r"\draw[->, ecol] (0.94,0.89) -- (0.80,0.77);" + "\n"
    s += n(1.9, 0.85, r"$F = G M m / r^2$") + n(1.9, 0.42, "absolute time")
    return s

def i_flat():
    s = ""
    for k in range(6):
        s += r"\draw[gray!60] (%.2f,0.12) -- (%.2f,1.12);\draw[gray!60] (0.2,%.2f) -- (1.2,%.2f);" % (0.2 + 0.2 * k, 0.2 + 0.2 * k, 0.12 + 0.2 * k, 0.12 + 0.2 * k) + "\n"
    s += r"\draw[ecol, thick] (0.3,0.22) -- (1.1,1.02) (1.1,0.22) -- (0.3,1.02);" + "\n"
    s += n(1.95, 0.85, r"{\fontsize{9}{10}\selectfont $\eta_{\mu\nu}$}") + n(1.95, 0.42, r"flat spacetime,\\ light cones", ", align=center")
    return s

def i_muon():
    s = r"\fill[gray!35] (0.15,0.12) -- (0.7,0.95) -- (1.25,0.12) -- cycle;" + "\n"
    s += r"\draw[->, ecol, thick] (1.45,1.12) -- (1.45,0.15);" + n(1.58, 0.65, r"$\mu$")
    s += n(2.1, 0.85, "time dilation") + n(2.1, 0.42, r"muons reach\\ the ground", ", align=center")
    return s

def i_equiv():
    s = r"\draw (0.2,0.3) rectangle (0.85,1.05);\fill (0.52,0.75) circle (0.05);\draw[->] (0.52,0.7) -- (0.52,0.4);" + "\n"
    s += r"\draw[->, ecol, thick] (0.52,0.28) -- (0.52,0.06);" + n(0.72, 0.15, r"$a$") + n(1.1, 0.68, r"$=$")
    s += r"\draw (1.35,0.3) rectangle (2.0,1.05);\fill (1.67,0.75) circle (0.05);\draw[->] (1.67,0.7) -- (1.67,0.4);" + "\n"
    s += r"\fill[gray!40] (1.25,0.14) rectangle (2.1,0.3);" + n(2.32, 0.65, r"$g$")
    return s

def warp(p, c=(0.75, 0.62), k=0.035, s2=0.03):
    dx, dy = c[0] - p[0], c[1] - p[1]
    d2 = dx * dx + dy * dy
    f = k / (d2 + s2)
    f = min(f, 0.8)
    return (p[0] + dx * f, p[1] + dy * f)

def i_curved():
    s = ""
    for k in range(6):
        xs = 0.2 + 0.22 * k
        s += r"\draw[gray!70] plot[smooth] coordinates {%s};" % pts([warp((xs, 0.1 + 0.104 * j)) for j in range(11)]) + "\n"
        ys = 0.1 + 0.208 * k
        s += r"\draw[gray!70] plot[smooth] coordinates {%s};" % pts([warp((0.2 + 0.11 * j, ys)) for j in range(11)]) + "\n"
    s += r"\fill[ecol!70] (0.75,0.62) circle (0.07);" + "\n"
    s += n(1.98, 0.85, r"{\fontsize{9}{10}\selectfont $g_{\mu\nu}$}") + n(1.98, 0.42, r"gravity = curved\\ spacetime", ", align=center")
    return s

def i_tests():
    s = r"\fill[ecol!45] (0.45,0.52) circle (0.15);\draw[mcol, thick] (0.05,0.72) .. controls (0.3,0.86) and (0.6,0.86) .. (0.85,0.72);" + n(0.45, 0.17, "starlight")
    for rot in (0, 35, 70):
        s += r"\draw[gray, rotate around={%d:(1.28,0.62)}] (1.4,0.62) ellipse (0.3 and 0.17);" % rot + "\n"
    s += r"\fill[ecol!45] (1.28,0.62) circle (0.05);" + n(1.33, 0.17, "Mercury")
    s += r"\draw[thick] (1.95,0.45) -- (2.45,0.45) (1.95,0.45) -- (1.95,0.95);" + snake((2.05, 1.08), (2.5, 0.62)) + n(2.2, 0.17, "waves")
    return s

def i_metric():
    s = ""
    for r in range(4):
        for c in range(4):
            fill = "mcol!45" if r == c else "gray!15"
            s += r"\fill[%s] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (fill, 0.2 + 0.22 * c, 0.92 - 0.22 * r, 0.39 + 0.22 * c, 1.11 - 0.22 * r) + "\n"
    s += n(1.85, 0.85, r"$\dd s^2 = g_{\mu\nu}\, \dd x^\mu \dd x^\nu$", ", scale=0.82") + n(1.85, 0.42, r"worldlines,\\ light cones", ", align=center")
    return s

def i_charts():
    s = ""
    for k in range(5):
        s += r"\draw[gray!60] (%.2f,0.15) -- (%.2f,1.0) (0.15,%.2f) -- (1.0,%.2f);" % (0.15 + 0.2125 * k, 0.15 + 0.2125 * k, 0.15 + 0.2125 * k, 0.15 + 0.2125 * k) + "\n"
    s += r"\draw[ecol, thick] (0.3,0.36) -- (0.8,0.88);\fill (0.3,0.36) circle (0.035) (0.8,0.88) circle (0.035);" + "\n"
    ox, oy = 1.3, 0.15
    for r in (0.28, 0.56, 0.84):
        s += r"\draw[gray!60] (%.2f,%.2f) arc (0:90:%.2f);" % (ox + r, oy, r) + "\n"
    for a in (0, 30, 60, 90):
        s += r"\draw[gray!60] (%.2f,%.2f) -- (%.2f,%.2f);" % (ox, oy, ox + 0.9 * math.cos(math.radians(a)), oy + 0.9 * math.sin(math.radians(a))) + "\n"
    s += r"\draw[ecol, thick] (%.2f,%.2f) -- (%.2f,%.2f);\fill (%.2f,%.2f) circle (0.035) (%.2f,%.2f) circle (0.035);" % (ox + 0.15, oy + 0.21, ox + 0.65, oy + 0.73, ox + 0.15, oy + 0.21, ox + 0.65, oy + 0.73) + "\n"
    s += n(2.36, 0.62, r"same\\ $\dd s$", ", align=center")
    return s

def i_sphere():
    s = r"\shade[ball color=gray!20] (0.65,0.62) circle (0.5);" + "\n"
    s += r"\draw[pcol, thick] (0.65,1.0) to[bend right=18] (0.33,0.42) to[bend right=18] (0.97,0.42) to[bend right=18] cycle;" + "\n"
    s += n(1.92, 0.88, r"angles $> 180^\circ$") + n(1.92, 0.42, r"geodesics,\\ Riemann tensor", ", align=center")
    return s

def i_einstein():
    return n(1.3, 0.86, r"{\fontsize{9}{10}\selectfont $G_{\mu\nu} = \dfrac{8\pi G}{c^4}\, T_{\mu\nu}$}") + n(1.3, 0.47, r"geometry $\leftrightarrow$ matter") + n(1.3, 0.17, r"action $S \propto \int R\, \sqrt{-g}\; \dd^4 x$", ", scale=0.8")

def i_newtlimit():
    ps = [(0.15 + 0.05 * j, 1.02 - 0.72 / (1 + ((0.15 + 0.05 * j - 0.7) / 0.2) ** 2)) for j in range(23)]
    s = r"\draw[mcol, thick] plot[smooth] coordinates {%s};" % pts(ps) + "\n" + r"\draw[gray] (0.15,1.07) -- (1.25,1.07);" + n(0.72, 0.17, r"$\Phi(r)$")
    s += n(1.95, 0.85, r"$\nabla^2 \Phi = 4\pi G \rho$") + n(1.95, 0.42, r"weak field,\\ slow motion", ", align=center")
    return s

def i_gw():
    s = ""
    for k in range(8):
        a = math.radians(45 * k)
        s += r"\fill[gray] (%.3f,%.3f) circle (0.035);" % (0.5 + 0.3 * math.cos(a), 0.62 + 0.3 * math.sin(a))
        s += r"\fill[ecol] (%.3f,%.3f) circle (0.035);" % (1.4 + 0.42 * math.cos(a), 0.62 + 0.2 * math.sin(a)) + "\n"
    s += r"\draw[->, gray] (0.87,0.62) -- (0.95,0.62);" + "\n"
    s += n(2.23, 0.85, r"{\fontsize{9}{10}\selectfont $h_{\mu\nu}$}") + n(2.23, 0.42, r"2 polar-\\ izations", ", align=center")
    return s

def i_twoslit():
    s = r"\fill (0.2,0.62) circle (0.045);\draw[thick] (0.9,0.36) -- (0.9,0.48) (0.9,0.56) -- (0.9,0.68) (0.9,0.76) -- (0.9,1.14);\draw[thick] (1.7,0.1) -- (1.7,1.14);" + "\n"
    s += r"\draw[gray] (0.2,0.62) -- (0.9,0.52) -- (1.7,0.8) (0.2,0.62) -- (0.9,0.72) -- (1.7,0.8);" + "\n"
    ps = []
    for j in range(53):
        y = 0.1 + 0.02 * j
        u = (y - 0.62)
        ps.append((1.74 + 0.5 * math.cos(22 * u) ** 2 * math.exp(-(u / 0.3) ** 2), y))
    s += r"\draw[ecol, thick] plot[smooth] coordinates {%s};" % pts(ps) + "\n"
    s += n(0.75, 0.18, r"$|\psi_1 {+} \psi_2|^2$", ", scale=0.85")
    return s

def i_paths():
    s = ""
    for c1, c2 in [((0.3, 1.1), (1.0, 1.2)), ((0.9, 0.1), (1.6, 0.4)), ((0.1, 0.8), (1.5, 0.2)), ((1.2, 0.2), (0.6, 1.1)), ((0.5, 0.5), (1.5, 0.75))]:
        s += r"\draw[gray] (0.25,0.3) .. controls (%.2f,%.2f) and (%.2f,%.2f) .. (1.5,1.0);" % (c1 + c2) + "\n"
    s += r"\draw[ecol, thick] (0.25,0.3) -- (1.5,1.0);\fill (0.25,0.3) circle (0.045) (1.5,1.0) circle (0.045);" + "\n"
    s += n(2.1, 0.85, r"{\fontsize{9}{10}\selectfont $\sum e^{iS/\hbar}$}") + n(2.1, 0.42, r"over all paths")
    return s

def i_feynarg():
    s = r"\fill[mcol] (0.4,0.62) circle (0.09);\draw[mcol, dashed] (1.1,0.62) circle (0.09);" + n(0.75, 0.62, r"$+$")
    for cx, col in ((0.4, "mcol"), (1.1, "mcol!50")):
        for a in (30, 150, 210, 330, 90, 270):
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            s += r"\draw[<-, %s] (%.3f,%.3f) -- (%.3f,%.3f);" % (col, cx + 0.13 * ca, 0.62 + 0.13 * sa, cx + 0.3 * ca, 0.62 + 0.3 * sa) + "\n"
    s += n(2.05, 0.65, r"mass in two places\\ $\Rightarrow$ field in\\ superposition", ", align=center")
    return s

def i_semiclass():
    return n(1.3, 0.84, r"{\fontsize{9}{10}\selectfont $G_{\mu\nu} = \dfrac{8\pi G}{c^4}\, \langle \hat T_{\mu\nu} \rangle$}") + n(1.3, 0.3, r"experiment of Page and Geilker;\\ collapse models", ", align=center")

def i_bmv():
    s = ""
    for x0, col in ((0.35, "mcol"), (1.45, "pcol")):
        s += r"\fill[%s] (%.2f,0.8) circle (0.07);\draw[%s, dashed] (%.2f,0.8) circle (0.07);\draw[%s] (%.2f,0.62) -- (%.2f,0.62);" % (col, x0, col, x0 + 0.45, col, x0 - 0.08, x0 + 0.53) + "\n"
    s += r"\draw[<->, gray] (0.87,0.8) -- (1.38,0.8);" + "\n"
    s += n(0.57, 0.48, "mass 1") + n(1.67, 0.48, "mass 2") + n(1.1, 0.2, r"phases differ $\Rightarrow$ entangled")
    s += n(2.3, 0.8, r"$\Delta\phi$")
    return s

def i_alicebob():
    s = r"\fill[mcol] (0.3,0.8) circle (0.06);\draw[mcol, dashed] (0.3,0.56) circle (0.06);" + n(0.3, 1.04, "Alice")
    s += r"\fill[pcol] (2.3,0.56) circle (0.06);" + n(2.3, 0.82, "Bob")
    s += r"\draw[<->, gray] (0.62,1.0) -- (2.05,1.0);" + "\n"
    s += snake((0.5, 0.68), (1.4, 0.68)) + n(1.3, 0.24, r"a graviton is emitted, or\\ the measurement is limited", ", align=center")
    return s

def i_osc():
    ps = [(0.2 + 0.05 * j, 0.14 + 3.6 * (0.2 + 0.05 * j - 0.7) ** 2) for j in range(21)]
    s = r"\draw[gray] plot[smooth] coordinates {%s};" % pts(ps) + "\n"
    for y in (0.3, 0.5, 0.7, 0.9):
        h = math.sqrt((y - 0.14) / 3.6)
        s += r"\draw[ecol, thick] (%.3f,%.2f) -- (%.3f,%.2f);" % (0.7 - h, y, 0.7 + h, y) + "\n"
    s += n(1.95, 0.85, r"$[\hat q, \hat p] = i\hbar$") + n(1.95, 0.42, r"$E_n = \hbar\omega\, (n + \tfrac12)$", ", scale=0.85")
    return s

def i_qft():
    s = r"\draw[thick, mcol] (0.2,0.15) -- (0.5,0.62) -- (0.2,1.1) (1.2,0.15) -- (0.9,0.62) -- (1.2,1.1);" + "\n" + snake((0.5, 0.62), (0.9, 0.62))
    s += n(1.98, 0.85, r"fields $\to$ particles") + n(1.98, 0.42, r"amplitude = sum\\ of diagrams", ", align=center")
    return s

def i_sm():
    s = ""
    for r in range(4):
        for c in range(3):
            col = "mcol!40" if r < 2 else "pcol!40"
            s += r"\fill[%s] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (col, 0.2 + 0.24 * c, 0.9 - 0.24 * r, 0.4 + 0.24 * c, 1.1 - 0.24 * r) + "\n"
        s += r"\fill[ecol!45] (0.96,%.2f) rectangle (1.16,%.2f);" % (0.9 - 0.24 * r, 1.1 - 0.24 * r) + "\n"
    s += r"\fill[gray!50] (1.2,0.9) rectangle (1.4,1.1);" + "\n"
    s += n(2.0, 0.85, "quarks, leptons,\\\\ carriers, Higgs", ", align=center") + n(2.0, 0.36, "QED, weak, QCD")
    return s

def i_graviton():
    s = snake((0.2, 0.7), (1.25, 0.7)) + snake((0.2, 0.58), (1.25, 0.58))
    s += n(0.9, 0.25, r"quantum of $h_{\mu\nu}$")
    s += n(2.0, 0.85, "spin 2, massless") + n(2.0, 0.42, r"$E = \hbar\omega$")
    return s

def i_spin2():
    s = r"\draw[thick, mcol] (0.3,0.12) -- (0.3,1.12) (1.05,0.12) -- (1.05,1.12);" + "\n" + snake((0.3, 0.67), (1.05, 0.67)) + snake((0.3, 0.57), (1.05, 0.57))
    s += n(1.95, 0.85, r"$g_{\mu\nu} = \eta_{\mu\nu} + h_{\mu\nu}$") + n(1.95, 0.42, r"$\Rightarrow$ Einstein's\\ equations", ", align=center")
    return s

def i_loops():
    s = snake((0.12, 0.62), (0.42, 0.62)) + r"\draw[ecol] (0.67,0.62) circle (0.25);" + "\n" + snake((0.92, 0.62), (1.22, 0.62))
    s += n(1.98, 0.88, r"$G E^2 / \hbar c^5 \sim 1$ at $E_{\mathrm P}$") + n(1.98, 0.42, r"infinitely many\\ constants", ", align=center")
    return s

def i_eft():
    ps = [(0.25 + 0.05 * j, 1.05 - 0.2 / (0.25 + 0.05 * j)) for j in range(1, 20)]
    s = r"\draw[->, gray] (0.2,0.15) -- (1.3,0.15);\draw[->, gray] (0.2,0.15) -- (0.2,1.15);" + "\n"
    s += r"\draw[mcol, thick] plot[smooth] coordinates {%s};" % pts([(x, max(0.18, y)) for x, y in ps]) + "\n" + n(1.0, 0.3, r"$r$")
    s += n(1.98, 0.85, r"$V = -\dfrac{G m^2}{r}\, (1 + \ldots)$") + n(1.98, 0.36, r"low energies:\\ computable", ", align=center")
    return s

def i_background():
    s = r"\draw[mcol, thick] (0.3,0.25) -- (0.7,0.65) -- (1.1,0.25) (0.3,1.05) -- (0.7,0.65) -- (1.1,1.05);" + "\n"
    s += r"\draw[ecol, thick, dashed] (0.12,0.42) -- (0.7,0.65) -- (1.28,0.42) (0.12,0.88) -- (0.7,0.65) -- (1.28,0.88);" + "\n"
    s += r"\fill (0.7,0.65) circle (0.04) (1.22,0.68) circle (0.04);" + n(0.7, 0.5, r"$x$") + n(1.33, 0.68, r"$y$")
    s += n(2.05, 0.65, r"metric in super-\\ position: spacelike\\ or timelike?", ", align=center")
    return s

def i_observables():
    s = r"\draw[mcol, thick] (0.25,0.3) -- (0.85,1.15);\draw[pcol, thick] (0.95,0.3) -- (0.35,1.15);\fill (0.6,0.795) circle (0.05);" + "\n" 
    s += r"\draw[gray, dashed] (1.9,0.7) ellipse (0.5 and 0.38);\fill[gray!30] (1.9,0.7) ellipse (0.16 and 0.12);" + "\n"
    s += r"\draw[->, mcol] (1.5,0.45) -- (1.77,0.62);\draw[->, pcol] (2.03,0.78) -- (2.3,0.95);" + "\n"
    s += n(0.6, 0.14, "relational") + n(1.9, 0.14, "at the boundary")
    return s

def i_slices():
    for_ = ""
    lo = [(0.15 + 0.13 * j, 0.33 + 0.06 * math.sin(0.15 + 0.6 * j)) for j in range(11)]
    hi = [(0.15 + 0.13 * j, 0.95 - 0.06 * math.sin(0.6 * j)) for j in range(11)]
    s = r"\draw[mcol, thick] plot[smooth] coordinates {%s};\draw[mcol, thick] plot[smooth] coordinates {%s};" % (pts(lo), pts(hi)) + "\n"
    s += r"\draw[->, ecol, thick] (0.7,0.38) -- (0.7,0.9);" + n(0.82, 0.64, r"$N$")
    s += n(2.03, 0.88, r"$h_{ij}$, $\pi^{ij}$") + n(2.03, 0.52, r"$\cH = 0$, $\cH_i = 0$", ", scale=0.85") + n(2.03, 0.22, "constraints")
    return s

def i_wdw():
    s = n(1.3, 0.92, r"{\fontsize{9}{10}\selectfont $\hat\cH\, \Psi[h_{ij}] = 0$}")
    shapes = [[(0, 0), (0.25, 0), (0.5, 0)], [(0, 0), (0.12, 0.02), (0.25, 0.14), (0.38, 0.02), (0.5, 0)], [(0, 0), (0.08, 0.1), (0.17, 0.1), (0.25, 0.01), (0.33, 0.1), (0.42, 0.1), (0.5, 0)]]
    for k, sh in enumerate(shapes):
        x0 = 0.2 + 0.82 * k
        s += r"\draw[mcol, thick] plot[smooth] coordinates {%s};" % pts([(x0 + x, 0.42 + y) for x, y in sh]) + "\n"
        a = math.radians((40, 150, 260)[k])
        s += r"\draw[->, ecol] (%.3f,0.2) -- (%.3f,%.3f);" % (x0 + 0.25, x0 + 0.25 + 0.14 * math.cos(a), 0.2 + 0.14 * math.sin(a)) + "\n"
    return s

def i_time():
    s = r"\draw[gray] (0.6,0.62) circle (0.38);\draw[gray] (0.6,0.62) -- (0.6,0.9) (0.6,0.62) -- (0.8,0.52);\draw[ecol, thick] (0.25,0.27) -- (0.95,0.97);" + "\n"
    s += n(1.88, 0.85, r"$\partial \Psi / \partial t = 0$") + n(1.88, 0.42, r"no time outside\\ the system", ", align=center")
    return s

def i_interp():
    s = r"\draw[->, gray] (0.2,0.18) -- (1.35,0.18);\draw[->, gray] (0.2,0.18) -- (0.2,1.12);" + n(1.25, 0.3, r"$T$") + n(0.32, 1.05, r"$q$")
    ps = [(0.25 + 0.05 * j, 0.62 + 0.3 * math.sin(6 * 0.05 * j)) for j in range(21)]
    s += r"\draw[mcol, thick] plot[smooth] coordinates {%s};" % pts(ps) + "\n"
    s += n(2.03, 0.65, r"$q$ when a clock\\ inside the system\\ shows $T$", ", align=center")
    return s

def i_horizon():
    s = r"\fill (0.55,0.62) circle (0.3);" + "\n"
    for x, dx in ((1.0, -0.08), (1.3, -0.03)):
        s += r"\draw[ecol] (%.2f,0.75) -- (%.2f,0.5) -- (%.2f,0.75);" % (x - 0.09 + dx, x, x + 0.09 + dx * 0.2) + "\n"
    s += n(2.0, 0.85, r"$r_s = 2GM/c^2$") + n(2.0, 0.42, r"light cones\\ tilt inward", ", align=center")
    return s

def i_singularity():
    s = r"\draw[thick] (0.65,0.62) circle (0.48);" + snake((0.4, 0.62), (0.9, 0.62))
    for a in (60, 120, 240, 300):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += r"\draw[->, gray] (%.3f,%.3f) -- (%.3f,%.3f);" % (0.65 + 0.44 * ca, 0.62 + 0.44 * sa, 0.65 + 0.2 * ca, 0.62 + 0.2 * sa) + "\n"
    s += n(1.98, 0.65, r"$r = 0$: a moment\\ in the future,\\ not a place", ", align=center")
    return s

def i_temp():
    s = r"\fill (0.55,0.62) circle (0.22);" + "\n"
    for a in (20, 90, 160, 230, 310):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += snake((0.55 + 0.27 * ca, 0.62 + 0.27 * sa), (0.55 + 0.5 * ca, 0.62 + 0.5 * sa))
    s += n(1.95, 0.72, r"{\fontsize{9}{10}\selectfont $T = \dfrac{\hbar c^3}{8\pi G M k_{\mathrm B}}$}") + n(1.95, 0.22, "Hawking radiation")
    return s

def i_entropy():
    R, tau, cx, cy = 0.5, math.radians(18), 0.65, 0.62
    def proj(phi, lam):
        return (cx + R * math.cos(phi) * math.sin(lam),
                cy + R * (math.sin(phi) * math.cos(tau) - math.cos(phi) * math.cos(lam) * math.sin(tau)),
                math.sin(phi) * math.sin(tau) + math.cos(phi) * math.cos(lam) * math.cos(tau))
    s = r"\fill[gray!12] (%.2f,%.2f) circle (%.2f);" % (cx, cy, R) + "\n"
    cell = [proj(math.radians(a), math.radians(b))[:2] for a, b in ((0, 20), (0, 40), (20, 40), (20, 20))]
    s += r"\fill[ecol!60] %s -- cycle;" % " -- ".join("(%.3f,%.3f)" % q for q in cell) + "\n"
    curves = [[proj(math.radians(ph), math.radians(l)) for l in range(-180, 181, 6)] for ph in range(-60, 61, 20)]
    curves += [[proj(math.radians(ph), math.radians(l)) for ph in range(-90, 91, 6)] for l in range(-80, 81, 20)]
    for c in curves:
        seg = []
        for x, y, z in c + [(0, 0, -1)]:
            if z > 0:
                seg.append((x, y))
            else:
                if len(seg) > 1:
                    s += r"\draw[gray!75, line width=0.25pt] plot coordinates {%s};" % pts(seg) + "\n"
                seg = []
    s += r"\draw (%.2f,%.2f) circle (%.2f);" % (cx, cy, R) + "\n"
    s += n(1.95, 0.8, r"{\fontsize{9}{10}\selectfont $S = A / 4 \ell_{\mathrm P}^2$}") + n(1.95, 0.4, r"one unit per\\ four Planck areas", ", align=center")
    return s

def i_evap():
    s = r"\fill (0.4,0.7) circle (0.26);\fill (1.1,0.7) circle (0.17);\fill (1.65,0.7) circle (0.09);" + "\n"
    s += r"\draw[->, gray] (0.72,0.7) -- (0.88,0.7);\draw[->, gray] (1.32,0.7) -- (1.5,0.7);\draw[->, gray] (1.8,0.7) -- (1.96,0.7);" + "\n"
    for a in range(0, 360, 45):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += r"\draw[ecol] (%.3f,%.3f) -- (%.3f,%.3f);" % (2.25 + 0.06 * ca, 0.7 + 0.06 * sa, 2.25 + 0.18 * ca, 0.7 + 0.18 * sa) + "\n"
    s += n(1.3, 0.22, r"$T$ rises as $M$ falls")
    return s

def i_page():
    s = r"\draw[->, gray] (0.2,0.18) -- (1.4,0.18);\draw[->, gray] (0.2,0.18) -- (0.2,1.12);" + "\n"
    s += r"\draw[gray, dashed] (0.2,0.18) -- (1.3,1.05);\draw[ecol, thick] (0.2,0.18) -- (0.75,0.62) -- (1.3,0.18);" + "\n"
    s += n(2.05, 0.85, "Page curve") + n(2.05, 0.42, r"is the evaporation\\ unitary?", ", align=center")
    return s

def i_checks(items):
    s = ""
    for k, (c, txt) in enumerate(items):
        y = 1.05 - 0.27 * k
        s += r"\draw[gray] (0.15,%.2f) rectangle (0.33,%.2f);" % (y - 0.09, y + 0.09) + "\n"
        s += n(0.4, y, r"\textbf{%s} %s" % (c, txt), ", anchor=west")
    return s

def i_cow():
    s = r"\draw[mcol, thick] (0.2,0.3) -- (0.9,0.3) -- (1.2,0.95) -- (0.5,0.95) -- cycle;\fill (0.2,0.3) circle (0.04) (1.2,0.95) circle (0.04);" + "\n"
    s += r"\draw[->, ecol, thick] (1.5,1.0) -- (1.5,0.3);" + n(1.62, 0.65, r"$g$")
    s += n(2.2, 0.65, "neutron\\\\ interfer-\\\\ ometry", ", align=center")
    return s

def i_proposed():
    s = r"\fill[mcol] (0.25,0.9) circle (0.05);\fill[pcol] (0.45,0.9) circle (0.05);" + n(0.55, 0.9, "entanglement through gravity", ", anchor=west, scale=0.95")
    s += snake((0.15, 0.5), (0.5, 0.5)) + n(0.55, 0.5, "detection of one graviton", ", anchor=west, scale=0.95")
    s += n(1.3, 0.2, "(proposed)")
    return s

def i_grb():
    s = ""
    for a in range(0, 360, 45):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += r"\draw[ecol] (%.3f,%.3f) -- (%.3f,%.3f);" % (0.3 + 0.05 * ca, 0.65 + 0.05 * sa, 0.3 + 0.17 * ca, 0.65 + 0.17 * sa) + "\n"
    s += snake((0.5, 0.75), (1.35, 0.75), "mcol") + snake((0.5, 0.55), (1.35, 0.55), "ecol") + r"\draw[thick] (1.45,0.4) -- (1.45,0.9);" + "\n"
    s += n(2.05, 0.85, "GRB 090510") + n(2.05, 0.42, r"arrival times\\ of photons", ", align=center")
    return s

def i_hawkobs():
    s = r"\fill (0.5,0.62) circle (0.25);" + snake((0.8, 0.62), (1.15, 0.62), "ecol!50")
    s += n(1.95, 0.85, r"$6 \times 10^{-8}$ K for $M_\odot$", ", scale=0.85") + n(1.95, 0.42, r"Hawking radiation\\ of real black holes", ", align=center")
    return s

def i_dof():
    s = ""
    for k in range(5):
        s += r"\draw[gray] (%.2f,0.3) -- (%.2f,0.94) (0.2,%.2f) -- (0.84,%.2f);" % (0.2 + 0.16 * k, 0.2 + 0.16 * k, 0.3 + 0.16 * k, 0.3 + 0.16 * k) + "\n"
    s += n(0.52, 0.15, "volume")
    s += r"\draw[gray] (1.4,0.62) circle (0.32);" + "\n"
    for k in range(12):
        a = math.radians(30 * k)
        s += r"\fill[ecol] (%.3f,%.3f) circle (0.035);" % (1.4 + 0.32 * math.cos(a), 0.62 + 0.32 * math.sin(a))
    s += "\n" + n(1.4, 0.15, "area") + n(2.2, 0.65, r"$S_{\max}$\\ $\propto A$", ", align=center")
    return s

def i_ads():
    s = r"\fill[mcol!15] (0.3,0.25) rectangle (1.1,1.0);\fill[mcol!15] (0.7,1.0) ellipse (0.4 and 0.1);\fill[mcol!15] (0.7,0.25) ellipse (0.4 and 0.1);" + "\n"
    s += r"\draw[ecol, thick] (0.3,0.25) -- (0.3,1.0) (1.1,0.25) -- (1.1,1.0) (0.7,1.0) ellipse (0.4 and 0.1) (0.3,0.25) arc (180:360:0.4 and 0.1);" + "\n"
    s += n(0.7, 0.62, "bulk") + n(1.98, 0.65, r"gravity inside\\ = QFT on the\\ boundary", ", align=center")
    return s

def i_complexity():
    s = r"\draw[->, gray] (0.2,0.18) -- (1.45,0.18);\draw[->, gray] (0.2,0.18) -- (0.2,1.12);" + "\n"
    ps = [(0.2 + 0.05 * j, 0.18 + 0.4 * (1 - math.exp(-0.05 * j / 0.12))) for j in range(24)]
    s += r"\draw[mcol, thick] plot[smooth] coordinates {%s};\draw[ecol, thick] (0.2,0.18) -- (1.35,1.05);" % pts(ps) + "\n"
    s += n(1.48, 0.6, "entropy", ", anchor=west") + n(1.48, 1.02, "complexity", ", anchor=west") + n(1.9, 0.25, r"$K$ qubits")
    return s

def i_interior():
    s = r"\draw[thick] (0.3,0.62) ellipse (0.08 and 0.3) (1.3,0.62) ellipse (0.08 and 0.3);\draw[thick] (0.3,0.92) .. controls (0.6,0.72) and (1.0,0.72) .. (1.3,0.92) (0.3,0.32) .. controls (0.6,0.52) and (1.0,0.52) .. (1.3,0.32);" + "\n"
    s += r"\draw[<->, ecol] (0.45,0.62) -- (1.15,0.62);" + "\n"
    s += n(2.03, 0.65, r"growth of the\\ interior $\leftrightarrow$\\ complexity", ", align=center")
    return s

def i_erepr():
    s = r"\fill (0.35,0.75) circle (0.16) (1.15,0.75) circle (0.16);\draw[mcol, thick, dashed] (0.35,0.6) .. controls (0.5,0.2) and (1.0,0.2) .. (1.15,0.6);" + "\n"
    s += snake((0.52, 0.75), (0.98, 0.75))
    s += n(2.0, 0.85, "ER = EPR") + n(2.0, 0.42, r"entanglement $\leftrightarrow$\\ connection", ", align=center")
    return s

def i_desitter():
    s = r"\draw[gray, dashed] (0.65,0.62) circle (0.48);\fill[mcol] (0.65,0.62) circle (0.05);" + "\n"
    for a in (45, 135, 225, 315):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += r"\draw[->, gray] (%.3f,%.3f) -- (%.3f,%.3f);" % (0.65 + 0.12 * ca, 0.62 + 0.12 * sa, 0.65 + 0.4 * ca, 0.62 + 0.4 * sa) + "\n"
    s += n(1.98, 0.65, r"a horizon around\\ every observer", ", align=center")
    return s

def i_tetrad():
    s = r"\draw[->, thick, mcol] (0.55,0.4) -- (1.1,0.4);\draw[->, thick, pcol] (0.55,0.4) -- (0.55,1.0);\draw[->, thick, ecol] (0.55,0.4) -- (0.22,0.15);\fill (0.55,0.4) circle (0.04);" + "\n"
    s += n(1.88, 0.85, r"$g_{\mu\nu} = \eta_{IJ}\, e^I_\mu e^J_\nu$") + n(1.88, 0.42, r"tetrad and\\ connection", ", align=center")
    return s

def i_spinnet():
    v = [(0.3, 0.3), (0.95, 0.2), (1.25, 0.72), (0.75, 1.08), (0.25, 0.8)]
    s = ""
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 0), (1, 3)):
        s += r"\draw[mcol, thick] (%.2f,%.2f) -- (%.2f,%.2f);" % (v[a] + v[b]) + "\n"
    for p in v:
        s += r"\fill (%.2f,%.2f) circle (0.045);" % p
    s += "\n" + n(0.62, 0.15, r"$\tfrac12$") + n(1.2, 0.42, r"$1$") + n(0.17, 0.55, r"$\tfrac32$")
    s += n(2.05, 0.65, r"edges with\\ spins $j$", ", align=center")
    return s

def i_area():
    s = r"\fill[gray!25] (0.2,0.55) -- (1.9,0.55) -- (2.35,0.85) -- (0.65,0.85) -- cycle;" + "\n"
    for x, lab in ((0.8, r"j_1"), (1.3, r"j_2"), (1.8, r"j_3")):
        s += r"\draw[mcol, thick] (%.2f,0.4) -- (%.2f,1.12);\fill[ecol] (%.2f,0.7) circle (0.04);" % (x, x, x) + n(x + 0.14, 1.05, "$%s$" % lab)
    s += n(1.3, 0.2, r"$A = 8\pi\gamma\, \ell_{\mathrm P}^2 \sum_i \sqrt{j_i (j_i + 1)}$", ", scale=0.78")
    return s

def i_status():
    return checks_row(0.75) + n(1.3, 0.2, "result for each check")

def i_others():
    s = ""
    for k, txt in enumerate(["asymptotic safety", "classical gravity, quantum matter"]):
        y = 0.85 - 0.4 * k
        s += r"\fill[gray] (0.2,%.2f) circle (0.03);" % y + n(0.3, y, txt, ", anchor=west, scale=0.95")
    return s

def i_string():
    s = r"\draw[ecol, thick] (0.45,0.3) -- (0.45,1.0) (0.95,0.3) -- (0.95,1.0);\draw[ecol, thick] (0.7,1.0) ellipse (0.25 and 0.08);\draw[ecol, thick] (0.45,0.3) arc (180:360:0.25 and 0.08);\fill[ecol!12] (0.45,0.3) -- (0.45,1.0) arc (180:360:0.25 and 0.08) -- (0.95,0.3) arc (0:-180:0.25 and 0.08);" + "\n"
    s += n(1.98, 0.85, "closed strings") + n(1.98, 0.42, r"the graviton is\\ one of the states", ", align=center")
    return s

def i_cdt():
    s = ""
    rows = [[0.15, 0.5, 0.85, 1.2], [0.15, 0.4, 0.65, 0.95, 1.2], [0.15, 0.7, 1.2]]
    for k in range(2):
        b, tp, i, j = rows[k], rows[k + 1], 0, 0
        y0, y1 = 0.25 + 0.4 * k, 0.25 + 0.4 * (k + 1)
        s += r"\draw[ecol] (%.2f,%.2f) -- (%.2f,%.2f);" % (b[0], y0, tp[0], y1)
        while i < len(b) - 1 or j < len(tp) - 1:
            if j == len(tp) - 1 or (i < len(b) - 1 and b[i + 1] <= tp[j + 1]): i += 1
            else: j += 1
            s += r"\draw[ecol] (%.2f,%.2f) -- (%.2f,%.2f);" % (b[i], y0, tp[j], y1)
    for k, row in enumerate(rows):
        s += r"\draw[mcol, thick] (%.2f,%.2f) -- (%.2f,%.2f);" % (row[0], 0.25 + 0.4 * k, row[-1], 0.25 + 0.4 * k)
    s += "\n" + n(1.98, 0.65, r"sum over\\ triangulated\\ geometries", ", align=center")
    return s

def i_causet():
    v = [(0.65, 0.15), (0.35, 0.45), (0.9, 0.5), (0.6, 0.75), (1.1, 0.85), (0.3, 0.9), (0.7, 1.1)]
    s = ""
    for a, b in ((0, 1), (0, 2), (1, 3), (2, 3), (2, 4), (1, 5), (3, 6), (4, 6), (5, 6)):
        s += r"\draw[mcol] (%.2f,%.2f) -- (%.2f,%.2f);" % (v[a] + v[b])
    for q in v:
        s += r"\fill (%.2f,%.2f) circle (0.04);" % q
    s += "\n" + n(1.98, 0.85, "order + number") + n(1.98, 0.42, r"elements with a\\ causal order", ", align=center")
    return s

def i_diamond():
    s = r"\draw[mcol, thick] (0.65,0.12) -- (1.15,0.62) -- (0.65,1.12) -- (0.15,0.62) -- cycle;\fill[mcol!12] (0.65,0.12) -- (1.15,0.62) -- (0.65,1.12) -- (0.15,0.62) -- cycle;\fill[ecol] (0.15,0.62) circle (0.04) (1.15,0.62) circle (0.04);" + "\n"
    s += n(1.98, 0.85, "causal diamond") + n(1.98, 0.42, r"data on its\\ light cones", ", align=center")
    return s

def i_nullclock():
    s = r"\draw[mcol, thick] (0.25,0.2) -- (1.1,1.05);" + "\n"
    for k in range(6):
        x, y = 0.3 + 0.15 * k, 0.25 + 0.15 * k
        s += r"\draw[ecol] (%.3f,%.3f) -- (%.3f,%.3f);" % (x - 0.05, y + 0.05, x + 0.05, y - 0.05) + "\n"
    s += n(0.5, 0.75, r"$u$")
    s += n(1.95, 0.65, r"a clock made\\ of the geometry\\ of the cone", ", align=center")
    return s

def i_nullquant():
    return n(1.3, 0.84, r"{\fontsize{9}{10}\selectfont $[\hat q_j, \hat p_k] = i\hbar\, \delta_{jk}$}") + n(1.3, 0.34, r"radiative data and\\ corner variables", ", align=center")

def i_finite():
    s = ""
    for k in range(7):
        y = 0.2 + 0.13 * k
        col = "mcol" if k < 5 else "gray!40"
        s += r"\draw[%s, thick] (0.25,%.2f) -- (1.0,%.2f);" % (col, y, y) + "\n"
    s += r"\draw[ecol, dashed] (0.12,0.785) -- (1.15,0.785);" + n(1.33, 0.79, r"$\ell$")
    s += n(2.0, 0.65, r"clock $\leq \ell$:\\ finitely many\\ states (argued)", ", align=center")
    return s

def i_nullentropy():
    return n(1.3, 0.84, r"{\fontsize{9}{10}\selectfont weight $e^{-A / 4 G \hbar}$}") + n(1.3, 0.34, r"from a boost by the\\ imaginary angle $2\pi i$", ", align=center")

def i_expand():
    s = ""
    for ii in range(3):
        for jj in range(3):
            s += r"\fill[mcol] (%.2f,%.2f) circle (0.03);" % (0.15 + 0.13 * ii, 0.5 + 0.13 * jj)
            s += r"\fill[mcol] (%.2f,%.2f) circle (0.03);" % (0.65 + 0.27 * ii, 0.36 + 0.27 * jj)
    s += "\n" + n(1.98, 0.85, r"{\fontsize{9}{10}\selectfont $H = \dot a / a$}") + n(1.98, 0.42, r"scale factor $a(t)$")
    return s

def i_bigbang():
    ps = [(0.2 + 0.05 * k, 0.2 + 0.42 * math.sqrt(0.05 * k / 0.25)) for k in range(22)]
    s = r"\draw[->, gray] (0.2,0.2) -- (1.4,0.2);\draw[->, gray] (0.2,0.2) -- (0.2,1.15);\draw[ecol, thick] plot[smooth] coordinates {%s};\fill (0.2,0.2) circle (0.045);" % pts(ps) + "\n"
    s += n(1.98, 0.85, r"$a = 0$ at $t = 0$") + n(1.98, 0.42, r"infinite density\\ and curvature", ", align=center")
    return s

def i_inflation():
    ps = [(0.2 + 0.05 * k, 0.25 + 0.035 * math.exp(0.05 * k * 3.0)) for k in range(22)]
    s = r"\draw[->, gray] (0.2,0.2) -- (1.4,0.2);\draw[->, gray] (0.2,0.2) -- (0.2,1.15);\draw[pcol, thick] plot[smooth] coordinates {%s};" % pts(ps) + "\n"
    s += n(1.98, 0.85, r"{\fontsize{9}{10}\selectfont $a \propto e^{Ht}$}") + n(1.98, 0.42, r"growth by a\\ factor $10^{26}$", ", align=center")
    return s

def i_fluct():
    s = snake((0.15, 0.95), (1.25, 0.95)) + r"\draw[->, gray] (0.7,0.82) -- (0.7,0.52);" + "\n"
    for q in ((0.3, 0.3), (0.55, 0.38), (0.9, 0.27), (1.15, 0.4), (0.72, 0.2)):
        s += r"\fill[mcol] (%.2f,%.2f) circle (0.035);" % q
    s += "\n" + n(1.98, 0.65, r"quantum\\ fluctuations\\ $\to$ galaxies", ", align=center")
    return s

def i_cc():
    return n(1.3, 0.86, r"{\fontsize{9}{10}\selectfont $\Lambda = 1.1 \times 10^{-52}\ \mathrm{m^{-2}}$}") + n(1.3, 0.38, r"estimate of the energy of empty\\ space: $10^{58}$ to $10^{123}$ times larger", ", align=center, scale=0.9")

def i_qcosmo():
    ps = [(0.2 + 0.05 * k, 0.45 + 1.9 * (0.05 * k) ** 2 * (1 - (0.05 * k / 0.9) ** 2)) for k in range(22)]
    s = r"\draw[->, gray] (0.2,0.45) -- (1.4,0.45);\draw[mcol, thick] plot[smooth] coordinates {%s};" % pts(ps) + "\n"
    s += n(0.75, 0.22, r"radius $a$") + n(1.98, 0.85, r"{\fontsize{9}{10}\selectfont $\Psi(a)$}") + n(1.98, 0.42, r"wave function\\ of the universe", ", align=center")
    return s

BANDS = [
 ("1", "Theories of relativity", [
    ("1.1 Galileo and Newton", i_newton), ("1.2 Special relativity", i_flat), ("1.2 Muon experiment", i_muon),
    ("1.3 Equivalence principle", i_equiv), ("1.3 General relativity", i_curved), ("1.3 Tests", i_tests)]),
 ("2", "Spacetime and Einstein's equations", [
    ("2.1 The metric as a matrix", i_metric), ("2.2 One geometry, many matrices", i_charts), ("2.3 Curvature on a sphere", i_sphere),
    ("2.4 The equations and the action", i_einstein), ("2.5 The Newtonian limit", i_newtlimit), ("2.6 Gravitational waves", i_gw)]),
 ("3", "Superposition and the gravitational field", [
    ("3.1 The two-slit experiment", i_twoslit), ("3.2 The path integral", i_paths), ("3.3 Feynman's argument", i_feynarg),
    ("3.4 A classical metric?", i_semiclass), ("3.5 Entanglement through gravity", i_bmv), ("3.6 Gravitons are required", i_alicebob)]),
 ("4", "Gravitons and the perturbative theory", [
    ("4.1 Canonical quantization", i_osc), ("4.2 Quantum field theory", i_qft), ("4.3 The Standard Model", i_sm),
    ("4.4 The graviton", i_graviton), ("4.5 Spin-2 field in flat spacetime", i_spin2), ("4.6 Loops: high and low energies", None)]),
 ("5", "Background independence and time", [
    ("5.1 The fixed background", i_background), ("5.2 Observables", i_observables), ("5.3 Canonical quantization of GR", i_slices),
    ("5.4 The Wheeler-DeWitt equation", i_wdw), ("5.4 Problem of time", i_time), ("5.5 Interpretation", i_interp)]),
 ("6", "Black hole thermodynamics", [
    ("6.1 The horizon", i_horizon), ("6.2 The singularity and the interior", i_singularity), ("6.3 Temperature", i_temp),
    ("6.3 Entropy", i_entropy), ("6.4 Evaporation", i_evap), ("6.4 The information problem", i_page)]),
 ("7", "Cosmology and the early universe", [
    ("7.1 The expanding universe", i_expand), ("7.1 The Big Bang singularity", i_bigbang), ("7.2 Inflation", i_inflation),
    ("7.2 The density variations", i_fluct), ("7.3 The cosmological constant problem", i_cc), ("7.4 Quantum cosmology", i_qcosmo)]),
 ("8", "Holography and counting arguments", [
    ("8.1 Degrees of freedom of a region", i_dof), ("8.1 The AdS/CFT correspondence", i_ads), ("8.2 Entropy and complexity", i_complexity),
    ("8.3 The black hole interior", i_interior), ("8.4 Entanglement and connectivity", i_erepr), ("8.5 De Sitter space", i_desitter)]),
 ("9", "Checks and experiments", [
    ("9.1 Checks", lambda: i_checks([("C1", "classical limit"), ("C2", "low-energy limit"), ("C3", "black hole entropy")])),
    ("9.1 Requirements", lambda: i_checks([("R1", "conceptual structure"), ("R2", "high energies"), ("R3", "unitary evaporation"), ("R4", "the beginning")])),
    ("9.2 Experiments: done", i_cow), ("9.2 Experiments: proposed", i_proposed), ("9.2 Gamma-ray bursts", i_grb), ("9.2 Hawking radiation", i_hawkobs)]),
 ("10", "Approaches to quantum gravity", [
    ("10.1 Loop quantum gravity", i_spinnet), ("10.2 String theory", i_string), ("10.3 Causal dynamical triangulations", i_cdt),
    ("10.4 Causal sets", i_causet), ("10.5 Other approaches", i_others), ("10.6 Summary", i_status)]),
]

def i_loops_eft():
    s = snake((0.32, 0.78), (0.52, 0.78)) + r"\draw[ecol] (0.72,0.78) circle (0.2);" + "\n" + snake((0.92, 0.78), (1.12, 0.78))
    s += n(0.72, 0.36, r"$G E^2 / \hbar c^5 \sim 1$", ", scale=0.85") + n(0.72, 0.15, r"at $E_{\mathrm P}$")
    s += r"\draw[gray!60] (1.5,0.1) -- (1.5,1.25);" + "\n"
    s += n(1.98, 0.84, r"$V = -\dfrac{G m^2}{r}\, (1 + \ldots)$", ", scale=0.7") + n(1.98, 0.3, r"low energies:\\ computable", ", align=center")
    return s
BANDS[3][2][5] = (BANDS[3][2][5][0], i_loops_eft)

WIDE_ICONS = (i_tests, i_observables, i_evap, i_area, i_bmv, i_alicebob, i_wdw, i_status)

def tile_xy(b, c):
    return c * (W + GX), -(b * BH + TT + TH)

# links from a result (band, column) to a later tile where it is used
LINKS = [
    ((0, 1), (1, 0)),   # special relativity -> the metric as a matrix
    ((0, 1), (3, 1)),   # special relativity -> quantum field theory
    ((0, 4), (1, 2)),   # general relativity -> curvature
    ((1, 3), (2, 1)),   # the action -> the path integral
    ((1, 3), (6, 0)),   # Einstein's equations -> the expanding universe
    ((1, 1), (4, 1)),   # coordinates are labels -> observables
    ((1, 5), (3, 3)),   # gravitational waves -> the graviton
    ((2, 1), (3, 1)),   # path integral -> Feynman diagrams
    ((2, 4), (8, 3)),   # entanglement through gravity -> proposed experiments
    ((2, 5), (3, 3)),   # gravitons are required -> the graviton
    ((3, 0), (4, 2)),   # canonical quantization -> canonical quantization of general relativity
    ((3, 5), (8, 0)),   # loops -> checks
    ((4, 3), (6, 5)),   # the Wheeler-DeWitt equation -> quantum cosmology
    ((5, 3), (8, 0)),   # entropy -> checks
    ((5, 3), (7, 0)),   # entropy -> degrees of freedom of a region
    ((5, 5), (8, 1)),   # information problem -> requirements
    ((6, 0), (7, 5)),   # the expanding universe -> de Sitter space
    ((6, 1), (8, 1)),   # the Big Bang singularity -> requirements
    ((8, 0), (9, 5)),   # checks -> comparison of the approaches
]

def build():
    o = []
    o.append(r"\begin{tikzpicture}[x=1cm, y=1cm, >={Stealth[length=3pt, width=2.4pt]}, tn/.style={font=\fontsize{7}{8}\selectfont, inner sep=0.5pt}, every node/.style={font=\fontsize{7}{8}\selectfont}]" + "\n")
    titles = []
    o.append(r"\useasboundingbox (%.3f,%.3f) rectangle (%.3f,%.3f);" % (X0, YBOT, X1, YTOP) + "\n")
    for b, (num, title, tiles) in enumerate(BANDS):
        ytop = -b * BH
        o.append(r"\fill[gray!10, rounded corners=2pt] (%.2f,%.2f) rectangle (%.2f,%.2f);" % (-PAD, ytop - TT - TH - PADB, 6 * W + 5 * GX + PAD, ytop + 0.07) + "\n")
        titles.append(r"\node[anchor=west, font=\fontsize{7.5}{8}\bfseries\selectfont, inner sep=1pt, fill=gray!10] at (0.0,%.2f) {%s\enspace %s};" % (ytop - (0.14 if SHOW_INCOMING else TT / 2 - 0.02), num, title) + "\n")
        for c, (label, fn) in enumerate(tiles):
            x0, y0 = tile_xy(b, c)
            o.append(r"\begin{scope}[shift={(%.2f,%.2f)}]" % (x0, y0) + "\n")
            o.append(r"\fill[white, rounded corners=1.5pt] (0,0) rectangle (%.2f,%.2f);\draw[gray!70, rounded corners=1.5pt, line width=0.3pt] (0,0) rectangle (%.2f,%.2f);" % (W, TH, W, TH) + "\n")
            o.append(r"\node[anchor=north west, font=\fontsize{7}{8}\fontseries{b}\selectfont, scale=0.76, inner sep=1.8pt] at (0.02,%.2f) {\resizebox{\ifdim\width>3.88cm 3.88cm\else\width\fi}{!}{%s}};" % (TH - 0.01, label) + "\n")
            o.append(r"\begin{scope}\clip (0.02,0.02) rectangle (%.2f,%.2f);" % (W - 0.02, TH - 0.24) + "\n")
            global WIDE
            WIDE = fn in WIDE_ICONS
            o.append(r"\begin{scope}[shift={(%.2f,%.2f)}]" % (0.25 if WIDE else 0.0, 0.0 if SHOW_INCOMING else 0.11) + "\n" + fn() + r"\end{scope}" + "\n")
            WIDE = False
            o.append(r"\end{scope}\end{scope}" + "\n")
            if c > 0:
                o.append(r"\draw[->, gray!70, line width=0.4pt] (%.2f,%.2f) -- (%.2f,%.2f);" % (x0 - GX + 0.04, y0 + TH / 2, x0 - 0.04, y0 + TH / 2) + "\n")
    # stubs: a short arrow below a tile names where its result is used, a short arrow above a tile names its sources
    def num(bc):
        return BANDS[bc[0]][2][bc[1]][0].split()[0]
    outs, incs = {}, {}
    for s_, t_ in LINKS:
        outs.setdefault(s_, []).append(t_)
        incs.setdefault(t_, []).append(s_)
    ST = r"\draw[black!70, line width=0.4pt%s] %s;" + "\n"
    LB = r"\node[font=\fontsize{7}{8}\fontseries{b}\selectfont, scale=0.68, text=black!80, inner sep=0pt] at (%.3f,%.3f) {%s};" + "\n"
    for bc, targets in outs.items():
        targets = sorted(targets)      # left to right in the order of the sections
        x0, y0 = tile_xy(*bc)
        x, k = x0 + W / 2, len(targets)
        xs = [x + (i - (k - 1) / 2) * 0.58 for i in range(k)]
        if k == 1:
            o.append(ST % (", ->", "(%.3f,%.3f) -- (%.3f,%.3f)" % (x, y0, x, y0 - 0.19)))
        else:
            o.append(ST % ("", "(%.3f,%.3f) -- (%.3f,%.3f) (%.3f,%.3f) -- (%.3f,%.3f)" % (x, y0, x, y0 - 0.07, xs[0], y0 - 0.07, xs[-1], y0 - 0.07)))
            for xi in xs:
                o.append(ST % (", ->", "(%.3f,%.3f) -- (%.3f,%.3f)" % (xi, y0 - 0.07, xi, y0 - 0.19)))
        for xi, tg in zip(xs, targets):
            o.append(LB % (xi, y0 - 0.262, num(tg)))
    for bc, sources in (incs.items() if SHOW_INCOMING else []):
        sources = sorted(sources)
        x0, y0 = tile_xy(*bc)
        x, yt, k = x0 + W / 2, y0 + TH, len(sources)
        xs = [x + (i - (k - 1) / 2) * 0.58 for i in range(k)]
        if k == 1:
            o.append(ST % (", ->", "(%.3f,%.3f) -- (%.3f,%.3f)" % (x, yt + 0.19, x, yt)))
        else:
            for xi in xs:
                o.append(ST % ("", "(%.3f,%.3f) -- (%.3f,%.3f)" % (xi, yt + 0.19, xi, yt + 0.11)))
            o.append(ST % ("", "(%.3f,%.3f) -- (%.3f,%.3f)" % (xs[0], yt + 0.11, xs[-1], yt + 0.11)))
            o.append(ST % (", ->", "(%.3f,%.3f) -- (%.3f,%.3f)" % (x, yt + 0.11, x, yt)))
        for xi, sr in zip(xs, sources):
            o.append(LB % (xi, yt + 0.295, num(sr)))
    o.append("".join(titles))
    o.append(r"\end{tikzpicture}")
    return "".join(o)


X0, X1 = -PAD, 6 * W + 5 * GX + PAD
YTOP, YBOT = 0.07, -((len(BANDS) - 1) * BH + TT + TH + PADB)

def link_rects():
    """(hyperref destination, web anchor, title, x, y, width, height) of every clickable area, in picture units."""
    r = []
    for b, (num, title, tiles) in enumerate(BANDS):
        r.append(("section." + num, "sec-" + num, num + " " + title, 0.0, -b * BH - TT + 0.02 if not SHOW_INCOMING else -b * BH - 0.3, 6.5, 0.32))
        for c, (label, fn) in enumerate(tiles):
            x0, y0 = tile_xy(b, c)
            sn = label.split()[0]
            r.append(("subsection." + sn, "sec-" + sn.replace(".", "-"), label, x0, y0, W, TH))
    return r

def load_detailed():
    """Replaces the picture of every tile for which atlas_detailed/band*.py defines a more detailed one."""
    import glob, importlib.util, sys
    here = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, os.path.join(here, "atlas_detailed"))
    k = 0
    for f in sorted(glob.glob(os.path.join(here, "atlas_detailed", "band*.py"))):
        spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f)
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        for c, fn in mod.TILES.items():
            BANDS[mod.BAND - 1][2][c] = (BANDS[mod.BAND - 1][2][c][0], fn)    # a new function is not in WIDE_ICONS: no shift
            k += 1
    return k


def write_outputs():
    import json
    here = os.path.dirname(os.path.abspath(__file__))
    pic = build()
    unit = 1.0 / (X1 - X0)
    tex = ["% generated by tools/make_atlas.py; do not edit by hand\n",
           r"\ifdefined\atlasunit\else\newlength{\atlasunit}\fi\setlength{\atlasunit}{%.7f\textwidth}" % unit + "%\n",
           r"\noindent\makebox[0pt][l]{\resizebox{\textwidth}{!}{%" + "\n", pic, "}}%\n",
           "% a second picture of the same size on top, with one link per box (links must not be scaled)\n",
           r"\begin{tikzpicture}[x=\atlasunit, y=\atlasunit]" + "\n",
           r"\useasboundingbox (%.3f,%.3f) rectangle (%.3f,%.3f);" % (X0, YBOT, X1, YTOP) + "\n"]
    for dest, anchor, title, x, y, w, h in link_rects():
        tex.append(r"\node[anchor=south west, inner sep=0pt, outer sep=0pt] at (%.3f,%.3f) {\hyperlink{%s}{\rule{0pt}{%.3f\atlasunit}\hspace{%.3f\atlasunit}}};" % (x, y, dest, h, w) + "\n")
    tex.append(r"\end{tikzpicture}" + "\n")
    with open(os.path.join(here, "..", "atlas.tex"), "w") as f:
        f.write("".join(tex))
    with open(os.path.join(here, "..", "atlas_web.tex"), "w") as f:
        f.write(pic + "\n")
    bd = 2 / 72.27 * 2.54      # border of the standalone figure of the web build, in cm
    tw, th = X1 - X0 + 2 * bd, YTOP - YBOT + 2 * bd
    areas = [{"href": "#" + a, "title": tl.replace("\\enspace", " "), "left": 100 * (x - X0 + bd) / tw, "top": 100 * (YTOP - (y + h) + bd) / th,
              "width": 100 * w / tw, "height": 100 * h / th} for d, a, tl, x, y, w, h in link_rects()]
    with open(os.path.join(here, "..", "atlas_web.json"), "w") as f:
        json.dump({"areas": areas}, f, indent=1)


if __name__ == "__main__":
    import sys
    # the detailed pictures are used unless --simple is given
    k = 0 if "--simple" in sys.argv else load_detailed()
    write_outputs()
    print("atlas written, %d of 60 pictures detailed" % k)
