# Quantizing Gravity

**From Newton, Einstein and Feynman to Modern Approaches**

A tutorial on what is known about a quantum theory of gravity, written for physicists who do not
work on gravity and for computer scientists with a good mathematical background.

**[Read it online](https://relativity.trencseni.com)** · **[PDF](tutorial/tutorial.pdf)** · **[Toy models](https://relativity.trencseni.com)**

---

Fundamental physics today is described by two different kinds of theories. General relativity
describes gravity: spacetime has a geometry, matter changes this geometry, and bodies in free fall
follow the straightest available paths in it. Quantum theory describes matter and the other three
forces: a system does not have one definite configuration, but an amplitude for each possible
configuration. The two do not fit together. In general relativity the geometry has one definite
configuration, and it is determined by the matter. In quantum theory an atom can be in a
superposition of two positions. What, then, is the geometry when the matter that produces a
gravitational field is in a superposition? Neither theory answers this.

A quantized general relativity would be a theory in which the geometry of spacetime has a quantum
state. No complete and accepted theory of this kind exists. The tutorial explains what is known
without one: the arguments for it, the results that it has to reproduce, and the main proposals.
It assumes linear algebra, calculus, special relativity and some familiarity with quantum states,
and it does not assume general relativity or quantum field theory. Every equation is followed by an
explanation of its symbols, and most by a worked example.

## Contents

| | Section | |
|---|---|---|
| 1 | Theories of relativity | from Galileo and Newton to Einstein |
| 2 | Spacetime and Einstein's equations | the metric, curvature, the action, gravitational waves |
| 3 | Superposition and the gravitational field | Feynman's argument and the proposed experiments |
| 4 | Gravitons and the perturbative theory | why the standard method of quantization fails |
| 5 | Background independence and time | observables, constraints, the Wheeler-DeWitt equation |
| 6 | Black hole thermodynamics | temperature, entropy, evaporation, information |
| 7 | Cosmology and the early universe | inflation, the cosmological constant problem |
| 8 | Holography and counting arguments | the area bound, complexity, ER = EPR |
| 9 | Checks and experiments | what any theory has to reproduce, and what has been measured |
| 10 | Approaches to quantum gravity | loop quantum gravity, string theory, causal dynamical triangulations, causal sets |

## Figures

The tutorial has about 100 figures. Four of them:

<table>
<tr>
<td width="50%"><img src="docs/figure-curvature.png" alt="Triangles on a plane and on a sphere"><br><sub><b>Curvature.</b> On a plane the angles of a triangle add up to 180°. On a sphere they add up to more.</sub></td>
<td width="50%"><img src="docs/figure-two-slits.png" alt="The two-slit experiment"><br><sub><b>Two slits.</b> With both slits open, the pattern on the screen is not the sum of the two patterns with one slit open.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/figure-horizon.png" alt="Light cones near and inside the horizon of a black hole"><br><sub><b>Horizon of a black hole.</b> The light cones tilt toward smaller r, and inside the horizon every path leads to r = 0.</sub></td>
<td width="50%"><img src="docs/figure-pair.png" alt="Two black holes created as a pair, connected by a bridge"><br><sub><b>ER = EPR.</b> Two black holes created as a pair in a magnetic field, connected by a bridge between their interiors.</sub></td>
</tr>
</table>

## Toy models

The [website](https://relativity.trencseni.com) has the text together with more than 30 interactive
toy models, one for each of the main examples. Four of them:

<p><a href="https://relativity.trencseni.com/curvature/"><img src="docs/toy-curvature.png" alt="Curvature of surfaces" width="100%"></a><br><sub><b><a href="https://relativity.trencseni.com/curvature/">Curvature of surfaces</a>.</b> The metric, the Christoffel symbols and the curvature at any point of a surface, in several coordinate systems.</sub></p>

<p><a href="https://relativity.trencseni.com/pathsum/"><img src="docs/toy-pathsum.png" alt="Sum over paths" width="100%"></a><br><sub><b><a href="https://relativity.trencseni.com/pathsum/">Sum over paths</a>.</b> Every path has an arrow. The arrows of the paths near the classical path add, and the others cancel.</sub></p>

<p><a href="https://relativity.trencseni.com/oscillator/"><img src="docs/toy-oscillator.png" alt="Quantum oscillator" width="100%"></a><br><sub><b><a href="https://relativity.trencseni.com/oscillator/">Quantum oscillator</a>.</b> From single quanta to a classical oscillation: energy levels, and a wave with many quanta.</sub></p>

<p><a href="https://relativity.trencseni.com/bridge/"><img src="docs/toy-bridge.png" alt="Einstein-Rosen bridge" width="100%"></a><br><sub><b><a href="https://relativity.trencseni.com/bridge/">Einstein-Rosen bridge</a>.</b> The tube between two exterior regions, from its widest moment to the singularity.</sub></p>

## What is in this repository

| Path | Contents |
|---|---|
| `tutorial/` | LaTeX source of the tutorial (`tutorial.tex`, `part1.tex` to `part3.tex`, `refs.tex`) and the built `tutorial.pdf` |
| `tutorial/tools/` | generator of the one-page atlas |
| `webapp/site/` | the website: the text as a web page, and one folder for each toy model |
| `webapp/tools/` | converter from LaTeX to the web page, tests and screenshot tools |
| `Makefile` | `make tutorial` builds the PDF, `make web` builds the PDF and the web page |

## Building

The PDF needs a TeX Live installation with `latexmk`:

```sh
make tutorial     # writes tutorial/tutorial.pdf
make web          # also regenerates webapp/site/index.html and the figures
```

The website is static. To look at it locally:

```sh
cd webapp/site && python3 -m http.server 8110
```

The toy models are plain JavaScript modules without a build step. Their numerical checks run with
Node:

```sh
cd webapp
node tools/test_twocones.mjs      # and the other tools/test_*.mjs
```

Some of the checks, and the screenshot tools, drive a browser and need `npm install` in
`webapp/tools/` and the local server above.
