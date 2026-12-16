// Potential app: density profile of a sphere, its Newtonian potential and the acceleration of free fall.
// Units: G = M = R = 1.  The density is shown in units of the mean density 3M/(4 pi R^3).
Shell.init({ root: "../", active: "potential", title: "Potential of a sphere", subtitle: "the density of a spherical body determines its potential and the acceleration of free fall" });

const $ = (id) => document.getElementById(id);

// ----------------------------------------------------------------------------- physics
const NPER = 2000;            // grid cells per R
const RMAX = 3;               // the plots end at r = 3R
const N = NPER * RMAX;        // number of cells; node i is at r = i / NPER
const DR = 1 / NPER;

// Each profile gives the density (any normalization) at a radius r < R.  Parameter values are multiples of 0.01,
// so the layer boundaries are grid nodes and a cell midpoint is never on a boundary.
const PROFILES = {
  constant: {
    name: "Constant density", params: [],
    rho: () => 1,
    note: "The case of the tutorial: the same density ρ₀ everywhere inside the sphere.",
  },
  center: {
    name: "Denser toward the center",
    params: [{ id: "k", label: "Decrease k", min: 0, max: 1, step: 0.01, value: 0.8 }],
    rho: (r, p) => 1 - p.k * r * r,
    note: "The density is proportional to 1 − k (r/R)². For k = 0 it is constant. For k = 1 it decreases to zero at the surface.",
  },
  core: {
    name: "Core and mantle",
    params: [
      { id: "a", label: "Core radius / R", min: 0.1, max: 0.9, step: 0.01, value: 0.55 },
      { id: "q", label: "Core / mantle density", min: 1, max: 8, step: 0.1, value: 2.5 },
    ],
    rho: (r, p) => (r < p.a ? p.q : 1),
    note: "Two layers, each of constant density. This is a rough model of the Earth, whose core is denser than its mantle: for the Earth the core radius is about 0.55 R and the density ratio is about 2.5.",
  },
  shell: {
    name: "Hollow shell",
    params: [{ id: "b", label: "Inner radius / R", min: 0.1, max: 0.95, step: 0.01, value: 0.6 }],
    rho: (r, p) => (r < p.b ? 0 : 1),
    note: "All of the mass is between the inner radius and R. Inside the hollow no mass is enclosed, so g = 0 and Φ is constant.",
  },
  point: {
    name: "Point mass", params: [], point: true,
    rho: () => 0,
    note: "The limiting case: all of the mass is at the center, so Φ = −GM/r and g = GM/r² at every r > 0. Both grow without bound as r → 0, and the plots cut them off. R is only the unit of length here.",
  },
};

// Returns arrays on the grid: rho per cell (in units of the mean density), and m, g, phi per node.
function solve(id, p) {
  const P = PROFILES[id];
  const rho = new Float64Array(N), m = new Float64Array(N + 1), g = new Float64Array(N + 1), phi = new Float64Array(N + 1);
  if (P.point) {
    for (let i = 1; i <= N; i++) { const r = i * DR; m[i] = 1; g[i] = 1 / (r * r); phi[i] = -1 / r; }
    m[0] = 1; g[0] = Infinity; phi[0] = -Infinity;
    return { id, rho, m, g, phi, point: true };
  }
  // enclosed mass: m(r) = integral of 4 pi rho s^2 ds.  With rho in units of 3M/(4 pi R^3) a cell from a to b
  // contributes rho (b^3 - a^3), which is exact for a density that is constant in the cell.
  for (let i = 0; i < NPER; i++) rho[i] = Math.max(0, P.rho((i + 0.5) * DR, p));
  let total = 0;
  for (let i = 0; i < NPER; i++) { const a = i * DR, b = a + DR; total += rho[i] * (b * b * b - a * a * a); }
  for (let i = 0; i < NPER; i++) rho[i] /= total;            // rescale so that the total mass is M = 1
  for (let i = 0; i < N; i++) { const a = i * DR, b = a + DR; m[i + 1] = m[i] + rho[i] * (b * b * b - a * a * a); }
  // acceleration: g(r) = G m(r) / r^2, and g(0) = 0
  for (let i = 1; i <= N; i++) { const r = i * DR; g[i] = m[i] / (r * r); }
  // potential: Phi(r) = - integral of g from r to infinity.  Beyond the last node g = m/s^2 with constant m,
  // so that part of the integral is m / r exactly.  The rest is the trapezoid rule, from the outside inward.
  phi[N] = -m[N] / RMAX;
  for (let i = N - 1; i >= 0; i--) phi[i] = phi[i + 1] - 0.5 * (g[i] + g[i + 1]) * DR;
  return { id, rho, m, g, phi, point: false };
}

// The exact solution for constant density, used for the dashed curves and as a check of the numerical one.
const exact = {
  rho: (r) => (r < 1 ? 1 : 0),
  m: (r) => (r < 1 ? r * r * r : 1),
  g: (r) => (r < 1 ? r : 1 / (r * r)),
  phi: (r) => (r < 1 ? -0.5 * (3 - r * r) : -1 / r),
};

function at(arr, r) {            // linear interpolation of a node array
  const x = Math.min(Math.max(r, 0), RMAX) * NPER, i = Math.min(N - 1, Math.floor(x)), f = x - i;
  if (f === 0) return arr[i];
  return arr[i] + (arr[i + 1] - arr[i]) * f;
}
function rhoAt(sol, r) { const i = Math.floor(r * NPER + 1e-9); return i < N && i >= 0 ? sol.rho[i] : 0; }

function summary(sol) {
  let imax = 1;
  if (!sol.point) for (let i = 1; i <= N; i++) if (sol.g[i] > sol.g[imax] * (1 + 1e-12)) imax = i;
  return {
    mass: sol.m[NPER], gSurface: sol.g[NPER], phiSurface: sol.phi[NPER], phiCenter: sol.phi[0],
    gMax: sol.point ? Infinity : sol.g[imax], rMax: sol.point ? 0 : imax * DR,
  };
}

// ----------------------------------------------------------------------------- state
const st = { profile: "constant", params: {}, cursor: 0.5, ref: true };
for (const [id, P] of Object.entries(PROFILES)) { st.params[id] = {}; for (const q of P.params) st.params[id][q.id] = q.value; }
let sol = null, sum = null;

// ----------------------------------------------------------------------------- formatting
const EARTH = { g: 9.82, phi: 6.26e7, R: 6371 };   // GM/R^2 in m/s^2, GM/R in J/kg, R in km
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const minus = (s) => s.replace(/-/g, "−");
function num(x, d) {
  if (x === Infinity) return "∞";
  if (x === -Infinity) return "−∞";
  let s = x.toFixed(d === undefined ? 3 : d);
  if (parseFloat(s) === 0) s = s.replace("-", "");
  return minus(s);
}
function sci(x) {                // three significant digits with a power of ten
  if (!isFinite(x)) return num(x);
  if (x === 0) return "0";
  const [a, e] = x.toExponential(2).split("e");
  return minus(a) + " × 10" + String(parseInt(e, 10)).split("").map((c) => SUP[c]).join("");
}

// ----------------------------------------------------------------------------- side panel
function buildParams() {
  const P = PROFILES[st.profile], p = st.params[st.profile];
  $("params").innerHTML = P.params.map((q) =>
    '<div class="pt-row"><label for="p-' + q.id + '">' + q.label + '</label><input type="range" id="p-' + q.id + '" min="' + q.min +
    '" max="' + q.max + '" step="' + q.step + '" value="' + p[q.id] + '"><span class="val" id="pv-' + q.id + '"></span></div>').join("");
  for (const q of P.params) {
    const show = () => { $("pv-" + q.id).textContent = p[q.id].toFixed(q.step < 0.1 ? 2 : 1); };
    $("p-" + q.id).addEventListener("input", (e) => { p[q.id] = parseFloat(e.target.value); show(); update(); });
    show();
  }
  $("profile-note").textContent = P.note;
  $("chk-ref").closest(".pt-row").hidden = st.profile === "constant";
}

const row = (k, v) => "<dt>" + k + "</dt><dd>" + v + "</dd>";
function where(r) {
  if (sol.point) return "";
  if (Math.abs(r - 1) < 1e-9) return "at the surface";
  return "at r = " + num(r, 3) + " R";
}
function fillValues() {
  const s = sum, pt = sol.point;
  const sfc = pt ? " at r = R" : " at the surface";
  $("values").innerHTML =
    row("g" + sfc + ", g(R)", num(s.gSurface)) +
    row("largest g", pt ? "none: g grows as r → 0" : num(s.gMax) + ", " + where(s.rMax)) +
    row("Φ at the center, Φ(0)", num(s.phiCenter)) +
    row("Φ" + sfc + ", Φ(R)", num(s.phiSurface)) +
    row("total mass, m(R)", num(s.mass) + " M");
  const depth = (1 - s.rMax) * EARTH.R;
  $("earth").innerHTML =
    row("g" + sfc, num(s.gSurface * EARTH.g, 2) + " m/s²") +
    row("largest g", pt ? "no largest value" : num(s.gMax * EARTH.g, 2) + " m/s² " +
      (Math.abs(s.rMax - 1) < 1e-9 ? "at the surface" : "at a depth of " + Math.round(depth / 10) * 10 + " km")) +
    row("Φ at the center", sci(s.phiCenter * EARTH.phi) + (pt ? "" : " J/kg")) +
    row("Φ" + sfc, sci(s.phiSurface * EARTH.phi) + " J/kg");
  fillCursor();
}
function cursorValues() {
  const r = st.cursor;
  return { r, rho: rhoAt(sol, r), m: at(sol.m, r), phi: at(sol.phi, r), g: at(sol.g, r) };
}
function fillCursor() {
  const c = cursorValues();
  $("cursor-values").innerHTML =
    row("distance, r", num(c.r) + " R") +
    row("density, ρ(r)", (sol.point ? "0" : num(c.rho)) + ' <span class="dim">× mean density</span>') +
    row("enclosed mass, m(r)", num(c.m) + " M") +
    row("potential, Φ(r)", num(c.phi) + " GM/R") +
    row("acceleration, g(r)", num(c.g) + " GM/R²");
}

// ----------------------------------------------------------------------------- drawing
const canvas = $("canvas"), ctx = canvas.getContext("2d");
let W = 0, H = 0, pal = {}, L = null;

function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function rgb(hex) { const h = hex.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
function mix(a, b, t) { const x = rgb(a), y = rgb(b); return "rgb(" + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",") + ")"; }
function readPalette() {
  pal = {
    panel: cssVar("--panel"), alt: cssVar("--panel-alt"), border: cssVar("--border"), text: cssVar("--text"),
    dim: cssVar("--text-dim"), faint: cssVar("--text-faint"), accent: cssVar("--accent"),
    rho: cssVar("--kind-a"), phi: cssVar("--accent"), g: cssVar("--kind-b"),
  };
}

function niceTicks(lo, hi, n) {
  const raw = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  const step = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p, out = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) out.push(Math.abs(v) < 1e-12 ? 0 : v);
  return { step, ticks: out };
}

function layout() {
  const fs = parseFloat(getComputedStyle(document.body).fontSize) || 13;
  const left = Math.round(fs * 3.4), right = Math.round(fs * 1.2), top = Math.round(fs * 0.5), bottom = Math.round(fs * 2.9);
  const head = Math.round(fs * 1.9), gap = Math.round(fs * 0.9);
  const ph = (H - top - bottom - 3 * head - 2 * gap) / 3;
  const plots = [];
  for (let k = 0; k < 3; k++) { const y0 = top + head + k * (ph + head + gap); plots.push({ x0: left, x1: W - right, y0, y1: y0 + ph }); }
  L = { fs, plots, head };
}
const X = (r) => L.plots[0].x0 + (L.plots[0].x1 - L.plots[0].x0) * r / RMAX;

function ranges() {
  // vertical ranges of the three plots: density, potential, acceleration
  let rhoMax = 1, gMax = 1, phiMin = -1.5;
  if (!sol.point) {
    for (let i = 0; i < NPER; i++) rhoMax = Math.max(rhoMax, sol.rho[i]);
    gMax = Math.max(gMax, sum.gMax); phiMin = Math.min(phiMin, sum.phiCenter);
    return [[0, rhoMax * 1.12], [phiMin * 1.1, 0], [0, gMax * 1.15]];
  }
  return [[0, 1.3], [-4, 0], [0, 4]];
}

function draw() {
  if (!sol || W < 10 || H < 10) return;
  layout();
  const fs = L.fs, font = (w) => (w || 400) + " " + fs * 0.92 + 'px Inter, -apple-system, "Segoe UI", sans-serif';
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.fillStyle = pal.panel; ctx.fillRect(0, 0, W, H);
  const rg = ranges();
  const titles = [
    ["ρ(r)", "density, in units of the mean density 3M/(4πR³)", pal.rho],
    ["Φ(r)", "gravitational potential, in units of GM/R", pal.phi],
    ["g(r) = dΦ/dr", "acceleration of free fall, toward the center, in units of GM/R²", pal.g],
  ];
  const Ys = L.plots.map((p, k) => (v) => p.y1 - (p.y1 - p.y0) * (v - rg[k][0]) / (rg[k][1] - rg[k][0]));

  // frames, grid lines, tick labels
  L.plots.forEach((p, k) => {
    const Y = Ys[k];
    ctx.font = font(600); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    ctx.fillStyle = titles[k][2]; ctx.fillText(titles[k][0], p.x0, p.y0 - fs * 0.55);
    const w0 = ctx.measureText(titles[k][0]).width;
    ctx.font = font(); ctx.fillStyle = pal.dim; ctx.fillText(titles[k][1], p.x0 + w0 + fs * 0.6, p.y0 - fs * 0.55);
    ctx.strokeStyle = pal.border; ctx.lineWidth = 1;
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    const t = niceTicks(rg[k][0], rg[k][1], 4);
    for (const v of t.ticks) {
      const y = Math.round(Y(v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(p.x0, y); ctx.lineTo(p.x1, y); ctx.stroke();
      ctx.fillStyle = pal.dim; ctx.fillText(num(v, t.step < 1 ? (t.step < 0.1 ? 2 : 1) : 0), p.x0 - fs * 0.45, y);
    }
    for (let r = 0; r <= RMAX + 1e-9; r += 0.5) {
      const x = Math.round(X(r)) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, p.y0); ctx.lineTo(x, p.y1); ctx.stroke();
      if (k === 2) { ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillStyle = pal.dim; ctx.fillText(num(r, 1), x, p.y1 + fs * 0.35); ctx.textAlign = "right"; ctx.textBaseline = "middle"; }
    }
    ctx.strokeStyle = pal.faint; ctx.strokeRect(Math.round(p.x0) + 0.5, Math.round(p.y0) + 0.5, Math.round(p.x1 - p.x0), Math.round(p.y1 - p.y0));
  });
  const p2 = L.plots[2];
  ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillStyle = pal.dim; ctx.font = font();
  ctx.fillText("r / R   (distance from the center, in units of the radius R)", (p2.x0 + p2.x1) / 2, p2.y1 + fs * 1.6);

  // the surface r = R
  ctx.strokeStyle = pal.dim; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
  for (const p of L.plots) { ctx.beginPath(); ctx.moveTo(X(1) + 0.5, p.y0); ctx.lineTo(X(1) + 0.5, p.y1); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillStyle = pal.dim;
  ctx.fillText(sol.point ? "r = R" : "surface, r = R", X(1) + fs * 0.4, L.plots[0].y0 + fs * 0.35);

  // curves
  const showRef = st.ref && st.profile !== "constant";
  const curve = (k, fn, color, dashed) => {
    const p = L.plots[k], Y = Ys[k];
    ctx.save(); ctx.beginPath(); ctx.rect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0); ctx.clip();
    ctx.beginPath(); fn(Y);
    ctx.strokeStyle = color; ctx.lineWidth = dashed ? 1.25 : 2; ctx.lineJoin = "round"; ctx.setLineDash(dashed ? [5, 4] : []);
    ctx.stroke(); ctx.restore();
  };
  const nodes = (arr) => (Y) => {
    let started = false;
    for (let i = 0; i <= N; i += 2) {
      let v = arr[i]; if (!isFinite(v)) v = v > 0 ? 1e6 : -1e6;
      v = Math.max(-1e6, Math.min(1e6, v));
      if (started) ctx.lineTo(X(i * DR), Y(v)); else { ctx.moveTo(X(i * DR), Y(v)); started = true; }
    }
  };
  const fnc = (f) => (Y) => { for (let i = 0; i <= 600; i++) { const r = RMAX * i / 600; if (i) ctx.lineTo(X(r), Y(f(r))); else ctx.moveTo(X(r), Y(f(r))); } };
  const steps = (Y) => {          // the density is constant in each cell, so jumps are drawn as vertical lines
    ctx.moveTo(X(0), Y(sol.rho[0]));
    for (let i = 0; i < N; i++) { ctx.lineTo(X(i * DR), Y(sol.rho[i])); ctx.lineTo(X((i + 1) * DR), Y(sol.rho[i])); }
  };
  if (showRef) {
    curve(0, (Y) => { ctx.moveTo(X(0), Y(1)); ctx.lineTo(X(1), Y(1)); ctx.lineTo(X(1), Y(0)); ctx.lineTo(X(RMAX), Y(0)); }, pal.dim, true);
    curve(1, fnc(exact.phi), pal.dim, true);
    curve(2, fnc(exact.g), pal.dim, true);
  }
  curve(0, steps, pal.rho);
  curve(1, nodes(sol.phi), pal.phi);
  curve(2, nodes(sol.g), pal.g);
  if (sol.point) {              // the density of a point mass is a spike at r = 0
    const p = L.plots[0];
    ctx.strokeStyle = pal.rho; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(0) + 1.5, p.y1); ctx.lineTo(X(0) + 1.5, p.y0); ctx.stroke();
    ctx.fillStyle = pal.dim; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("all of the mass is at r = 0", X(0) + fs * 0.8, (p.y0 + p.y1) / 2);
  }

  // cursor line (under the picture of the sphere)
  const rc = st.cursor, xc = X(rc);
  ctx.strokeStyle = pal.text; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
  for (const p of L.plots) { ctx.beginPath(); ctx.moveTo(Math.round(xc) + 0.5, p.y0); ctx.lineTo(Math.round(xc) + 0.5, p.y1); ctx.stroke(); }
  ctx.globalAlpha = 1;

  drawDisk(font);

  // legend, in the empty upper right part of the g plot
  {
    const p = L.plots[2], x = p.x1 - fs * 17.5, y = p.y0 + fs * 1.1;
    ctx.font = font(); ctx.textAlign = "left"; ctx.textBaseline = "middle";
    const item = (yy, dashed, text) => {
      ctx.strokeStyle = dashed ? pal.dim : pal.g; ctx.lineWidth = dashed ? 1.25 : 2; ctx.setLineDash(dashed ? [5, 4] : []);
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + fs * 2.2, yy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = pal.dim; ctx.fillText(text, x + fs * 2.8, yy);
    };
    item(y, false, "solid: " + PROFILES[st.profile].name.toLowerCase());
    if (showRef) item(y + fs * 1.5, true, "dashed: constant density");
  }

  // values at the cursor
  const c = cursorValues();
  const vals = [["ρ", sol.point ? 0 : c.rho, pal.rho], ["Φ", c.phi, pal.phi], ["g", c.g, pal.g]];
  ctx.font = font(600);
  L.plots.forEach((p, k) => {
    const v = vals[k][1], y = Ys[k](Math.max(rg[k][0], Math.min(rg[k][1], isFinite(v) ? v : (v > 0 ? 1e6 : -1e6))));
    ctx.fillStyle = vals[k][2]; ctx.beginPath(); ctx.arc(xc, y, 3.5, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = pal.panel; ctx.lineWidth = 1.5; ctx.stroke();
    const text = vals[k][0] + " = " + num(v), tw = ctx.measureText(text).width, bw = tw + fs * 0.8, bh = fs * 1.5;
    let bx = xc + fs * 0.6; if (bx + bw > p.x1 - 2) bx = xc - fs * 0.6 - bw;
    let by = y - bh - fs * 0.4; if (by < p.y0 + 2) by = y + fs * 0.4; if (by + bh > p.y1 - 2) by = p.y1 - 2 - bh;
    ctx.fillStyle = pal.panel; ctx.strokeStyle = vals[k][2]; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(Math.round(bx) + 0.5, Math.round(by) + 0.5, Math.round(bw), Math.round(bh), 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = vals[k][2]; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(text, bx + fs * 0.4, by + bh / 2 + 0.5);
  });
  // the cursor position, written on the r axis
  const p0 = L.plots[2], rt = "r = " + num(rc) + " R";
  ctx.font = font(600);
  const rw = ctx.measureText(rt).width + fs * 0.8, rx = Math.max(p0.x0 - fs * 2, Math.min(W - rw - 2, xc - rw / 2)), ry = p0.y1 + 1;
  ctx.fillStyle = pal.panel; ctx.strokeStyle = pal.dim; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(Math.round(rx) + 0.5, Math.round(ry) + 0.5, Math.round(rw), Math.round(fs * 1.3), 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.text; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(rt, rx + fs * 0.4, ry + fs * 0.65 + 0.5);
}

// A cross section of the sphere, shaded by density, in the empty right part of the density plot.
function drawDisk(font) {
  const p = L.plots[0], fs = L.fs;
  const cap = fs * 1.5, Rp = Math.max(10, Math.min((p.y1 - p.y0 - cap - fs * 1.2) / 2, (X(2.95) - X(1.75)) / 2));
  const cx = X(2.35), cy = p.y0 + fs * 0.6 + Rp;
  ctx.fillStyle = pal.panel; ctx.fillRect(cx - Rp - fs, p.y0 + 1, 2 * Rp + 2 * fs, p.y1 - p.y0 - 2);
  let rhoMax = 0; for (let i = 0; i < NPER; i++) rhoMax = Math.max(rhoMax, sol.rho[i]);
  const empty = mix(pal.panel, pal.alt, 1);
  if (sol.point) {
    ctx.strokeStyle = pal.dim; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = pal.rho; ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, 2 * Math.PI); ctx.fill();
  } else {
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rp), n = 250;
    for (let j = 0; j < n; j++) {
      const v = sol.rho[Math.floor((j + 0.5) / n * NPER)];
      const col = v > 0 ? mix(pal.panel, pal.rho, 0.1 + 0.85 * v / rhoMax) : empty;
      grd.addColorStop(j / n, col); grd.addColorStop((j + 1) / n - 1e-6, col);
    }
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = pal.dim; ctx.lineWidth = 1; ctx.stroke();
  }
  if (st.cursor <= 1 && st.cursor > 0) {      // the cursor radius, as a circle in the cross section
    ctx.strokeStyle = pal.text; ctx.globalAlpha = 0.7; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, Rp * st.cursor, 0, 2 * Math.PI); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.font = font(); ctx.fillStyle = pal.dim; ctx.textAlign = "center"; ctx.textBaseline = "top";
  ctx.fillText(sol.point ? "point mass; the circle is r = R" : "cross section; darker is denser", cx, cy + Rp + fs * 0.45);
  L.disk = { cx, cy, Rp };
}

function resize() {
  const r = $("view").getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = r.width; H = r.height;
  canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
  draw();
}

// Shrink the right column when its boxes are taller than the window, so that nothing needs scrolling.
function fit() {
  const side = $("side"), col = $("col");
  col.style.zoom = "";
  if (window.innerWidth <= 1000) return;
  const Hs = side.clientHeight, h = col.scrollHeight;
  if (h > Hs) {
    let z = Math.max(0.6, Hs / h);
    col.style.zoom = z;
    for (let i = 0; i < 4 && col.getBoundingClientRect().height > Hs && z > 0.6; i++) { z *= 0.97; col.style.zoom = z; }
  }
}

// ----------------------------------------------------------------------------- controls
function update() {
  sol = solve(st.profile, st.params[st.profile]);
  sum = summary(sol);
  api.sol = sol; api.sum = sum;
  fillValues(); draw(); fit();
}
function setProfile(id) {
  st.profile = id; $("sel-profile").value = id;
  buildParams(); update();
}
function setParam(id, v) {
  st.params[st.profile][id] = v;
  buildParams(); update();
}
function setCursor(r) {
  st.cursor = Math.max(0, Math.min(RMAX, r));
  fillCursor(); draw();
}

$("sel-profile").innerHTML = Object.entries(PROFILES).map(([id, P]) => '<option value="' + id + '">' + P.name + "</option>").join("");
$("sel-profile").addEventListener("change", (e) => setProfile(e.target.value));
$("chk-ref").addEventListener("change", (e) => { st.ref = e.target.checked; draw(); });
let raf = 0, pendingR = null;
canvas.addEventListener("pointermove", (e) => {
  if (!L) return;
  const b = canvas.getBoundingClientRect(), p = L.plots[0];
  pendingR = Math.round(((e.clientX - b.left - p.x0) / (p.x1 - p.x0)) * RMAX * 200) / 200;   // steps of 0.005 R
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; setCursor(pendingR); });
});

// ----------------------------------------------------------------------------- start
const api = { st, PROFILES, solve, summary, exact, at, rhoAt, cursorValues, setProfile, setParam, setCursor, update, draw, grid: { NPER, RMAX, N, DR }, EARTH };
window.__app = api; // for tests
readPalette();
Shell.onTheme(() => { readPalette(); draw(); });
new ResizeObserver(resize).observe($("view"));
new ResizeObserver(fit).observe($("side"));
setProfile("constant");
resize();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
