// Paths of light rays in the Schwarzschild metric. Units: r_s = 1.
import { $, palette, canvas2d, fit, num, start } from "../toy.js";

Shell.init({ root: "../", active: "photon", title: "Light rays near a black hole", subtitle: "deflected, circling or captured" });

export const BCRIT = 1.5 * Math.sqrt(3);     // critical aiming distance, in units of r_s
const U0 = 1 / 40;
// The ray comes from the far left at the height b. With u = 1/r and the angle psi measured from the incoming direction,
// the path satisfies u'' + u = (3/2) u^2. It is integrated until it is captured (u = 1) or has left again.
export function ray(b) {
  const h = 0.002, f = (u) => -u + 1.5 * u * u;
  let u = U0, psi = Math.asin(Math.min(1, b * U0)), w = Math.sqrt(Math.max(0, 1 / (b * b) - u * u + u * u * u)), umax = u, end = "leaves";
  const psi0 = psi, pts = [];
  const add = () => { const th = Math.PI - psi; pts.push([Math.cos(th) / u, Math.sin(th) / u]); };
  add();
  for (let i = 0; i < 400000; i++) {
    const k1u = w, k1w = f(u), k2u = w + 0.5 * h * k1w, k2w = f(u + 0.5 * h * k1u), k3u = w + 0.5 * h * k2w, k3w = f(u + 0.5 * h * k2u), k4u = w + h * k3w, k4w = f(u + h * k3u);
    u += h * (k1u + 2 * k2u + 2 * k3u + k4u) / 6; w += h * (k1w + 2 * k2w + 2 * k3w + k4w) / 6; psi += h;
    if (u > umax) umax = u;
    if (i % 5 === 0) add();
    if (u >= 1) { end = "captured"; break; }
    if (u <= U0 && w < 0) break;
    if (psi > 60) { end = "circles"; break; }
  }
  add();
  const deflection = psi + psi0 - Math.PI;
  return { pts, end, rmin: 1 / umax, deflection, turns: deflection / (2 * Math.PI) };
}
const st = { b: 3 };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const half = 13, sc = Math.min(W / (2 * half), H / (2 * 8.5)), cx = W / 2, cy = H / 2 + 20;
  const X = (x) => cx + x * sc, Y = (y) => cy - y * sc;
  const stroke = (pts, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => { if (i) ctx.lineTo(X(x), Y(y)); else ctx.moveTo(X(x), Y(y)); }); ctx.stroke(); };
  for (const b of [1, 2, 2.5, 3.5, 4.5, 6, 8, 10]) stroke(ray(b).pts, pal.faint, 1);
  ctx.strokeStyle = pal.a; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(cx, cy, 1.5 * sc, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = pal.dark ? "#000" : "#111"; ctx.beginPath(); ctx.arc(cx, cy, sc, 0, 2 * Math.PI); ctx.fill();
  if (pal.dark) { ctx.strokeStyle = pal.dim; ctx.lineWidth = 1; ctx.stroke(); }
  const r = ray(st.b);
  stroke(r.pts, pal.warn, 2.75);
  ctx.strokeStyle = pal.dim; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(-half), Y(st.b)); ctx.lineTo(X(0), Y(st.b)); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(0), Y(st.b)); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = pal.dim; ctx.textAlign = "left"; ctx.fillText("b", X(0) + 6, Y(st.b / 2));
}

function updateOut() {
  const r = ray(st.b), row = (k, v) => "<tr><td>" + k + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">' + row("Aiming distance b", num(st.b, 4) + " r_s") + row("Critical value", num(BCRIT, 4) + " r_s");
  if (r.end === "leaves") {
    h += row("Closest approach", num(r.rmin, 4) + " r_s") + row("Deflection", num(r.deflection * 180 / Math.PI, 3) + "°") + row("Formula for large b, 2 r_s/b", num(2 / st.b * 180 / Math.PI, 3) + "°");
    h += row("Turns around the black hole", num(r.turns, 2)) + "</table>";
    h += '<div class="ty-verdict">The ray passes the black hole and leaves' + (r.turns >= 0.5 ? " after going around it." : ", deflected toward it.") + "</div>";
  } else if (r.end === "captured") {
    h += "</table>" + '<div class="ty-verdict bad">The ray crosses the horizon and does not come out.</div>';
  } else h += "</table>" + '<div class="ty-verdict">The ray winds onto the circle r = 1.5 r_s.</div>';
  $("out").innerHTML = h;
  $("val-b").textContent = st.b.toFixed(3) + " r_s";
  $("legend").innerHTML = '<span style="color:' + pal.warn + '"><i></i>the chosen ray</span><span style="color:' + pal.a + '"><i class="dash"></i>r = 1.5 r_s</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-b").value = st.b; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.b = Math.max(0.2, Math.min(10, st.b)); sync(); update(); }
$("rng-b").addEventListener("input", (e) => set({ b: parseFloat(e.target.value) }));
$("btn-weak").addEventListener("click", () => set({ b: 8 }));
$("btn-close").addEventListener("click", () => set({ b: 3 }));
$("btn-crit").addEventListener("click", () => set({ b: 2.5985 }));
$("btn-cap").addEventListener("click", () => set({ b: 2.5 }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, ray, BCRIT }; // for tests
