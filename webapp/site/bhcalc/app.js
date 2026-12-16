// The Schwarzschild radius, temperature, entropy and lifetimes of a black hole of a given mass.
import { $, palette, canvas2d, fit, sci, num, start } from "../toy.js";

Shell.init({ root: "../", active: "bhcalc", title: "Black hole calculator", subtitle: "radius, temperature, entropy and lifetime for a given mass" });

const G = 6.6743e-11, c = 299792458, hbar = 1.054571817e-34, kB = 1.380649e-23, MSUN = 1.98847e30, YEAR = 3.15576e7, TCMB = 2.725;
const LP2 = hbar * G / (c * c * c);
export const bh = (M) => {
  const rs = 2 * G * M / (c * c), A = 4 * Math.PI * rs * rs;
  return { M, rs, A, T: hbar * c * c * c / (8 * Math.PI * G * M * kB), S: A / (4 * LP2), tin: Math.PI * rs / (2 * c), tev: 5120 * Math.PI * G * G * M * M * M / (hbar * Math.pow(c, 4)) };
};
const MCMB = hbar * c * c * c / (8 * Math.PI * G * kB * TCMB);   // mass at which T equals the background temperature
const SIZES = [[8.4e-16, "proton"], [1e-10, "atom"], [1e-7, "virus"], [1e-3, "grain of sand"], [1.7, "person"], [6.371e6, "Earth"], [6.957e8, "Sun"], [1.496e11, "orbit of the Earth"]];
const st = { M: MSUN };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());

function unit(x, table) { for (const [f, u] of table) if (Math.abs(x) >= f) return num(x / f, 3) + " " + u; const [f, u] = table[table.length - 1]; return num(x / f, 3) + " " + u; }
const len = (x) => unit(x, [[9.4607e15, "light-years"], [1e3, "km"], [1, "m"], [1e-3, "mm"], [1e-6, "µm"], [1e-9, "nm"], [1, "m"]]);
const dur = (x) => unit(x, [[YEAR, "years"], [86400, "days"], [3600, "hours"], [1, "s"], [1e-3, "ms"], [1e-6, "µs"], [1e-9, "ns"], [1, "s"]]);
const mass = (M) => (M >= 1e28 ? (Math.abs(M / MSUN - 1) < 1e-6 ? "1 solar mass" : num(M / MSUN, 3) + " solar masses") : num(M, 3) + " kg");

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  const b = bh(st.M);
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const L = 70, R = W - 40;
  // scale of lengths
  const y0 = Math.max(150, H * 0.27), lo = -20, hi = 14, X = (v) => L + (R - L) * (v - lo) / (hi - lo);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, y0); ctx.lineTo(R, y0); ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  SIZES.forEach(([s, name], i) => {
    const x = X(Math.log10(s)), up = i % 2 === 0;
    ctx.strokeStyle = pal.faint; ctx.beginPath(); ctx.moveTo(x, y0 - 5); ctx.lineTo(x, y0 + 5); ctx.stroke();
    ctx.fillText(name, x, y0 + (up ? -18 : 18));
  });
  const xr = X(Math.log10(b.rs));
  ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(xr, y0, 7, 0, 2 * Math.PI); ctx.fill();
  ctx.font = "600 13px Inter, sans-serif"; ctx.fillStyle = pal.text; ctx.textAlign = xr > (L + R) / 2 ? "right" : "left";
  ctx.fillText("r_s = " + len(b.rs), xr + (xr > (L + R) / 2 ? -12 : 12), y0 - 44);
  ctx.strokeStyle = pal.warn; ctx.beginPath(); ctx.moveTo(xr, y0 - 9); ctx.lineTo(xr, y0 - 34); ctx.stroke();
  // temperature against mass
  ctx.font = "12px Inter, sans-serif";
  const T = y0 + 90, B = H - 70, mlo = 8, mhi = 40.4, tlo = -19, thi = 17;
  const PX = (v) => L + (R - L) * (v - mlo) / (mhi - mlo), PY = (v) => B - (B - T) * (v - tlo) / (thi - tlo);
  ctx.strokeStyle = pal.border; ctx.fillStyle = pal.dim;
  ctx.strokeRect(L, T, R - L, B - T);
  ctx.textAlign = "center";
  for (let v = 10; v <= 40; v += 5) { ctx.beginPath(); ctx.moveTo(PX(v), B); ctx.lineTo(PX(v), B + 5); ctx.stroke(); ctx.fillText(sci(Math.pow(10, v), 0), PX(v), B + 16); }
  ctx.fillText("mass (kg)", (L + R) / 2, B + 36);
  ctx.textAlign = "right";
  for (let v = -15; v <= 15; v += 5) { ctx.beginPath(); ctx.moveTo(L - 5, PY(v)); ctx.lineTo(L, PY(v)); ctx.stroke(); ctx.fillText(v === 0 ? "1" : sci(Math.pow(10, v), 0), L - 8, PY(v)); }
  ctx.save(); ctx.translate(16, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("temperature (K)", 0, 0); ctx.restore();
  ctx.strokeStyle = pal.a; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(L, PY(Math.log10(TCMB))); ctx.lineTo(R, PY(Math.log10(TCMB))); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = pal.a; ctx.textAlign = "right"; ctx.fillText("cosmic background radiation, 2.7 K", R - 6, PY(Math.log10(TCMB)) - 10);
  ctx.strokeStyle = pal.b; ctx.lineWidth = 2.25; ctx.beginPath();
  ctx.moveTo(PX(mlo), PY(Math.log10(bh(Math.pow(10, mlo)).T))); ctx.lineTo(PX(mhi), PY(Math.log10(bh(Math.pow(10, mhi)).T))); ctx.stroke();
  ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(PX(Math.log10(st.M)), PY(Math.log10(b.T)), 6, 0, 2 * Math.PI); ctx.fill();
}

function updateOut() {
  const b = bh(st.M), row = (k, v) => "<tr><td>" + k + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Mass", mass(st.M)) + row("Schwarzschild radius r_s", len(b.rs)) + row("Area of the horizon", num(b.A, 3) + " m²");
  h += row("Temperature", num(b.T, 3) + " K") + row("Entropy", num(b.S, 3) + " k_B");
  h += row("Longest time inside, after crossing", dur(b.tin)) + row("Time to evaporate", dur(b.tev)) + "</table>";
  if (b.T < TCMB) h += '<div class="ty-verdict">Colder than the cosmic background radiation: at present this black hole absorbs more radiation than it emits and gains mass.</div>';
  else h += '<div class="ty-verdict bad">Hotter than the cosmic background radiation: this black hole loses mass. No black hole this light has been observed.</div>';
  $("out").innerHTML = h;
  $("val-m").textContent = mass(st.M);
  $("legend").innerHTML = '<span style="color:' + pal.b + '"><i></i>temperature of a black hole</span><span style="color:' + pal.warn + '">● the chosen mass</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-m").value = Math.log10(st.M); }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.M = Math.max(1e8, Math.min(2.6e40, st.M)); sync(); update(); }
$("rng-m").addEventListener("input", (e) => set({ M: Math.pow(10, parseFloat(e.target.value)) }));
for (const [id, M] of [["mountain", 1e12], ["moon", 7.342e22], ["earth", 5.972e24], ["sun", MSUN], ["sgr", 4.3e6 * MSUN], ["m87", 6.5e9 * MSUN]]) $("btn-" + id).addEventListener("click", () => set({ M }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, bh, MCMB, MSUN }; // for tests
