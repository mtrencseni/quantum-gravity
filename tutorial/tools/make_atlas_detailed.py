#!/usr/bin/env python3
"""A version of the Atlas with the same layout and sizes and with more detailed pictures.

    python3 make_atlas_detailed.py [--out DIR] [--band K] [--dpi N]

Takes the layout, the titles and the arrows from make_atlas.py and replaces the picture of every tile for which
atlas_detailed/band*.py defines one.  Each of those files has BAND (1 to 10) and TILES, a dict from the column
(0 to 5) to a function that returns TikZ code (see atlas_detailed/common.py for the coordinates).  Writes
atlas_detailed.pdf (the whole page) into DIR (default: the tutorial folder), and with --band K also band_K.png,
an enlarged picture of that band."""
import glob, importlib.util, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "atlas_detailed"))
import make_atlas as m

args = sys.argv[1:]
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
OUT = os.path.abspath(opt("--out", os.path.join(HERE, "..")))
BAND = int(opt("--band", "0"))
DPI = int(opt("--dpi", "330"))

replaced = m.load_detailed()

PREAMBLE = r"""\documentclass[border=2pt]{standalone}
\usepackage{amsmath,amssymb}
\usepackage{tikz}
\usepackage[T1]{fontenc}
\usepackage{lmodern}
\usetikzlibrary{positioning,arrows.meta,decorations.pathmorphing,calc}
\definecolor{ecol}{HTML}{D55E00}\definecolor{mcol}{HTML}{0072B2}\definecolor{pcol}{HTML}{009E73}\definecolor{scol}{HTML}{CC3DA4}
\definecolor{tcol}{HTML}{E8853A}\definecolor{ccol}{HTML}{8DB3D9}\definecolor{gcol}{HTML}{DDDDDD}
\newcommand{\lP}{\ell_{\mathrm P}}\newcommand{\EP}{E_{\mathrm P}}\newcommand{\mP}{m_{\mathrm P}}\newcommand{\kB}{k_{\mathrm B}}
\newcommand{\dd}{\mathrm{d}}\newcommand{\Msun}{M_\odot}\newcommand{\ket}[1]{|#1\rangle}\newcommand{\cH}{\mathcal{H}}
\begin{document}
"""
os.makedirs(os.path.join(OUT, "_build"), exist_ok=True)
tex = os.path.join(OUT, "_build", "atlas_detailed.tex")
with open(tex, "w") as f:
    f.write(PREAMBLE + m.build() + "\n\\end{document}\n")
r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", "-output-directory", os.path.join(OUT, "_build"), tex], capture_output=True, text=True)
if r.returncode != 0:
    log = r.stdout.split("\n")
    i = next((k for k, l in enumerate(log) if l.startswith("!")), len(log) - 15)
    print("LaTeX error:\n" + "\n".join(log[i:i + 14])); sys.exit(1)
pdf = os.path.join(OUT, "atlas_detailed.pdf")
os.replace(os.path.join(OUT, "_build", "atlas_detailed.pdf"), pdf)
print("wrote %s (%d of 60 pictures replaced)" % (pdf, replaced))
if BAND:
    cm = DPI / 2.54; bd = 2 / 72.27 * 2.54
    b = BAND - 1
    y0, y1 = -b * m.BH + 0.07, -(b * m.BH + m.TT + m.TH + m.PADB)
    x = 0; y = round((m.YTOP - y0 + bd) * cm) - 4
    w = round((m.X1 - m.X0 + 2 * bd) * cm); h = round((y0 - y1) * cm) + 8
    png = os.path.join(OUT, "band_%d" % BAND)
    subprocess.run(["pdftoppm", "-r", str(DPI), "-x", str(x), "-y", str(max(0, y)), "-W", str(w), "-H", str(h), "-png", "-singlefile", pdf, png], check=True)
    print("wrote %s.png (%d x %d px)" % (png, w, h))
