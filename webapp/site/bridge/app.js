// The Einstein-Rosen bridge at one moment: two sheets joined by a tube whose narrowest radius decreases from r_s to zero.
import { $, canvas2d, fit, num, frame, tag, start } from "../toy.js";

Shell.init({ root: "../", active: "bridge", title: "Einstein-Rosen bridge", subtitle: "the tube between the two exterior regions gets longer and narrower" });

const c = 299792458, RS = 2953.25;                      // r_s of one solar mass, in m
// Time on a clock at the middle of the tube since the moment (a), in units of r_s/c, when the radius there is x r_s.
// It is the integral of dr / sqrt(r_s/r - 1) from r to r_s; the whole time to r = 0 is (pi/2) r_s/c.
export const clock = (x) => Math.PI / 2 - Math.asin(Math.sqrt(x)) + Math.sqrt(x * (1 - x));
// The drawing (schematic): length of the straight part of the tube, and height of the flare at the radius rho.
export const tubeLength = (x) => 2.4 * (1 - x);
const flare = (x, rho) => 1.1 * Math.sqrt(Math.max(0, x * (rho - x)));
const st = { x: 1 };
let pal = {}, timer = 0;
const view = canvas2d($("canvas"), $("view"), () => draw());
const RHO_MAX = 2.8, TILT = 0.3;

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), x = st.x, Lt = tubeLength(x);
  const zmax = Lt / 2 + flare(x, RHO_MAX), s = Math.max(5, Math.min((W - 120) / (2 * RHO_MAX), (H - 200) / (2 * 2.5 + 2 * RHO_MAX * TILT))), cx = W / 2, cy = H / 2 + 20;
  const PX = (rho, phi) => cx + s * rho * Math.cos(phi), PY = (rho, phi, z) => cy - s * z + s * rho * Math.sin(phi) * TILT;
  const ring = (rho, z) => { ctx.beginPath(); ctx.ellipse(cx, cy - s * z, Math.max(0.5, s * rho), Math.max(0.2, s * rho * TILT), 0, 0, 2 * Math.PI); };
  const fillC = pal.dark ? "rgba(140,160,200,0.10)" : "rgba(60,90,150,0.07)";
  // the rings of one sheet, from the edge to the tube
  const rhos = []; for (let i = 0; i <= 9; i++) rhos.push(x + (RHO_MAX - x) * Math.pow(i / 9, 1.5));
  const sheet = (sign) => {
    ring(RHO_MAX, sign * zmax); ctx.fillStyle = fillC; ctx.fill();
    ctx.strokeStyle = pal.faint; ctx.lineWidth = 1;
    for (const rho of rhos) { if (rho < 0.02) continue; ring(rho, sign * (Lt / 2 + flare(x, rho))); ctx.stroke(); }
    for (let j = 0; j < 16; j++) {
      const phi = j * Math.PI / 8; ctx.beginPath();
      for (let i = 0; i <= 30; i++) { const rho = x + (RHO_MAX - x) * i / 30, z = sign * (Lt / 2 + flare(x, rho)); if (i) ctx.lineTo(PX(rho, phi), PY(rho, phi, z)); else ctx.moveTo(PX(rho, phi), PY(rho, phi, z)); }
      ctx.stroke();
    }
    ctx.strokeStyle = pal.dim; ctx.lineWidth = 1.5; ring(RHO_MAX, sign * zmax); ctx.stroke();
  };
  const tube = () => {
    if (Lt < 0.01) return;
    if (x < 0.0025) { ctx.strokeStyle = pal.warn; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - s * Lt / 2); ctx.lineTo(cx, cy + s * Lt / 2); ctx.stroke(); return; }
    ctx.fillStyle = fillC; ctx.fillRect(cx - s * x, cy - s * Lt / 2, 2 * s * x, s * Lt);
    ctx.strokeStyle = pal.faint; ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) { ring(x, -Lt / 2 + Lt * i / 6); ctx.stroke(); }
    for (let j = 0; j < 16; j++) { const phi = j * Math.PI / 8; ctx.beginPath(); ctx.moveTo(PX(x, phi), PY(x, phi, -Lt / 2)); ctx.lineTo(PX(x, phi), PY(x, phi, Lt / 2)); ctx.stroke(); }
    ctx.strokeStyle = pal.dim; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - s * x, cy - s * Lt / 2); ctx.lineTo(cx - s * x, cy + s * Lt / 2); ctx.moveTo(cx + s * x, cy - s * Lt / 2); ctx.lineTo(cx + s * x, cy + s * Lt / 2); ctx.stroke();
  };
  sheet(-1); tube(); sheet(1);
  // the horizons: the circles with r = r_s, one on each sheet
  const GREEN = "#009E73", zh = Lt / 2 + flare(x, 1);
  ctx.strokeStyle = GREEN; ctx.lineWidth = 2.5; ring(1, zh); ctx.stroke(); if (x < 0.995) { ring(1, -zh); ctx.stroke(); }
  // the narrowest circle
  if (x >= 0.0025 && x < 0.995) { ctx.strokeStyle = pal.warn; ctx.lineWidth = 2; ring(x, 0); ctx.stroke(); }
  // labels
  ctx.fillStyle = pal.text; ctx.textAlign = "left";
  const lx = cx + s * RHO_MAX * 0.72;
  ctx.fillText("exterior region 1", lx, cy - s * zmax - s * RHO_MAX * TILT * 0.45 - 16); ctx.fillText("exterior region 2", lx, cy + s * zmax + s * RHO_MAX * TILT * 0.95 + 14);
  ctx.textAlign = "left"; tag(ctx, x >= 0.995 ? "both horizons, r = r_s" : "horizon, r = r_s", cx + s + 10, cy - s * zh, GREEN, pal.bg);
  if (x < 0.995) tag(ctx, "horizon, r = r_s", cx + s + 10, cy + s * zh, GREEN, pal.bg);
  if (x < 0.0025) tag(ctx, "the radius is zero: singularity", cx + 12, cy, pal.warn, pal.bg);
  else if (x < 0.995 && s * zh > 16) tag(ctx, "narrowest circle, r = " + num(x, 2) + " r_s", cx + s * x + 10, cy, pal.warn, pal.bg);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center"; arrowR(ctx, cx + s * 1.7, cy - s * zmax_at(1.7), cx + s * 2.6, cy - s * zmax_at(2.6));
  ctx.fillText("r", cx + s * 2.6 + 8, cy - s * zmax_at(2.6) - 10);
  function zmax_at(rho) { return Lt / 2 + flare(x, rho); }
}
function arrowR(ctx, x0, y0, x1, y1) {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 7 * ux + 3 * uy, y1 - 7 * uy - 3 * ux); ctx.lineTo(x1 - 7 * ux - 3 * uy, y1 - 7 * uy + 3 * ux); ctx.closePath(); ctx.fill();
}

function updateOut() {
  const x = st.x, t = clock(x) * RS / c, total = (Math.PI / 2) * RS / c, row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Narrowest radius", num(x, 3) + " r_s = " + num(x * RS / 1000, 3) + " km") + row("Radius of the horizons, r_s", num(RS / 1000, 3) + " km");
  h += row("Time since (a), at the middle of the tube", num(t * 1e6, 3) + " µs") + row("Time left until the radius is zero", num((total - t) * 1e6, 3) + " µs") + "</table>";
  if (x >= 0.995) h += '<div class="ty-verdict">(a) The tube is at its widest. Its narrowest circle has the radius r_s, and both horizons are at this circle.</div>';
  else if (x >= 0.0025) h += '<div class="ty-verdict">(b) The tube is longer and narrower. The two horizons have moved apart, and the part of the tube between them is inside both.</div>';
  else h += '<div class="ty-verdict bad">(c) The radius of the tube has reached zero, and the two regions are no longer connected. Nothing that entered the tube has reached the other region.</div>';
  $("out").innerHTML = h;
  $("val-x").textContent = num(x, 2) + " r_s";
  $("btn-a").classList.toggle("on", x >= 0.995); $("btn-b").classList.toggle("on", Math.abs(x - 0.5) < 0.003); $("btn-c").classList.toggle("on", x < 0.0025);
  $("legend").innerHTML = '<span style="color:#009E73"><i></i>horizons</span><span style="color:' + pal.warn + '"><i></i>narrowest circle</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-x").value = st.x; }
function update() { draw(); updateOut(); }
function set(o, keep) { if (!keep) cancelAnimationFrame(timer); Object.assign(st, o); st.x = Math.max(0, Math.min(1, st.x)); sync(); update(); }
function play() {
  cancelAnimationFrame(timer);
  const t0 = performance.now();
  const tick = (t) => { const p = Math.min(1, (t - t0) / 6000); set({ x: 1 - p }, true); if (p < 1) timer = requestAnimationFrame(tick); };
  timer = requestAnimationFrame(tick);
}
$("rng-x").addEventListener("input", (e) => set({ x: parseFloat(e.target.value) }));
$("btn-a").addEventListener("click", () => set({ x: 1 }));
$("btn-b").addEventListener("click", () => set({ x: 0.5 }));
$("btn-c").addEventListener("click", () => set({ x: 0 }));
$("btn-play").addEventListener("click", play);
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, clock, tubeLength }; // for tests
