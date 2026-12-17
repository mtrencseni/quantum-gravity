"""Helpers for the detailed icons of the Atlas.  Every icon is a function that returns TikZ code (a string).

Coordinates inside a tile, in cm: x from 0 to 3.10 (left to right), y from -0.09 to 1.39 (bottom to top).
Everything outside this box is clipped.  Keep a margin: draw inside x in [0.08, 3.02], y in [-0.03, 1.33].
The title of the tile is printed above this area by the generator and is not part of the icon.
Colors: mcol (blue), ecol (orange), pcol (green), scol (magenta), gray, black.  The page is printed at about
60% of these sizes, so no text smaller than t(..., scale=0.8) and no line thinner than 0.2pt."""


def t(x, y, txt, scale=1.0, extra=""):
    """Text centered at (x, y); 'extra' is appended to the node options, e.g. ', anchor=west' or ', align=center, mcol'."""
    return r"\node[tn, scale=%.3f%s] at (%.3f,%.3f) {%s};" % (0.72 * scale, extra, x, y, txt) + "\n"


def pts(ps):
    """A list of points as TikZ coordinates joined by spaces; use ' -- '.join(...) yourself for a path."""
    return " ".join("(%.3f,%.3f)" % p for p in ps)


def path(ps, opts="", closed=False):
    """A polyline through the points."""
    return r"\draw[%s] %s%s;" % (opts, " -- ".join("(%.3f,%.3f)" % p for p in ps), " -- cycle" if closed else "") + "\n"


def snake(a, b, col="ecol", extra=""):
    """A wavy line from a to b (a photon or a graviton)."""
    return r"\draw[%s, decorate, decoration={snake, amplitude=0.6pt, segment length=3.2pt}%s] (%.3f,%.3f) -- (%.3f,%.3f);" % (col, extra, a[0], a[1], b[0], b[1]) + "\n"
