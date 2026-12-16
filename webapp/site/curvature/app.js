// Curvature app: 3D view, picking, deformation, and the formula panel.
import * as THREE from "three";
import { OrbitControls } from "../vendor/OrbitControls.js";
import { Surface, SURFACES, V, pointValues, geodesicPair, triangle } from "./geom.js";

Shell.init({ root: "../", active: "curvature", title: "Curvature of surfaces", subtitle: "metric, Christoffel symbols and curvature on simple surfaces" });

const $ = (id) => document.getElementById(id);
const FORMULAS = await (await fetch("formulas.json")).json();

// ----------------------------------------------------------------------------- state
const st = {
  S: null, chart: 0, mode: "point",
  sel: null,          // selected point P
  geo: [],            // geodesic: start point, direction point
  tri: [],            // triangle vertices
  geoRes: null, triRes: null,
  width: 0.4, len: 3,
  grid: true, color: true, basis: true,
};

// ----------------------------------------------------------------------------- three.js scene
const canvas = $("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 100);
camera.up.set(0, 0, 1);
camera.position.set(4.6, -4.2, 3.2);
const controls = new OrbitControls(camera, canvas);
controls.enablePan = false;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: -1 };
controls.minDistance = 2; controls.maxDistance = 20;
controls.addEventListener("change", render);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8890a0, 1.5));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
camera.add(sun); sun.position.set(-1.5, 2, 3); scene.add(camera);

const meshMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, metalness: 0,
  polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
let mesh = null, meshPs = [], gridLines = null;
const overlay = new THREE.Group(); scene.add(overlay);

function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
let pal = {};
function readPalette() {
  const dark = Shell.theme() === "dark";
  pal = {
    bg: new THREE.Color(cssVar("--panel")),
    neutral: new THREE.Color(dark ? "#77828f" : "#e4e7ec"),
    pos: new THREE.Color("#e8853a"), neg: new THREE.Color(dark ? "#5b93e8" : "#3f6fd8"),
    grid: new THREE.Color(dark ? "#1d232b" : "#5b6472"),
    accent: new THREE.Color(cssVar("--accent")),
    point: new THREE.Color(dark ? "#ffffff" : "#1b1f27"),
    e1: new THREE.Color(cssVar("--kind-b")), e2: new THREE.Color(cssVar("--kind-c")),
    geo: new THREE.Color(dark ? "#f9ae58" : "#c4643f"), geo2: new THREE.Color(dark ? "#d8dee9" : "#69707d"),
    tri: new THREE.Color(dark ? "#ffffff" : "#1b1f27"),
  };
  scene.background = pal.bg;
}

function resize() {
  const r = $("view").getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / Math.max(r.height, 1);
  camera.updateProjectionMatrix();
  render();
}
// Camera distance at which the whole surface is inside the view, also when the view is taller than wide.
function frame() {
  if (!mesh || !mesh.geometry.boundingSphere) return;
  const r = mesh.geometry.boundingSphere.radius, half = Math.tan(Math.PI / 9) * Math.min(1, camera.aspect);
  camera.position.setLength(Math.min(18, Math.max(3, 1.12 * r / Math.sin(Math.atan(half)))));
  controls.update(); render();
}
let pending = false;
function render() { if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; renderer.render(scene, camera); placeLabels(); }); }

// ----------------------------------------------------------------------------- mesh
function buildMesh() {
  const S = st.S, def = S.def;
  let nu, nv, P;
  if (def.sphereType) {
    nu = 144; nv = 72;
    P = (i, j) => { const th = -Math.PI / 2 + Math.PI * j / nv, ph = -Math.PI + 2 * Math.PI * i / nu; return [Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), Math.sin(th)]; };
  } else {
    const m = def.mesh; nu = m.nu; nv = m.nv;
    P = (i, j) => [m.u[0] + (m.u[1] - m.u[0]) * i / nu, m.v[0] + (m.v[1] - m.v[0]) * j / nv];
  }
  meshPs = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) meshPs.push(P(i, j));
  const idx = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(meshPs.length * 3), 3));
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(meshPs.length * 3), 3));
  geo.setIndex(idx);
  if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
  mesh = new THREE.Mesh(geo, meshMat);
  scene.add(mesh);
}

let kScale = 0;
function updateMesh() {
  const S = st.S, pos = mesh.geometry.attributes.position, col = mesh.geometry.attributes.color;
  const n = meshPs.length, Ks = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const x = S.X(meshPs[i]);
    pos.setXYZ(i, x[0], x[1], x[2]);
    if (st.color) { const K = S.K(meshPs[i]); Ks[i] = isFinite(K) ? K : 0; }
  }
  if (st.color) {
    const abs = Array.from(Ks, Math.abs).sort((a, b) => a - b);
    kScale = abs[Math.floor(0.985 * (n - 1))];
    if (kScale < 1e-6) kScale = 0;
  }
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    if (st.color && kScale > 0) {
      const t = Math.max(-1, Math.min(1, Ks[i] / kScale));
      c.copy(pal.neutral).lerp(t >= 0 ? pal.pos : pal.neg, 0.85 * Math.abs(t));
    } else c.copy(pal.neutral);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  pos.needsUpdate = true; col.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
  mesh.geometry.computeBoundingSphere();
  updateLegend();
}

function updateLegend() {
  const el = $("legend");
  if (!st.color) { el.innerHTML = ""; return; }
  const hex = (c) => "#" + c.getHexString();
  if (kScale === 0) { el.innerHTML = '<span class="bar" style="background:' + hex(pal.neutral) + '"></span><span>K = 0 everywhere</span>'; return; }
  el.innerHTML = "<span>K = −" + num(kScale) + '</span><span class="bar" style="background:linear-gradient(to right,' +
    hex(pal.neg) + "," + hex(pal.neutral) + "," + hex(pal.pos) + ')"></span><span>+' + num(kScale) + "</span>";
}

function updateGrid() {
  if (gridLines) { scene.remove(gridLines); gridLines.geometry.dispose(); gridLines.material.dispose(); gridLines = null; }
  if (!st.grid) return;
  const S = st.S, uc = S.def.charts[st.chart], spec = uc.grid(S.p), seg = [];
  for (let k = 0; k < 2; k++) {
    const nS = spec[k].n || 160, [lo, hi] = spec[k].range;
    for (const val of spec[k].values) {
      let prev = null;
      for (let i = 0; i <= nS; i++) {
        const t = lo + (hi - lo) * (1 - Math.cos(Math.PI * i / nS)) / 2;
        const xc = k === 0 ? [val, t] : [t, val];
        const P = uc.toP(xc, S.p);
        let x = null;
        if (P.every(isFinite) && S.inDomain(P) && (!uc.valid || uc.valid(P, S.p))) { x = S.X(P); if (!x.every(isFinite)) x = null; }
        if (x && prev) seg.push(prev[0], prev[1], prev[2], x[0], x[1], x[2]);
        prev = x;
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(seg), 3));
  gridLines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: pal.grid, transparent: true, opacity: 0.55 }));
  scene.add(gridLines);
}

// ----------------------------------------------------------------------------- overlay (points, paths)
function clearOverlay() {
  for (const o of overlay.children.slice()) { overlay.remove(o); if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); if (o.dispose) o.dispose(); }
  for (const l of labels) l.el.remove();
  labels = [];
}
// Text labels in the view.  Each label has several candidate anchor points; it is shown at the first one
// that is on screen and not hidden behind the surface.
let labels = [];
const lray = new THREE.Raycaster(), lv = new THREE.Vector3();
function label(cands, text, color) {
  const el = document.createElement("div");
  el.className = "cv-label"; el.textContent = text; el.style.color = "#" + color.getHexString();
  $("labels").appendChild(el);
  labels.push({ cands, el });
}
function along(pts, fracs) { return fracs.map((f) => pts[Math.min(pts.length - 1, Math.round(f * (pts.length - 1)))]); }
function placeLabels() {
  if (!labels.length || !mesh) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const l of labels) {
    let at = null;
    for (const x of l.cands) {
      lv.set(x[0], x[1], x[2]);
      const dist = lv.distanceTo(camera.position);
      lray.set(camera.position, lv.clone().sub(camera.position).normalize());
      const hit = lray.intersectObject(mesh, false)[0];
      if (hit && hit.distance < dist - 0.06) continue;
      lv.project(camera);
      if (Math.abs(lv.x) > 0.95 || Math.abs(lv.y) > 0.95) continue;
      at = [(lv.x + 1) / 2 * w, (1 - lv.y) / 2 * h];
      break;
    }
    l.el.style.display = at ? "" : "none";
    if (at) l.el.style.transform = "translate(" + (at[0] + 9).toFixed(1) + "px," + (at[1] - 9).toFixed(1) + "px)";
  }
}
function dot(x, color, r) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r || 0.05, 20, 14), new THREE.MeshBasicMaterial({ color }));
  m.position.set(x[0], x[1], x[2]); overlay.add(m);
}
function tube(pts, color, r) {
  if (pts.length < 2) return;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  overlay.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(400, pts.length * 2), r || 0.014, 8), new THREE.MeshBasicMaterial({ color })));
}
function arrow(from, vec, color) {
  const len = V.len(vec); if (!(len > 1e-9)) return;
  const L = Math.min(0.75, Math.max(0.2, 0.4 * len));
  const a = new THREE.ArrowHelper(new THREE.Vector3(vec[0] / len, vec[1] / len, vec[2] / len), new THREE.Vector3(from[0], from[1], from[2]), L, color, 0.12, 0.06);
  overlay.add(a);
}

function updateOverlay() {
  clearOverlay();
  const S = st.S;
  if (st.sel) {
    const x = S.X(st.sel);
    dot(x, pal.point, 0.055);
    if (st.basis && st.selVals && st.selVals.ok) { arrow(x, st.selVals.gm.fa, pal.e1); arrow(x, st.selVals.gm.fb, pal.e2); }
  }
  for (const P of st.geo) dot(S.X(P), pal.geo, 0.04);
  if (st.geo.length === 1) label([S.X(st.geo[0])], "start", pal.geo);
  if (st.geoRes) {
    const fr = [0.55, 0.35, 0.75, 0.15, 0.95];
    tube(st.geoRes.g1.pts, pal.geo); label(along(st.geoRes.g1.pts, fr), "geodesic", pal.geo);
    if (st.geoRes.g2) { tube(st.geoRes.g2.pts, pal.geo2); label(along(st.geoRes.g2.pts, fr.map((f) => f - 0.1)), "neighbor", pal.geo2); }
  }
  for (const P of st.tri) dot(S.X(P), pal.tri, 0.04);
  if (st.triRes && !st.triRes.error) for (const p of st.triRes.pts) tube(p, pal.tri);
  render();
}

// ----------------------------------------------------------------------------- computations
function recompute(heavy) {
  const S = st.S, uc = S.def.charts[st.chart];
  st.selVals = st.sel ? pointValues(S, uc, st.sel) : null;
  if (heavy !== false) {
    st.geoRes = null; st.triRes = null;
    if (st.geo.length === 2) {
      const d = V.sub(S.X(st.geo[1]), S.X(st.geo[0]));
      st.geoRes = geodesicPair(S, st.geo[0], d, st.len, 0.15);
    }
    if (st.tri.length === 3) st.triRes = triangle(S, st.tri);
  }
}

function refreshAll(heavy) {
  updateMesh(); updateGrid(); recompute(heavy); updateOverlay(); updateValues(); updateTool(); render();
}

// ----------------------------------------------------------------------------- formatting
function num(x, sig) {
  if (!isFinite(x)) return "–";
  if (Math.abs(x) < 5e-7) return "0";
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-3) return x.toExponential(2).replace("e", "·10^").replace("^+", "^").replace("-", "−");
  return String(parseFloat(x.toPrecision(sig || 4))).replace("-", "−");
}
function tnum(x) {
  if (!isFinite(x)) return "\\text{–}";
  if (Math.abs(x) < 5e-7) return "0";
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-3) { const [m, e] = x.toExponential(2).split("e"); return m + "\\times 10^{" + parseInt(e, 10) + "}"; }
  return String(parseFloat(x.toPrecision(4)));
}
const tmat = (a, b, c, d) => "\\begin{pmatrix}" + tnum(a) + " & " + tnum(b) + " \\\\ " + tnum(c) + " & " + tnum(d) + "\\end{pmatrix}";
const deg = (r) => (r * 180 / Math.PI).toFixed(2) + "°";

async function typeset(el) {
  if (!window.MathJax || !MathJax.typesetPromise) { await new Promise((r) => setTimeout(r, 60)); return typeset(el); }
  MathJax.typesetClear([el]);
  await MathJax.typesetPromise([el]);
}

// ----------------------------------------------------------------------------- panel: formulas and values
const GENERAL = {
  g: "g_{ab} = \\partial_a \\mathbf X \\cdot \\partial_b \\mathbf X",
  ginv: "g^{ab} = \\text{the inverse matrix of } g_{ab}",
  gam: "\\Gamma^a_{bc} = \\tfrac12\\, g^{ad}\\left(\\partial_b g_{dc} + \\partial_c g_{db} - \\partial_d g_{bc}\\right)",
  riem: "R^1{}_{212} = \\partial_1\\Gamma^1_{22} - \\partial_2\\Gamma^1_{12} + \\Gamma^1_{1e}\\Gamma^e_{22} - \\Gamma^1_{2e}\\Gamma^e_{12}",
  R: "R = \\frac{2\\,R^1{}_{212}}{g_{22}}, \\qquad K = \\frac{R}{2}",
};

let lastFormulaKey = null;
function updateValues() {
  const S = st.S, uc = S.def.charts[st.chart], key = S.id + ":" + uc.id, F = FORMULAS[key];
  const [c1, c2] = F.coords, deformed = S.bumps.length > 0;
  const big = (s) => s.replace(/\\frac/g, "\\dfrac").replace(/\[4pt\]/g, "[7pt]");
  const el = $("sec-values");
  const fkey = key + (deformed ? ":d" : "");
  if (fkey !== lastFormulaKey) {
    lastFormulaKey = fkey;
    const block = (id, title, tag, texs, span) =>
      '<section class="cv-card' + (span ? " span2" : "") + '"><div class="cv-h"><span>' + title + '</span><span class="cv-tag ' + (tag ? "inv" : "dep") + '" title="' +
      (tag ? "This quantity has the same value in all coordinates" : "The entries depend on the choice of coordinates") + '">' +
      (tag ? "same in all coordinates" : "coordinate-dependent") + '</span></div><div class="cv-fv"><div class="cv-f">' +
      texs.map((t) => "\\[" + t + "\\]").join("") + '</div><div class="cv-v" id="v-' + id + '"></div></div></section>';
    let h = "";
    h += '<section class="cv-card span2"><div class="cv-h"><span>Surface and coordinates</span></div>' +
      (deformed ? '<div class="cv-note warn">The surface is deformed, so there are no closed formulas. The boxes show the general definitions, and the values at the selected point are computed numerically from the shape.</div>' : "") +
      '<div class="cv-fv"><div class="cv-f">\\[(x^1, x^2) = (' + c1 + ",\\, " + c2 + ")\\]" +
      "\\[" + F.embed + "\\]" + (F.defs ? "\\[" + F.defs + "\\]" : "") + (F.prime && !deformed ? "\\[" + F.prime + "\\]" : "") +
      (deformed ? "\\[\\text{plus the deformations}\\]" : "") + '</div><div class="cv-v" id="v-pt"></div></div></section>';
    const G1 = "\\Gamma^{" + c1 + "}_{bc}", G2 = "\\Gamma^{" + c2 + "}_{bc}";
    const Rn = "R^{" + c1 + "}{}_{" + c2 + c1 + c2 + "}";
    if (!deformed) {
      h += block("g", "Metric", 0, ["g_{ab} = " + big(F.g)]);
      h += block("ginv", "Inverse metric", 0, ["g^{ab} = " + big(F.ginv)]);
      h += block("gam", "Christoffel symbols", 0, [G1 + " = " + big(F.gam1), G2 + " = " + big(F.gam2)], 1);
      h += block("riem", "Riemann tensor", 0, [Rn + " = " + F.riem]);
      h += block("R", "Ricci scalar, curvature", 1, ["R = " + F.R + ", \\qquad K = \\frac{R}{2} = " + F.K]);
    } else {
      h += block("g", "Metric", 0, [GENERAL.g]);
      h += block("ginv", "Inverse metric", 0, [GENERAL.ginv]);
      h += block("gam", "Christoffel symbols", 0, [GENERAL.gam], 1);
      h += block("riem", "Riemann tensor", 0, [GENERAL.riem]);
      h += block("R", "Ricci scalar, curvature", 1, [GENERAL.R]);
    }
    el.innerHTML = h;
    typeset(el).then(fillValues);
  } else fillValues();
}

// Shrink the right panel when its boxes are taller than the window, so that nothing needs scrolling.
function fit() {
  const side = $("side"), grid = $("grid");
  grid.style.zoom = "";
  // a formula wider than its box is scaled down to the width of the box
  for (const f of grid.querySelectorAll(".cv-f, .cv-v")) {
    f.style.zoom = "";
    if (f.scrollWidth > f.clientWidth + 1) f.style.zoom = Math.max(0.5, f.clientWidth / f.scrollWidth);
  }
  if (window.innerWidth <= 1000) return;
  const H = side.clientHeight, h = grid.scrollHeight;
  if (h > H) {
    let z = Math.max(0.55, H / h);
    grid.style.zoom = z;
    for (let i = 0; i < 4 && grid.getBoundingClientRect().height > H && z > 0.55; i++) { z *= 0.97; grid.style.zoom = z; }
  }
}

function fillValues() {
  const S = st.S, uc = S.def.charts[st.chart], F = FORMULAS[S.id + ":" + uc.id];
  const [c1, c2] = F.coords, v = st.selVals;
  const set = (id, html) => { const e = $("v-" + id); if (e) { e.innerHTML = html; return e; } return null; };
  const cap = "";
  if (!v) {
    for (const id of ["g", "ginv", "gam", "riem", "R"]) set(id, "");
    set("pt", '<div class="cap">Click a point of the surface in Point mode to see the values there.</div>');
    fit();
    return;
  }
  const els = [];
  let pt = "(" + c1 + ",\\, " + c2 + ") = (" + tnum(v.x[0]) + ",\\; " + tnum(v.x[1]) + ")";
  if (uc.angle[0] || uc.angle[1]) pt += " = (" + (uc.angle[0] ? (v.x[0] * 180 / Math.PI).toFixed(1) + "^\\circ" : tnum(v.x[0])) + ",\\; " + (uc.angle[1] ? (v.x[1] * 180 / Math.PI).toFixed(1) + "^\\circ" : tnum(v.x[1])) + ")";
  let extra = "";
  if (st.basis) {
    const hex = (c) => "#" + c.getHexString();
    extra = '<div class="cap"><span class="cv-sw" style="background:' + hex(pal.e1) + '"></span>direction of increasing \\(' + c1 +
      '\\) &nbsp; <span class="cv-sw" style="background:' + hex(pal.e2) + '"></span>direction of increasing \\(' + c2 + "\\)</div>";
  }
  els.push(set("pt", '<div class="cap">at the selected point (the shaded parts of the boxes are the values there)</div>' + "\\[" + pt + "\\]" + extra));
  const g = v.gm;
  if (!v.ok) {
    const msg = '<div class="cap">These coordinates are singular at the selected point, so the entries have no values there.</div>';
    for (const id of ["g", "ginv", "gam", "riem"]) set(id, msg);
  } else {
    els.push(set("g", cap + "\\[g_{ab} = " + tmat(g.g[0], g.g[1], g.g[1], g.g[2]) + "\\]"));
    els.push(set("ginv", cap + "\\[g^{ab} = " + tmat(g.gi[0][0], g.gi[0][1], g.gi[1][0], g.gi[1][1]) + "\\]"));
    els.push(set("gam", cap + "\\[\\Gamma^{" + c1 + "}_{bc} = " + tmat(g.Gam[0][0][0], g.Gam[0][0][1], g.Gam[0][1][0], g.Gam[0][1][1]) +
      "\\]\\[\\Gamma^{" + c2 + "}_{bc} = " + tmat(g.Gam[1][0][0], g.Gam[1][0][1], g.Gam[1][1][0], g.Gam[1][1][1]) + "\\]"));
    els.push(set("riem", cap + "\\[R^{" + c1 + "}{}_{" + c2 + c1 + c2 + "} = K\\, g_{" + c2 + c2 + "} = " + tnum(v.K * g.g[2]) + "\\]"));
  }
  els.push(set("R", cap + "\\[R = " + tnum(2 * v.K) + ", \\qquad K = " + tnum(v.K) + "\\]"));
  Promise.all(els.filter(Boolean).map(typeset)).then(fit);
}

// ----------------------------------------------------------------------------- panel: tool readout
function updateTool() {
  const hexc = (c) => "#" + c.getHexString();
  const sw = (c) => '<span class="cv-sw" style="background:' + hexc(c) + '"></span>';
  let h = "";
  if (st.mode === "geodesic" && st.geoRes) {
    const r = st.geoRes, s = r.g1.ss[r.g1.ss.length - 1];
    h += '<dl class="cv-kv"><dt>' + sw(pal.geo) + "geodesic</dt><dd>starts at the first point, toward the second point</dd>";
    if (r.g2) h += "<dt>" + sw(pal.geo2) + "neighbor</dt><dd>a second geodesic that starts 0.15 to the side, in the same direction</dd>";
    h += "<dt>length</dt><dd>" + num(s) + (r.g1.ended === "edge" ? " (reached the edge)" : "") + "</dd>";
    if (r.seps) {
      const a = r.seps[0], b = r.seps[r.seps.length - 1];
      h += "<dt>distance at the start</dt><dd>" + num(a, 3) + "</dd><dt>distance at the end</dt><dd>" + num(b, 3) + " (" +
        (Math.abs(b - a) < 0.004 ? "unchanged" : b < a ? "they approach" : "they separate") + ")</dd>";
    }
    h += "</dl>";
  }
  if (st.mode === "triangle" && st.triRes) {
    const T = st.triRes;
    if (T.error) h += '<div class="cv-note warn">' + T.error + "</div>";
    else {
      const ex = T.sum - Math.PI;
      h += '<dl class="cv-kv">' +
        "<dt>angles</dt><dd>" + T.angles.map(deg).join(", ") + "</dd>" +
        "<dt>sum of the angles</dt><dd>" + deg(T.sum) + "</dd>" +
        "<dt>angle excess</dt><dd>" + deg(ex).replace("-", "−") + " = " + num(ex) + " rad</dd>" +
        "<dt>integral of K</dt><dd>" + num(T.intK) + " over the triangle</dd>" +
        "<dt>area</dt><dd>" + num(T.area) + "</dd>" +
        "<dt>excess / area</dt><dd>" + num(ex / T.area) + " (the average of K)</dd></dl>";
    }
  }
  $("tool-out").innerHTML = h;
  const titles = { point: "Point", geodesic: "Geodesics", triangle: "Geodesic triangle", deform: "Deform" };
  const hints = {
    point: "Click a point of the surface. The boxes below show the values of the metric, the Christoffel symbols and the curvature at that point.",
    geodesic: st.geoRes ? "Two geodesics start side by side in the same direction. On a flat surface their distance stays the same. Click again for a new pair."
      : st.geo.length === 1 ? "Click a second point: the geodesic starts toward it." : "Click a start point, then a second point for the direction.",
    triangle: st.triRes ? "The sides are geodesics. The sum of the angles exceeds 180° by the integral of K over the triangle. Click again for a new triangle."
      : st.tri.length === 0 ? "Click three points of the surface." : "Click " + (3 - st.tri.length) + " more point" + (st.tri.length === 2 ? "." : "s."),
    deform: "Drag on the surface, up or down, to push it out or in. A right drag does the same in every mode. The size slider on the left sets the width of the deformation.",
  };
  $("tool-title").textContent = titles[st.mode];
  $("tool-hint").textContent = hints[st.mode];
  $("row-len").hidden = st.mode !== "geodesic";
  $("btn-example").hidden = st.mode !== "triangle";
  $("btn-clear").hidden = !(st.geo.length || st.tri.length);
  $("btn-undo").disabled = $("btn-reset").disabled = st.S.bumps.length === 0;
  fit();
}

// ----------------------------------------------------------------------------- controls
function setSurface(id) {
  $("sel-surface").value = id;
  st.S = new Surface(id); st.chart = 0; st.sel = null; st.geo = []; st.tri = []; st.geoRes = null; st.triRes = null;
  const def = st.S.def;
  $("sel-chart").innerHTML = def.charts.map((c, i) => '<option value="' + i + '">' + c.name + "</option>").join("");
  $("params").innerHTML = def.params.map((q) =>
    '<div class="cv-row"><label for="p-' + q.id + '">' + q.label + '</label><input type="range" id="p-' + q.id + '" min="' + q.min + '" max="' + q.max + '" step="' + q.step + '" value="' + q.value + '"><span class="val" id="pv-' + q.id + '">' + q.value + "</span></div>").join("");
  for (const q of def.params) {
    $("p-" + q.id).addEventListener("input", (e) => {
      st.S.p[q.id] = parseFloat(e.target.value); $("pv-" + q.id).textContent = e.target.value;
      st.S.refresh(); refreshAll();
    });
  }
  // a default selected point
  st.sel = def.sphereType ? [Math.cos(0.5) * Math.cos(-0.5), Math.cos(0.5) * Math.sin(-0.5), Math.sin(0.5)]
    : [def.mesh.u[0] + 0.62 * (def.mesh.u[1] - def.mesh.u[0]), def.mesh.v[0] + 0.6 * (def.mesh.v[1] - def.mesh.v[0])];
  if (id === "cone") st.sel = [1.5, -1.0];
  if (id === "cylinder" || id === "torus") st.sel = [-1.0, 0.5];
  lastFormulaKey = null;
  buildMesh(); refreshAll(); frame();
}

function setMode(m) {
  // the paths of one tool are removed when another tool is chosen
  if (m !== st.mode) { st.geo = []; st.tri = []; st.geoRes = null; st.triRes = null; if (st.S) updateOverlay(); }
  st.mode = m;
  for (const b of document.querySelectorAll("[data-mode]")) b.classList.toggle("on", b.dataset.mode === m);
  canvas.classList.toggle("deform", m === "deform");
  updateTool();
}

$("sel-surface").innerHTML = Object.entries(SURFACES).map(([id, d]) => '<option value="' + id + '">' + d.name + "</option>").join("");
$("sel-surface").value = "sphere";
$("sel-surface").addEventListener("change", (e) => setSurface(e.target.value));
$("sel-chart").addEventListener("change", (e) => { st.chart = parseInt(e.target.value, 10); updateGrid(); recompute(false); updateOverlay(); updateValues(); });
for (const b of document.querySelectorAll("[data-mode]")) b.addEventListener("click", () => setMode(b.dataset.mode));
$("chk-grid").addEventListener("change", (e) => { st.grid = e.target.checked; updateGrid(); render(); });
$("chk-color").addEventListener("change", (e) => { st.color = e.target.checked; updateMesh(); render(); });
$("chk-basis").addEventListener("change", (e) => { st.basis = e.target.checked; updateOverlay(); fillValues(); });
const showW = () => { $("val-width").textContent = st.width.toFixed(2); };
const showL = () => { $("val-len").textContent = st.len.toFixed(2); };
$("rng-width").addEventListener("input", (e) => { st.width = parseFloat(e.target.value); showW(); });
$("rng-len").addEventListener("input", (e) => { st.len = parseFloat(e.target.value); showL(); recompute(); updateOverlay(); updateTool(); });
showW(); showL();
$("btn-undo").addEventListener("click", () => { st.S.bumps.pop(); refreshAll(); });
$("btn-reset").addEventListener("click", () => { st.S.bumps = []; refreshAll(); });
$("btn-clear").addEventListener("click", () => { st.geo = []; st.tri = []; st.geoRes = null; st.triRes = null; updateOverlay(); updateTool(); });
$("btn-example").addEventListener("click", () => {
  const def = st.S.def;
  if (def.sphereType) st.tri = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];
  else {
    const m = def.mesh, at = (s, t) => [m.u[0] + s * (m.u[1] - m.u[0]), m.v[0] + t * (m.v[1] - m.v[0])];
    st.tri = st.S.id === "torus" || st.S.id === "cylinder" ? [at(0.42, 0.3), at(0.6, 0.45), at(0.45, 0.72)] : [at(0.2, 0.25), at(0.8, 0.35), at(0.45, 0.8)];
    if (st.S.id === "cone") st.tri = [at(0.3, 0.3), at(0.85, 0.42), at(0.6, 0.6)];
  }
  recompute(); updateOverlay(); updateTool();
});

// ----------------------------------------------------------------------------- picking and deformation
const ray = new THREE.Raycaster(), tri3 = new THREE.Triangle(), bary = new THREE.Vector3();
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hit = ray.intersectObject(mesh, false)[0];
  if (!hit) return null;
  const pos = mesh.geometry.attributes.position, f = hit.face;
  tri3.a.fromBufferAttribute(pos, f.a); tri3.b.fromBufferAttribute(pos, f.b); tri3.c.fromBufferAttribute(pos, f.c);
  tri3.getBarycoord(hit.point, bary);
  const A = meshPs[f.a], B = meshPs[f.b], C = meshPs[f.c];
  let P = A.map((_, i) => bary.x * A[i] + bary.y * B[i] + bary.z * C[i]);
  if (st.S.def.sphereType) P = V.unit(P);
  return P;
}

let down = null, drag = null, raf = 0;
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener("pointerdown", (e) => {
  down = { x: e.clientX, y: e.clientY, button: e.button };
  if (e.button === 2 || (st.mode === "deform" && e.button === 0)) {
    const P = pick(e);
    if (P) {
      drag = { bump: st.S.addBump(P, 0, st.width), y: e.clientY };
      controls.enabled = false;
      canvas.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (!drag) return;
  drag.bump.A = Math.max(-0.7, Math.min(0.7, (drag.y - e.clientY) * 0.004));
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; updateMesh(); updateGrid(); recompute(false); updateOverlay(); fillValues(); });
});
function endDrag() {
  if (!drag) return;
  if (Math.abs(drag.bump.A) < 0.01) st.S.bumps.splice(st.S.bumps.indexOf(drag.bump), 1);
  drag = null; controls.enabled = true;
  refreshAll();
}
canvas.addEventListener("pointerup", (e) => {
  if (drag) { endDrag(); down = null; return; }
  if (!down || down.button !== 0 || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) { down = null; return; }
  down = null;
  const P = pick(e);
  if (!P) return;
  if (st.mode === "point" || st.mode === "deform") st.sel = P;
  if (st.mode === "geodesic") { if (st.geo.length >= 2) st.geo = []; st.geo.push(P); }
  if (st.mode === "triangle") { if (st.tri.length >= 3) st.tri = []; st.tri.push(P); }
  recompute(); updateOverlay(); updateValues(); updateTool();
});
canvas.addEventListener("pointercancel", endDrag);

// ----------------------------------------------------------------------------- start
readPalette();
Shell.onTheme(() => { readPalette(); if (mesh) { refreshAll(false); } });
new ResizeObserver(resize).observe($("view"));
new ResizeObserver(fit).observe($("side"));
setSurface("sphere");
setMode("point");
resize(); frame();
window.__cv = { st, setSurface, setMode, refreshAll, recompute, updateOverlay, updateTool, updateValues }; // for tests
