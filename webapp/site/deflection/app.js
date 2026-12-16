// Deflection app: paths of light or of a particle past the Sun, for the full weak-field metric and for its time part.
import { SUN, ARCSEC, integrate, formula } from "./physics.js";

Shell.init({ root: "../", active: "deflection", title: "Deflection past the Sun", subtitle: "light and slow particles in the weak-field metric" });

const $ = (id) => document.getElementById(id);
const B_MIN = 1.05, B_MAX = 6;

// ----------------------------------------------------------------------------- state
const st = {
  m: 0.02,          // strength GM/(c^2 R)
  b: 2,             // impact parameter in units of R, with sign (positive: above the Sun)
  v: 1,             // speed far away in units of c
  gamma: 1,         // 1: full metric, 0: time part only
  both: true, straight: true, fan: false,
};
const res = { full: null, time: null, formula: null, fan: [] };

function compute() {
  res.full = integrate({ m: st.m, gamma: 1, v: st.v, b: st.b });
  res.time = integrate({ m: st.m, gamma: 0, v: st.v, b: st.b });
  res.formula = formula(st.m, st.v, st.b);
  res.fan = [];
  if (st.fan) {
    for (let k = 1.5; k < 6.2; k += 1) for (const s of [1, -1]) {
      const o = { m: st.m, v: st.v, b: s * k, L: 1e4, eta: 0.04 };
      if (st.both || st.gamma === 1) res.fan.push({ gamma: 1, pts: integrate({ ...o, gamma: 1 }).pts });
      if (st.both || st.gamma === 0) res.fan.push({ gamma: 0, pts: integrate({ ...o, gamma: 0 }).pts });
    }
  }
}

// ----------------------------------------------------------------------------- formatting
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
function sci(x, digits) {
  const [a, e] = x.toExponential(digits).split("e");
  return a + "·10" + String(parseInt(e, 10)).split("").map((ch) => SUP[ch]).join("");
}
function num(x, sig = 4) {
  if (!isFinite(x)) return "–";
  const a = Math.abs(x);
  if (a !== 0 && a < 1e-3) return sci(x, sig - 1).replace("-", "−");
  return x.toPrecision(sig).replace("-", "−");
}
const deg = (r) => isFinite(r) ? (r * 180 / Math.PI).toFixed(Math.abs(r) < 0.1745 ? 2 : 1) + "°" : "–";

// ----------------------------------------------------------------------------- canvas
const canvas = $("canvas"), ctx = canvas.getContext("2d");
let W = 0, H = 0, S = 60, OX = 0, OY = 0, pal = {};
function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function readPalette() {
  const dark = Shell.theme() === "dark";
  pal = {
    bg: cssVar("--panel"), text: cssVar("--text"), dim: cssVar("--text-dim"), faint: cssVar("--text-faint"), border: cssVar("--border"),
    full: cssVar("--kind-a"), time: cssVar("--kind-b"),
    sun: dark ? "#f9ae58" : "#f2b33d", sunEdge: dark ? "#fbd08f" : "#c27c0e", sunText: "#3a2a08",
  };
}
function resize() {
  const r = $("view").getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(50, r.width); H = Math.max(50, r.height);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  S = Math.min(H / 13.2, W / 10.5);      // pixels per radius of the Sun
  OX = 0.38 * W; OY = H / 2;
  draw();
}
const px = (x) => OX + x * S, py = (y) => OY - y * S;

function strokePath(pts, color, width, alpha) {
  if (pts.length < 4) return;
  const xlo = -OX / S - 1, xhi = (W - OX) / S + 1, yhi = H / (2 * S) + 1;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = alpha; ctx.lineJoin = "round";
  ctx.beginPath();
  // the first stored point is far outside the view; the path is horizontal before it
  ctx.moveTo(px(xlo), py(pts[1]));
  for (let i = 0; i < pts.length; i += 2) {
    const x = Math.max(xlo - 30, Math.min(xhi + 30, pts[i])), y = Math.max(-yhi - 30, Math.min(yhi + 30, pts[i + 1]));
    ctx.lineTo(px(x), py(y));
  }
  ctx.stroke();
  ctx.restore();
}

function draw() {
  if (!res.full) return;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";

  // line through the center of the Sun, parallel to the incoming path
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
  ctx.beginPath(); ctx.moveTo(0, OY); ctx.lineTo(W, OY); ctx.stroke(); ctx.setLineDash([]);

  // undeflected straight line
  if (st.straight) {
    ctx.strokeStyle = pal.dim; ctx.lineWidth = 1; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(0, py(st.b)); ctx.lineTo(W, py(st.b)); ctx.stroke(); ctx.setLineDash([]);
  }

  // fan of paths
  for (const f of res.fan) strokePath(f.pts, f.gamma ? pal.full : pal.time, 1, 0.4);

  // the two main paths; the chosen metric is drawn last
  const order = st.gamma === 1 ? ["time", "full"] : ["full", "time"];
  for (const k of order) {
    const chosen = (k === "full") === (st.gamma === 1);
    if (!chosen && !st.both) continue;
    strokePath(res[k].pts, pal[k], chosen ? 2.5 : 1.75, 1);
  }

  // the Sun
  ctx.beginPath(); ctx.arc(OX, OY, S, 0, 2 * Math.PI);
  ctx.fillStyle = pal.sun; ctx.fill(); ctx.strokeStyle = pal.sunEdge; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = pal.sunText; ctx.textAlign = "center"; ctx.font = "600 13px Inter, sans-serif";
  ctx.fillText("Sun", OX, OY);
  // its radius R
  const ra = 1.0;
  ctx.strokeStyle = pal.sunText; ctx.lineWidth = 1; ctx.globalAlpha = 0.6;
  ctx.beginPath(); ctx.moveTo(OX + 0.3 * S * Math.cos(ra), OY + 0.3 * S * Math.sin(ra)); ctx.lineTo(OX + S * Math.cos(ra), OY + S * Math.sin(ra)); ctx.stroke();
  ctx.globalAlpha = 1; ctx.font = "12px Inter, sans-serif";
  ctx.fillText("R", OX + 0.65 * S * Math.cos(ra) + 10, OY + 0.65 * S * Math.sin(ra) - 2);

  // impact parameter b: distance between the incoming line and the line through the center
  const hx = Math.max(26, px(-OX / S) + 0.085 * W), hy = py(st.b);
  ctx.strokeStyle = pal.dim; ctx.fillStyle = pal.dim; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(hx, OY); ctx.lineTo(hx, hy); ctx.stroke();
  for (const [y, d] of [[OY, st.b > 0 ? -1 : 1], [hy, st.b > 0 ? 1 : -1]]) {
    ctx.beginPath(); ctx.moveTo(hx, y); ctx.lineTo(hx - 3.5, y + 7 * d); ctx.lineTo(hx + 3.5, y + 7 * d); ctx.closePath(); ctx.fill();
  }
  ctx.textAlign = "left"; ctx.fillStyle = pal.text;
  ctx.fillText("b = " + Math.abs(st.b).toFixed(2) + " R", hx + 9, (OY + hy) / 2);
  // handle on the incoming path, with an arrow for the direction of motion
  const col = st.gamma === 1 ? pal.full : pal.time;
  ctx.beginPath(); ctx.arc(hx, hy, 6, 0, 2 * Math.PI); ctx.fillStyle = pal.bg; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "left";
  ctx.fillText((st.v === 1 ? "light" : "particle, v = " + st.v.toFixed(2) + " c") + "  →", hx + 9, hy + (st.b > 0 ? -13 : 13));
}

// ----------------------------------------------------------------------------- readout
function updateOut() {
  const f = res.formula, dF = res.full.delta, dT = res.time.delta;
  const chosen = st.gamma === 1 ? res.full : res.time, d = chosen.delta, name = st.gamma === 1 ? "full metric" : "time part only";
  const sw = (c) => '<span class="df-sw" style="background:' + c + '"></span>';
  const row = (sel, label, a, b) => "<tr" + (sel ? ' class="sel"' : "") + "><td>" + label + "</td><td>" + num(a) + "</td><td>" + num(b) + "</td></tr>";
  let h = '<div class="df-big"><b>' + (isFinite(d) ? "δ = " + num(d) + " rad = " + deg(d) : "δ has no value") + '</b><div class="cap">measured on the integrated path, ' + name + "</div></div>";
  h += '<table class="df-tab"><tr><th>angles in rad</th><th>from the path</th><th>formula</th></tr>' +
    row(st.gamma === 0, sw(pal.time) + 'time part <span class="f">2GM/(b v²), Newton\'s value</span>', dT, f.time) +
    row(false, 'spatial part <span class="f">2GM/(b c²)</span>', dF - dT, f.space) +
    row(st.gamma === 1, sw(pal.full) + 'full metric <span class="f">the sum</span>', dF, f.full) + "</table>";
  h += '<dl class="df-kv"><dt>δ / Newton\'s value</dt><dd>' + num(d / f.time, 3) + " from the path, " + num((st.gamma === 1 ? f.full : f.time) / f.time, 3) + " from the formula</dd>" +
    "<dt>GM/(c²b)</dt><dd>" + num(st.m / Math.abs(st.b), 3) + "</dd></dl>";
  if (chosen.hit || res.full.hit || res.time.hit) h += '<div class="df-note warn">A path ends at the surface of the Sun, so it has no deflection angle. Lower the strength, or raise b or v.</div>';
  else if (Math.abs(d) > 0.3) h += '<div class="df-note warn">The angle is large, so the small-angle formula is not accurate here.</div>';
  h += '<div class="df-ref">Real Sun: G = 6.674·10⁻¹¹ m³/(kg s²), M = 1.988·10³⁰ kg, R = 6.957·10⁸ m, c = 2.998·10⁸ m/s, so GM/(c²R) = ' + sci(SUN.m, 2) +
    ". Light at the edge (b = R): δ = 4GM/(c²R) = " + sci(SUN.delta, 2) + " rad = " + (SUN.delta * ARCSEC).toFixed(2) +
    " arcseconds. Newton's value is half of that, " + (SUN.delta * ARCSEC / 2).toFixed(2) + " arcseconds.</div>";
  $("out").innerHTML = h;

  $("val-m").textContent = num(st.m, 2);
  $("val-b").textContent = Math.abs(st.b).toFixed(2) + " R";
  $("val-v").textContent = st.v.toFixed(2) + (st.v === 1 ? " (light)" : st.v <= 0.2 ? " (slow)" : "");
  $("btn-full").classList.toggle("on", st.gamma === 1);
  $("btn-time").classList.toggle("on", st.gamma === 0);
  $("btn-light").classList.toggle("on", st.v === 1);
  $("btn-slow").classList.toggle("on", st.v === 0.1);
  let lg = "";
  if (st.both || st.gamma === 1) lg += '<span style="color:' + pal.full + '"><i></i>full metric</span>';
  if (st.both || st.gamma === 0) lg += '<span style="color:' + pal.time + '"><i></i>time part only (Newton)</span>';
  if (st.straight) lg += '<span><i class="dash"></i>undeflected line</span>';
  $("legend").innerHTML = lg;
  fit();
}

// Shrink the right column if its boxes are taller than the window, so that nothing needs scrolling.
function fit() {
  const side = $("side"), col = $("col");
  col.style.zoom = "";
  if (window.innerWidth <= 1000) return;
  const Hs = side.clientHeight, h = col.scrollHeight;
  if (h > Hs) {
    let z = Math.max(0.6, Hs / h);
    col.style.zoom = z;
    for (let i = 0; i < 6 && col.getBoundingClientRect().height > Hs && z > 0.6; i++) { z *= 0.98; col.style.zoom = z; }
  }
}

function syncInputs() {
  $("rng-m").value = Math.log10(st.m);
  $("rng-b").value = Math.abs(st.b);
  $("rng-v").value = st.v;
  $("chk-both").checked = st.both; $("chk-straight").checked = st.straight; $("chk-fan").checked = st.fan;
}
function update() { compute(); draw(); updateOut(); }
// Sets some of the state values and refreshes everything.
function set(o) {
  Object.assign(st, o);
  st.m = Math.max(1e-3, Math.min(0.1, st.m));
  st.v = Math.max(0.05, Math.min(1, st.v));
  st.b = (st.b < 0 ? -1 : 1) * Math.max(B_MIN, Math.min(B_MAX, Math.abs(st.b)));
  syncInputs(); update();
}

// ----------------------------------------------------------------------------- controls
$("rng-m").addEventListener("input", (e) => set({ m: parseFloat(Math.pow(10, parseFloat(e.target.value)).toPrecision(3)) }));
$("rng-b").addEventListener("input", (e) => set({ b: (st.b < 0 ? -1 : 1) * parseFloat(e.target.value) }));
$("rng-v").addEventListener("input", (e) => set({ v: parseFloat(e.target.value) }));
$("btn-light").addEventListener("click", () => set({ v: 1, m: 0.02 }));
$("btn-slow").addEventListener("click", () => set({ v: 0.2, m: 0.001, b: 6 }));
$("btn-full").addEventListener("click", () => set({ gamma: 1 }));
$("btn-time").addEventListener("click", () => set({ gamma: 0 }));
$("chk-both").addEventListener("change", (e) => set({ both: e.target.checked }));
$("chk-straight").addEventListener("change", (e) => set({ straight: e.target.checked }));
$("chk-fan").addEventListener("change", (e) => set({ fan: e.target.checked }));

let dragging = false, raf = 0, pendingB = null;
function dragTo(e) {
  const r = canvas.getBoundingClientRect();
  let y = (OY - (e.clientY - r.top)) / S;
  if (Math.abs(y) < B_MIN) y = (y < 0 || (y === 0 && st.b < 0) ? -1 : 1) * B_MIN;
  pendingB = Math.round(y * 100) / 100;
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; set({ b: pendingB }); });
}
canvas.addEventListener("pointerdown", (e) => { if (e.button !== 0) return; dragging = true; canvas.setPointerCapture(e.pointerId); dragTo(e); });
canvas.addEventListener("pointermove", (e) => { if (dragging) dragTo(e); });
canvas.addEventListener("pointerup", () => { dragging = false; });
canvas.addEventListener("pointercancel", () => { dragging = false; });

// ----------------------------------------------------------------------------- start
readPalette();
Shell.onTheme(() => { readPalette(); draw(); updateOut(); });
syncInputs();
compute();
new ResizeObserver(resize).observe($("view"));
new ResizeObserver(fit).observe($("side"));
resize(); updateOut();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { draw(); fit(); });
window.__app = { st, res, set, update, SUN, integrate, formula }; // for tests
