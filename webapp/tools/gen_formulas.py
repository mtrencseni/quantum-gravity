#!/usr/bin/env python3
"""Generate the closed formulas shown in the curvature app, and numeric fixtures.

For every (surface, coordinate chart) pair the embedding X(x1, x2) in R^3 is given.
From it sympy computes the induced metric, and then everything else from the metric
alone, following Section 2.3 of the tutorial:

    Gamma^a_bc = 1/2 g^ad (d_b g_dc + d_c g_db - d_d g_bc)
    R^a_bcd    = d_c Gamma^a_db - d_d Gamma^a_cb + Gamma^a_ce Gamma^e_db - Gamma^a_de Gamma^e_cb
    R          = g^bd R^a_bad,     K = R / 2

Outputs:
    site/curvature/formulas.json   LaTeX strings for the app
    tools/fixtures.json            numeric values at sample points, for test_geom.mjs

Run:  tools/.venv/bin/python tools/gen_formulas.py
"""
import json
import os
import re
import sympy as sp

HERE = os.path.dirname(os.path.abspath(__file__))

r0, a, b, c, k, al = sp.symbols("r_0 a b c k alpha", positive=True)
x, y, z, u, v, s = sp.symbols("x y z u v s", real=True)
r = sp.symbols("r", positive=True)
th, ph = sp.symbols("theta phi", real=True)


def simp(e):
    """Simplify; where the result still has trigonometric functions, also try expanding them."""
    r = sp.simplify(e)
    if r.has(sp.sin, sp.cos, sp.tan):
        r2 = sp.simplify(sp.expand_trig(r))
        if sp.count_ops(r2) < sp.count_ops(r):
            r = r2
    try:
        r3 = sp.factor(r)
        if sp.count_ops(r3) < sp.count_ops(r):
            r = r3
    except Exception:
        pass
    return r


RAW = False  # True: skip simplification (used for the egg, whose formulas are hand-written)


def numeq(got, want, syms):
    """Compare two expressions numerically at a few random points."""
    import random
    rnd = random.Random(1)
    for _ in range(6):
        sub = {s_: rnd.uniform(0.2, 0.9) for s_ in syms}
        a_, b_ = complex(sp.N(sp.sympify(got).subs(sub))), complex(sp.N(sp.sympify(want).subs(sub)))
        assert abs(a_ - b_) <= 1e-9 * (1 + abs(b_)), (got, want, sub, a_, b_)


def geometry(X, q):
    """All quantities from the embedding X (3 expressions) in coordinates q (2 symbols)."""
    X = sp.Matrix(X)
    J = X.jacobian(q)
    g = (J.T * J).applyfunc(simp)
    return from_metric(g, q)


def from_metric(g, q):
    simp = (lambda e: e) if RAW else globals()["simp"]
    ginv = g.inv().applyfunc(simp)
    n = 2
    Gam = [[[simp(sum(ginv[i, d] * (sp.diff(g[d, l], q[j]) + sp.diff(g[d, j], q[l]) - sp.diff(g[j, l], q[d]))
                             for d in range(n)) / 2) for l in range(n)] for j in range(n)] for i in range(n)]

    def riem(i, j, l, m):  # R^i_{j l m}
        e = sp.diff(Gam[i][m][j], q[l]) - sp.diff(Gam[i][l][j], q[m])
        e += sum(Gam[i][l][d] * Gam[d][m][j] - Gam[i][m][d] * Gam[d][l][j] for d in range(n))
        return e

    R1212 = simp(riem(0, 1, 0, 1))
    ricci = sp.Matrix(n, n, lambda j, m: sum(riem(i, j, i, m) for i in range(n)))
    R = simp(sum(ginv[j, m] * ricci[j, m] for j in range(n) for m in range(n)))
    K = simp(R / 2)
    # in two dimensions R^1_212 = K g_22; check it
    if not RAW:
        assert simp(R1212 - K * g[1, 1]) == 0, (R1212, K, g)
    return dict(g=g, ginv=ginv, Gam=Gam, R1212=R1212, R=R, K=K)


def tex(e):
    t = sp.latex(e)
    # \cos^{2}{\left(\theta \right)} -> \cos^{2}\theta   (single-symbol arguments only)
    t = re.sub(r"\\(sin|cos|tan)(\^\{[^{}]*\})?\{\\left\(\s*(\\?[A-Za-z]+(?:_\{?[0-9A-Za-z]+\}?)?)\s*\\right\)\}", r"\\\1\2 \3", t)
    return t


def mat(M):
    rows = [" & ".join(tex(M[i, j]) for j in range(M.shape[1])) for i in range(M.shape[0])]
    return r"\begin{pmatrix}" + r" \\[4pt] ".join(rows) + r"\end{pmatrix}"


def entry(q, names, embed_tex, G, defs=None, override=None):
    n1, n2 = names
    gam = [sp.Matrix(2, 2, lambda j, l: G["Gam"][i][j][l]) for i in range(2)]
    e = dict(
        coords=[n1, n2],
        embed=embed_tex,
        g=mat(G["g"]),
        ginv=mat(G["ginv"]),
        gam1=mat(gam[0]),
        gam2=mat(gam[1]),
        riem=tex(G["R1212"]),
        R=tex(G["R"]),
        K=tex(G["K"]),
    )
    if defs:
        e["defs"] = defs
    if override:
        e.update(override)
    return e


out = {}
fixtures = []
import sys


def sample(key, q, G, params, points):
    print("done", key, file=sys.stderr, flush=True)
    """Numeric values of g, Gamma, K at sample points (for the JavaScript test)."""
    for pt in points:
        sub = dict(params)
        sub.update({q[0]: pt[0], q[1]: pt[1]})
        f = lambda e: float(sp.N(e.subs(sub)))
        fixtures.append(dict(
            key=key,
            params={str(kk): float(vv) for kk, vv in params.items()},
            x=[float(pt[0]), float(pt[1])],
            g=[f(G["g"][0, 0]), f(G["g"][0, 1]), f(G["g"][1, 1])],
            gam=[[[f(G["Gam"][i][j][l]) for l in range(2)] for j in range(2)] for i in range(2)],
            K=f(G["K"]),
        ))


# ---------------- plane ----------------
G = geometry([x, y, 0], [x, y])
out["plane:cart"] = entry([x, y], ["x", "y"], r"\mathbf X = (x,\; y,\; 0)", G)
sample("plane:cart", [x, y], G, {}, [(0.3, -0.7)])

G = geometry([r * sp.cos(th), r * sp.sin(th), 0], [r, th])
out["plane:polar"] = entry([r, th], ["r", r"\theta"], r"\mathbf X = (r\cos\theta,\; r\sin\theta,\; 0)", G)
sample("plane:polar", [r, th], G, {}, [(1.2, 0.5)])

G = geometry([u + v / 2, v * sp.sqrt(3) / 2, 0], [u, v])
out["plane:oblique"] = entry([u, v], ["u", "v"], r"\mathbf X = \bigl(u + \tfrac12 v,\; \tfrac{\sqrt3}{2} v,\; 0\bigr)", G)
sample("plane:oblique", [u, v], G, {}, [(0.4, 0.9)])

# ---------------- sphere ----------------
G = geometry([r0 * sp.cos(th) * sp.cos(ph), r0 * sp.cos(th) * sp.sin(ph), r0 * sp.sin(th)], [th, ph])
out["sphere:latlong"] = entry([th, ph], [r"\theta", r"\varphi"],
                              r"\mathbf X = r_0(\cos\theta\cos\varphi,\; \cos\theta\sin\varphi,\; \sin\theta)", G)
sample("sphere:latlong", [th, ph], G, {r0: 1.3}, [(0.6, 1.0), (-1.1, 2.0)])

den = 1 + u**2 + v**2
G = geometry([r0 * 2 * u / den, r0 * 2 * v / den, r0 * (u**2 + v**2 - 1) / den], [u, v])
out["sphere:stereo"] = entry([u, v], ["u", "v"],
                             r"\mathbf X = \frac{r_0}{1+u^2+v^2}\,\bigl(2u,\; 2v,\; u^2+v^2-1\bigr)", G)
sample("sphere:stereo", [u, v], G, {r0: 1.3}, [(0.5, -0.8), (1.5, 2.0)])

# ---------------- egg (surface of revolution, generic profile) ----------------
# Profile: distance from the axis rho and height zeta, as functions of the first coordinate.
# The displayed formulas are written with rho and zeta.  They are compared numerically, at
# random points, with the values computed from the explicit metric by the general procedure
# (sympy does not finish the symbolic comparison in reasonable time).
rho_th = r0 * (1 - k * sp.sin(th)) * sp.cos(th)
zeta_th = c * r0 * sp.sin(th)
RAW = True
G = from_metric(sp.Matrix([[sp.diff(rho_th, th)**2 + sp.diff(zeta_th, th)**2, 0], [0, rho_th**2]]), [th, ph])
rp, rpp = sp.diff(rho_th, th), sp.diff(rho_th, th, 2)
zp, zpp = sp.diff(zeta_th, th), sp.diff(zeta_th, th, 2)
W = rp**2 + zp**2
checks = [
    (G["g"][0, 0], W), (G["g"][1, 1], rho_th**2), (G["g"][0, 1], 0),
    (G["Gam"][0][0][0], (rp * rpp + zp * zpp) / W), (G["Gam"][0][1][1], -rho_th * rp / W),
    (G["Gam"][1][0][1], rp / rho_th), (G["Gam"][0][0][1], 0), (G["Gam"][1][0][0], 0), (G["Gam"][1][1][1], 0),
    (G["K"], zp * (rp * zpp - rpp * zp) / (rho_th * W**2)),
]
for got, want in checks:
    numeq(got, want, [th, ph, r0, c, k])
P = r"\rho'^2+\zeta'^2"
out["egg:latlong"] = dict(
    coords=[r"\theta", r"\varphi"],
    embed=r"\mathbf X = (\rho\cos\varphi,\; \rho\sin\varphi,\; \zeta)",
    defs=r"\rho(\theta) = r_0(1-k\sin\theta)\cos\theta,\qquad \zeta(\theta) = c\,r_0\sin\theta",
    g=r"\begin{pmatrix}%s & 0 \\[4pt] 0 & \rho^2\end{pmatrix}" % P,
    ginv=r"\begin{pmatrix}\dfrac{1}{%s} & 0 \\[8pt] 0 & \dfrac{1}{\rho^2}\end{pmatrix}" % P,
    gam1=r"\begin{pmatrix}\dfrac{\rho'\rho''+\zeta'\zeta''}{%s} & 0 \\[8pt] 0 & -\dfrac{\rho\rho'}{%s}\end{pmatrix}" % (P, P),
    gam2=r"\begin{pmatrix}0 & \dfrac{\rho'}{\rho} \\[8pt] \dfrac{\rho'}{\rho} & 0\end{pmatrix}",
    riem=r"\frac{\rho\,\zeta'(\rho'\zeta''-\rho''\zeta')}{(%s)^2}" % P,
    R=r"\frac{2\,\zeta'(\rho'\zeta''-\rho''\zeta')}{\rho\,(%s)^2}" % P,
    K=r"\frac{\zeta'(\rho'\zeta''-\rho''\zeta')}{\rho\,(%s)^2}" % P,
    prime=r"\text{A prime is a derivative with respect to }\theta.",
)
sample("egg:latlong", [th, ph], G, {r0: 1.0, c: 1.3, k: 0.2}, [(0.4, 0.3), (-0.9, 1.0)])

# same surface, height z along the axis as the first coordinate
sn = z / (c * r0)
rho_z = r0 * (1 - k * sn) * sp.sqrt(1 - sn**2)
G = from_metric(sp.Matrix([[1 + sp.diff(rho_z, z)**2, 0], [0, rho_z**2]]), [z, ph])
rp, rpp = sp.diff(rho_z, z), sp.diff(rho_z, z, 2)
W = 1 + rp**2
checks = [
    (G["Gam"][0][0][0], rp * rpp / W), (G["Gam"][0][1][1], -rho_z * rp / W), (G["Gam"][1][0][1], rp / rho_z),
    (G["K"], -rpp / (rho_z * W**2)),
]
for got, want in checks:
    numeq(got, want, [z, ph, r0, c, k])
RAW = False
P = r"1+\rho'^2"
out["egg:zphi"] = dict(
    coords=["z", r"\varphi"],
    embed=r"\mathbf X = (\rho\cos\varphi,\; \rho\sin\varphi,\; z)",
    defs=r"\rho(z) = r_0\Bigl(1-\frac{k z}{c\,r_0}\Bigr)\sqrt{1-\frac{z^2}{c^2r_0^2}}",
    g=r"\begin{pmatrix}%s & 0 \\[4pt] 0 & \rho^2\end{pmatrix}" % P,
    ginv=r"\begin{pmatrix}\dfrac{1}{%s} & 0 \\[8pt] 0 & \dfrac{1}{\rho^2}\end{pmatrix}" % P,
    gam1=r"\begin{pmatrix}\dfrac{\rho'\rho''}{%s} & 0 \\[8pt] 0 & -\dfrac{\rho\rho'}{%s}\end{pmatrix}" % (P, P),
    gam2=r"\begin{pmatrix}0 & \dfrac{\rho'}{\rho} \\[8pt] \dfrac{\rho'}{\rho} & 0\end{pmatrix}",
    riem=r"-\frac{\rho\,\rho''}{(%s)^2}" % P,
    R=r"-\frac{2\rho''}{\rho\,(%s)^2}" % P,
    K=r"-\frac{\rho''}{\rho\,(%s)^2}" % P,
    prime=r"\text{A prime is a derivative with respect to }z.",
)
sample("egg:zphi", [z, ph], G, {r0: 1.0, c: 1.3, k: 0.2}, [(0.5, 0.3), (-0.8, 1.0)])

# ---------------- cylinder ----------------
G = geometry([r0 * sp.cos(ph), r0 * sp.sin(ph), z], [ph, z])
out["cylinder:phiz"] = entry([ph, z], [r"\varphi", "z"], r"\mathbf X = (r_0\cos\varphi,\; r_0\sin\varphi,\; z)", G)
sample("cylinder:phiz", [ph, z], G, {r0: 0.9}, [(0.7, 0.4)])

G = geometry([r0 * sp.cos(s / r0), r0 * sp.sin(s / r0), z], [s, z])
out["cylinder:unrolled"] = entry([s, z], ["s", "z"], r"\mathbf X = \bigl(r_0\cos\tfrac{s}{r_0},\; r_0\sin\tfrac{s}{r_0},\; z\bigr)", G)
sample("cylinder:unrolled", [s, z], G, {r0: 0.9}, [(0.7, 0.4)])

# ---------------- cone ----------------
sp_s = sp.symbols("s", positive=True)
G = geometry([sp_s * sp.sin(al) * sp.cos(ph), sp_s * sp.sin(al) * sp.sin(ph), -sp_s * sp.cos(al)], [sp_s, ph])
out["cone:sphi"] = entry([sp_s, ph], ["s", r"\varphi"],
                         r"\mathbf X = (s\sin\alpha\cos\varphi,\; s\sin\alpha\sin\varphi,\; -s\cos\alpha)", G)
sample("cone:sphi", [sp_s, ph], G, {al: 0.6}, [(1.4, 0.8)])

# unrolled: x = s cos(phi sin alpha), y = s sin(phi sin alpha).  Metric by transforming g.
psi = sp.atan2(y, x)
S = sp.sqrt(x**2 + y**2)
Jc = sp.Matrix([S, psi / sp.sin(al)]).jacobian([x, y])
gs = sp.Matrix([[1, 0], [0, S**2 * sp.sin(al)**2]])
gxy = (Jc.T * gs * Jc).applyfunc(sp.simplify)
G = from_metric(gxy, [x, y])
out["cone:unrolled"] = entry([x, y], ["x", "y"],
                             r"s = \sqrt{x^2+y^2},\qquad \varphi = \frac{1}{\sin\alpha}\arctan\frac{y}{x}", G)
sample("cone:unrolled", [x, y], G, {al: 0.6}, [(1.0, 0.5)])

# ---------------- saddle ----------------
G = geometry([x, y, (x**2 - y**2) / (2 * a)], [x, y])
out["saddle:cart"] = entry([x, y], ["x", "y"], r"\mathbf X = \Bigl(x,\; y,\; \frac{x^2-y^2}{2a}\Bigr)", G)
sample("saddle:cart", [x, y], G, {a: 1.2}, [(0.5, -0.8), (0.0, 0.0)])

G = geometry([(u + v) / sp.sqrt(2), (u - v) / sp.sqrt(2), u * v / a], [u, v])
out["saddle:diag"] = entry([u, v], ["u", "v"], r"\mathbf X = \Bigl(\frac{u+v}{\sqrt2},\; \frac{u-v}{\sqrt2},\; \frac{uv}{a}\Bigr)", G)
sample("saddle:diag", [u, v], G, {a: 1.2}, [(0.9, 0.4)])

# ---------------- torus ----------------
G = geometry([(a + b * sp.cos(v)) * sp.cos(u), (a + b * sp.cos(v)) * sp.sin(u), b * sp.sin(v)], [u, v])
out["torus:uv"] = entry([u, v], ["u", "v"],
                        r"\mathbf X = \bigl((a+b\cos v)\cos u,\; (a+b\cos v)\sin u,\; b\sin v\bigr)", G)
sample("torus:uv", [u, v], G, {a: 1.2, b: 0.5}, [(0.7, 0.4), (2.0, 2.6)])

with open(os.path.join(HERE, "..", "site", "curvature", "formulas.json"), "w") as f:
    json.dump(out, f, indent=1)
with open(os.path.join(HERE, "fixtures.json"), "w") as f:
    json.dump(fixtures, f, indent=1)

for key, e in out.items():
    print("==", key)
    for kk in ("g", "ginv", "gam1", "gam2", "riem", "R", "K"):
        print("  %-5s %s" % (kk, e[kk]))
