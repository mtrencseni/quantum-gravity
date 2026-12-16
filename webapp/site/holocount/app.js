// Two counts of the states of a spherical region: cells in the volume, and the area of the surface in units of 4 l_P^2.
import { $, canvas2d, fit, num, sci, big, frame, start } from "../toy.js";

Shell.init({ root: "../", active: "holocount", title: "Volume and area count", subtitle: "the number of states of a region, without and with gravity" });

const G = 6.6743e-11, c = 299792458, hbar = 1.054571817e-34, LP = Math.sqrt(hbar * G / (c * c * c)), MSUN = 1.98847e30;
// All counts are logarithms to the base 10.
export const count = (R) => {
  const V = 4 * Math.PI * R * R * R / 3, A = 4 * Math.PI * R * R;
  const lgCells = Math.log10(V) - 3 * Math.log10(LP), lgBound = Math.log10(A / 4) - 2 * Math.log10(LP);
  return { R, V, A, lgCells, lgBound, lgRatio: lgCells - lgBound, M: R * c * c / (2 * G), lgQubits: lgBound - Math.log10(Math.log(2)) };
};
const RMIN = -35, RMAX = 27;
const st = { lgR: Math.log10(Math.cbrt(3 / (4 * Math.PI))) };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());

function unit(x, table) { for (const [f, u, d] of table) if (Math.abs(x) >= f) return num(x / (d || f), 3) + " " + u; return sci(x, 2) + " m"; }
const len = (x) => unit(x, [[9.4607e15, "light-years"], [1e3, "km"], [0.1, "m", 1], [1e-4, "mm", 1e-3], [1e-6, "µm"], [1e-9, "nm"]]);
const mass = (M) => (M >= 1e29 ? num(M / MSUN, 3) + " solar masses" : num(M, 3) + " kg");

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal);
  const k = count(Math.pow(10, st.lgR));
  const L = 70, R = W - 40, CMAX = 190;
  // the two bars
  const y1 = Math.max(120, H * 0.2), bh = 22, X = (v) => L + (R - L) * Math.max(0, v) / CMAX;
  ctx.strokeStyle = pal.border; ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (let v = 0; v <= CMAX; v += 20) { ctx.beginPath(); ctx.moveTo(X(v), y1 - 8); ctx.lineTo(X(v), y1 + 2 * bh + 26); ctx.stroke(); ctx.fillText(v === 0 ? "1" : "10" + String(v).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join(""), X(v), y1 + 2 * bh + 38); }
  const lab = (y, v, col, label, above) => {
    ctx.fillStyle = col; ctx.fillRect(L, y, Math.max(2, X(v) - L), bh);
    ctx.fillStyle = pal.text; ctx.textAlign = "left"; ctx.font = "600 12px Inter, sans-serif";
    ctx.fillText(label + ": " + big(v), L, above ? y - 12 : y + bh + 12); ctx.font = "12px Inter, sans-serif";
  };
  lab(y1, k.lgCells, pal.b, "cells in the volume, V/ℓ_P³", true);
  lab(y1 + bh + 4, k.lgBound, pal.a, "limit with gravity, A/4ℓ_P²", false);
  // the plot of both counts against the radius
  const T = y1 + 2 * bh + 90, B = H - 78;
  if (B - T > 60) {
    const PX = (v) => L + (R - L) * (v - RMIN) / (RMAX - RMIN), PY = (v) => B - (B - T) * v / CMAX;
    ctx.strokeStyle = pal.border; ctx.strokeRect(L, T, R - L, B - T);
    ctx.fillStyle = pal.dim; ctx.textAlign = "center";
    for (let v = -30; v <= 20; v += 10) { ctx.beginPath(); ctx.moveTo(PX(v), B); ctx.lineTo(PX(v), B + 5); ctx.stroke(); ctx.fillText(v === 0 ? "1 m" : sci(Math.pow(10, v), 0) + " m", PX(v), B + 16); }
    ctx.fillText("radius of the region", (L + R) / 2, B + 36);
    ctx.textAlign = "right";
    for (let v = 0; v <= 160; v += 40) { ctx.beginPath(); ctx.moveTo(L - 5, PY(v)); ctx.lineTo(L, PY(v)); ctx.stroke(); ctx.fillText(v === 0 ? "1" : sci(Math.pow(10, v), 0), L - 8, PY(v)); }
    const lo = count(Math.pow(10, RMIN)), hi = count(Math.pow(10, RMAX));
    // region between the two lines: states of the cell model that gravity excludes
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
    ctx.fillStyle = pal.dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
    ctx.beginPath(); ctx.moveTo(PX(RMIN), PY(lo.lgCells)); ctx.lineTo(PX(RMAX), PY(hi.lgCells)); ctx.lineTo(PX(RMAX), PY(hi.lgBound)); ctx.lineTo(PX(RMIN), PY(lo.lgBound)); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 2.25;
    ctx.strokeStyle = pal.b; ctx.beginPath(); ctx.moveTo(PX(RMIN), PY(lo.lgCells)); ctx.lineTo(PX(RMAX), PY(hi.lgCells)); ctx.stroke();
    ctx.strokeStyle = pal.a; ctx.beginPath(); ctx.moveTo(PX(RMIN), PY(lo.lgBound)); ctx.lineTo(PX(RMAX), PY(hi.lgBound)); ctx.stroke();
    ctx.restore();
    const x = PX(st.lgR);
    ctx.strokeStyle = pal.warn; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, B); ctx.stroke();
    ctx.fillStyle = pal.b; ctx.beginPath(); ctx.arc(x, PY(Math.max(0, k.lgCells)), 5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = pal.a; ctx.beginPath(); ctx.arc(x, PY(Math.max(0, k.lgBound)), 5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = pal.dim; ctx.textAlign = "center";
    if (B - T > 220) ctx.fillText("excluded by gravity", PX(13), PY((count(1e13).lgCells + count(1e13).lgBound) / 2));
  }
}

function updateOut() {
  const k = count(Math.pow(10, st.lgR)), row = (a, b) => "<tr><td>" + a + "</td><td>" + b + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Radius", len(k.R)) + row("Volume", num(k.V, 3) + " m³") + row("Area of the surface", num(k.A, 3) + " m²");
  h += row("Cells in the volume, V/ℓ_P³", big(k.lgCells)) + row("Limit with gravity, A/4ℓ_P²", big(k.lgBound));
  h += row("Ratio of the two", big(k.lgRatio)) + row("Qubits with as many states as the limit", big(k.lgQubits));
  h += row("Mass of the black hole of this radius", mass(k.M)) + "</table>";
  if (k.lgRatio > 0.3) h += '<div class="ty-verdict">A field theory with a shortest length ℓ_P has ' + big(k.lgRatio) + " times as many cells in this region as the limit with gravity allows.</div>";
  else h += '<div class="ty-verdict">At the Planck length the two counts are of the same order. They are equal at R = ¾ ℓ_P.</div>';
  $("out").innerHTML = h;
  $("val-r").textContent = len(k.R);
  $("legend").innerHTML = '<span style="color:' + pal.b + '"><i></i>cells in the volume</span><span style="color:' + pal.a + '"><i></i>limit with gravity</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-r").value = st.lgR; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.lgR = Math.max(RMIN, Math.min(RMAX, st.lgR)); sync(); update(); }
$("rng-r").addEventListener("input", (e) => set({ lgR: parseFloat(e.target.value) }));
for (const [id, R] of [["planck", LP], ["proton", 8.4e-16], ["m3", Math.cbrt(3 / (4 * Math.PI))], ["earth", 6.371e6], ["sun", 6.957e8], ["hor", 1.7e26]]) $("btn-" + id).addEventListener("click", () => set({ lgR: Math.log10(R) }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, count, LP }; // for tests
