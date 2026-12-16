// One flat spacetime with two particles and their clocks, drawn with a coordinate grid that the sliders deform.
import { $, canvas2d, fit, num, frame, tag, start } from "../toy.js";
import * as P from "./physics.js";

Shell.init({ root: "../", active: "coordlabels", title: "Coordinates as labels", subtitle: "the same events in different coordinate systems" });

const { A, B, AMAX, BMAX } = P;
const VIEW = { x0: -0.7, x1: 5.1, t0: -0.6, t1: 4.7 }, TEND = 4.35;   // the part of the spacetime that is drawn, in coordinates 1
const PRESETS = [{ a: 0, b: 0 }, { a: 0.24, b: 0.31 }, { a: -0.3, b: -0.4 }];
const st = { a: 0, b: 0 };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());
const f2 = (x) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace("-", "−"), f3 = (x) => x.toFixed(3);
const pair = (c) => "(" + f2(c[0]) + ", " + f2(c[1]) + ")";
const undeformed = () => st.a === 0 && st.b === 0;

// everything that the page shows, computed from the state
function values() {
  const ev = P.crossing(A, B), co = P.toCoords(st, ev[0], ev[1]);
  return {
    event: ev, coords: co, point23: P.toEvent(st, 2, 3),
    tauA: P.reading(A, ev[1]), tauB: P.reading(B, ev[1]), tauAin: P.readingIn(st, A, ev[1]), tauBin: P.readingIn(st, B, ev[1]),
    jmin: 1 - Math.abs(st.a * st.b) * P.K,
  };
}

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), v = values();
  const L = 52, R = W - 16, T = 100, Bm = H - 78, vw = VIEW.x1 - VIEW.x0, vh = VIEW.t1 - VIEW.t0;
  const sc = Math.max(8, Math.min((R - L) / vw, (Bm - T) / vh)), pw = vw * sc, ph = vh * sc, px = L + Math.max(0, (R - L - pw) / 2), py = T + Math.max(0, (Bm - T - ph) / 2);
  const X = (x) => px + (x - VIEW.x0) * sc, Y = (t) => py + ph - (t - VIEW.t0) * sc;
  // the coordinate grid: lines of constant first coordinate and lines of constant second coordinate
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  ctx.strokeStyle = pal.faint; ctx.lineWidth = 1; ctx.globalAlpha = 0.75;
  for (let k = -6; k <= 11; k++) {
    ctx.beginPath(); for (let i = 0; i <= 160; i++) { const q = -4 + 12 * i / 160, e = P.toEvent(st, k, q); if (i) ctx.lineTo(X(e[0]), Y(e[1])); else ctx.moveTo(X(e[0]), Y(e[1])); } ctx.stroke();
    ctx.beginPath(); for (let i = 0; i <= 240; i++) { const p = -6 + 17 * i / 240, e = P.toEvent(st, p, k); if (i) ctx.lineTo(X(e[0]), Y(e[1])); else ctx.moveTo(X(e[0]), Y(e[1])); } ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = pal.border; ctx.strokeRect(px, py, pw, ph);
  // the numbers of the grid lines, where the lines meet the lower and the left edge
  ctx.fillStyle = pal.dim;
  for (let k = -6; k <= 11; k++) {
    const q = VIEW.t0 - st.b * Math.sin(P.K * k), x = k + st.a * q;
    if (x > VIEW.x0 + 0.08 && x < VIEW.x1 - 0.08) { ctx.textAlign = "center"; ctx.fillText(String(k).replace("-", "−"), X(x), py + ph + 13); }
    const p = VIEW.x0 - st.a * k, t = k + st.b * Math.sin(P.K * p);
    if (t > VIEW.t0 + 0.08 && t < VIEW.t1 - 0.08) { ctx.textAlign = "right"; ctx.fillText(String(k).replace("-", "−"), px - 7, Y(t)); }
  }
  ctx.textAlign = "center"; ctx.fillText("first coordinate", px + pw / 2, py + ph + 32);
  ctx.save(); ctx.translate(px - 34, py + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText("second coordinate", 0, 0); ctx.restore();
  // the two particles and the marks of their clocks
  const tc = v.event[1], used = [];                                // rectangles that are taken by labels
  const particle = (w, col, name) => {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.25;
    ctx.beginPath(); ctx.moveTo(X(w.x0), Y(w.t0)); ctx.lineTo(X(P.position(w, TEND)), Y(TEND)); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(w.x0), Y(w.t0), 4, 0, 2 * Math.PI); ctx.fill();
    const n = Math.hypot(1, w.v), nx = 1 / n, ny = w.v / n;       // unit normal of the line on the screen
    for (let j = 0; ; j++) {
      const tau = j / 2, t = P.timeOfReading(w, tau); if (t > TEND - 0.05) break;
      const x = X(P.position(w, t)), y = Y(t), whole = j % 2 === 0, h = whole ? 6 : 3, side = w.v > 0 || t < tc ? -1 : 1;   // side of the label, chosen to keep the surroundings of the collision free
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - h * nx, y - h * ny); ctx.lineTo(x + h * nx, y + h * ny); ctx.stroke();
      if (whole) { ctx.textAlign = "center"; tag(ctx, String(tau), x + side * 17 * nx, y + side * 17 * ny, col, pal.bg); used.push([x + side * 17 * nx - 8, y + side * 17 * ny - 9, 16, 18]); }
    }
    ctx.font = "600 13px Inter, sans-serif"; ctx.textAlign = "center"; tag(ctx, name, X(P.position(w, TEND)), Y(TEND) - 13, col, pal.bg); ctx.font = "12px Inter, sans-serif";
  };
  particle(A, pal.a, "A"); particle(B, pal.b, "B");
  // the collision, and the point with the coordinates (2, 3) of the current system
  const cx = X(v.event[0]), cy = Y(v.event[1]), ox = X(v.point23[0]), oy = Y(v.point23[1]);
  ctx.fillStyle = pal.text; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, 2 * Math.PI); ctx.fill();
  ctx.strokeStyle = pal.warn; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ox, oy, 8, 0, 2 * Math.PI); ctx.stroke();
  // The label of the collision is on the side away from the circle. The label of the circle takes the first free place around it.
  const left = ox >= cx - 4, wc = ctx.measureText("collision").width, wo = ctx.measureText("(2, 3)").width;
  ctx.textAlign = left ? "right" : "left"; tag(ctx, "collision", cx + (left ? -16 : 16), cy, pal.text, pal.bg);
  used.push([left ? cx - 19 - wc : cx + 13, cy - 9, wc + 6, 18], [cx - 7, cy - 7, 14, 14]);
  const free = (x, y) => used.every((r) => x + wo / 2 + 4 < r[0] || x - wo / 2 - 4 > r[0] + r[2] || y + 9 < r[1] || y - 9 > r[1] + r[3]);
  const d = 14 + wo / 2, s = left ? 1 : -1, up = oy <= cy ? -1 : 1;
  const places = [[s * d, 0], [0, up * 21], [s * d, up * 14], [0, -up * 21], [-s * d, 0], [s * d, -up * 14], [s * (d + 24), 0]];
  const pl = places.find((q) => free(ox + q[0], oy + q[1])) || places[0];
  ctx.textAlign = "center"; tag(ctx, "(2, 3)", ox + pl[0], oy + pl[1], pal.warn, pal.bg);
}

function updateOut() {
  const v = values(), row = (a, b) => "<tr><td>" + a + "</td><td>" + b + "</td></tr>", same = undeformed();
  let h = '<table class="ty-tab">';
  h += row("Coordinates of the collision", pair(v.coords));
  h += row("Event with the coordinates (2, 3)", same ? "the collision" : "not the collision");
  h += "</table>" + '<table class="ty-tab"><tr><th></th><th>clock A</th><th>clock B</th></tr>';
  h += "<tr><td>Reading at the collision, Δt √(1 − v²)</td><td>" + f3(v.tauA) + "</td><td>" + f3(v.tauB) + "</td></tr>";
  h += "<tr><td>The same, computed in these coordinates</td><td>" + f3(v.tauAin) + "</td><td>" + f3(v.tauBin) + "</td></tr></table>";
  h += '<div class="ty-verdict">' + (same ? "In coordinates 1 the collision has the coordinates (2, 3). " : "In this coordinate system the collision has the coordinates " + pair(v.coords) + ", and the coordinates (2, 3) label a different event. ");
  h += "At the collision clock A shows " + f3(v.tauAin) + " and clock B shows " + f3(v.tauBin) + ". The coordinates of the collision depend on the coordinate system. The fact that the particles collide and the readings of the clocks at the collision do not.</div>";
  $("out").innerHTML = h;
  $("val-a").textContent = "a = " + num(st.a, 2); $("val-b").textContent = "b = " + num(st.b, 2);
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>particle A and the readings of its clock</span><span style="color:' + pal.b + '"><i></i>particle B and the readings of its clock</span>' +
    '<span style="color:' + pal.text + '">● the collision</span><span style="color:' + pal.warn + '">○ the point with the coordinates (2, 3)</span><span><i style="border-top-width:1px"></i>coordinate grid</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-a").value = st.a; $("rng-b").value = st.b; }
function update() { draw(); updateOut(); }
function set(o) {
  Object.assign(st, o);
  st.a = Math.max(-AMAX, Math.min(AMAX, st.a)); st.b = Math.max(-BMAX, Math.min(BMAX, st.b));
  sync(); update();
}
$("rng-a").addEventListener("input", (e) => set({ a: parseFloat(e.target.value) }));
$("rng-b").addEventListener("input", (e) => set({ b: parseFloat(e.target.value) }));
PRESETS.forEach((p, i) => $("btn-" + (i + 1)).addEventListener("click", () => set(p)));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, values, PRESETS, ...P }; // for tests
