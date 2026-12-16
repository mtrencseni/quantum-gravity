// Alice and Bob: what Alice finds, depending on the size of her superposition and on two properties of the field.
import { $, palette, canvas2d, fit, arrow, start } from "../toy.js";
import { outcome } from "./physics.js";

Shell.init({ root: "../", active: "alicebob", title: "Alice and Bob", subtitle: "why a signal faster than light does not occur" });

const st = { q: 0.4, fluct: true, grav: true };
let pal = {};
const view = canvas2d($("canvas"), $("view"), () => draw());

function wavy(ctx, x0, y0, x1, y1, color) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(4, Math.round(L / 9)), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0);
  for (let i = 1; i <= n * 6; i++) { const s = i / (n * 6), a = 3.5 * Math.sin(s * n * 2 * Math.PI); ctx.lineTo(x0 + ux * L * s - uy * a, y0 + uy * L * s + ux * a); }
  ctx.stroke();
}
function strip(ctx, x, y, w, h, fringes) {
  ctx.fillStyle = pal.alt; ctx.fillRect(x, y, w, h);
  if (fringes) { ctx.fillStyle = pal.text; for (let i = 0; i < 7; i++) ctx.fillRect(x + w * (i + 0.25) / 7, y, w / 14, h); }
  else { ctx.fillStyle = pal.dim; ctx.globalAlpha = 0.55; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1; }
  ctx.strokeStyle = pal.text; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
}

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  const o = outcome(st);
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "center";
  const ax = W * 0.2, bx = W * 0.8, cy = Math.max(230, H * 0.34);
  // Alice: the two positions of her mass
  const sep = 26 + 30 * (Math.log10(st.q) + 1.5), rad = 8 + 4 * (Math.log10(st.q) + 1.5);
  ctx.strokeStyle = pal.dim; ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, cy - sep); ctx.lineTo(ax, cy + sep); ctx.stroke(); ctx.setLineDash([]);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(ax, cy + s * sep, rad, 0, 2 * Math.PI); ctx.fillStyle = pal.dim; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = pal.text; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = pal.text; ctx.font = "600 13px Inter, sans-serif"; ctx.fillText("Alice", ax, cy - sep - rad - 34);
  ctx.font = "12px Inter, sans-serif"; ctx.fillStyle = pal.dim; ctx.fillText("mass in two positions", ax, cy - sep - rad - 16);
  // Bob: the test mass and the two directions in which it would fall
  ctx.fillStyle = pal.text; ctx.font = "600 13px Inter, sans-serif"; ctx.fillText("Bob", bx, cy - 70);
  ctx.font = "12px Inter, sans-serif"; ctx.fillStyle = pal.dim; ctx.fillText("test mass", bx, cy - 52);
  const tilt = o.bobCan ? 16 : 3;
  arrow(ctx, bx - 8, cy, bx - 78, cy - tilt, pal.a, 2.25, 8); arrow(ctx, bx - 8, cy, bx - 78, cy + tilt, pal.a, 2.25, 8);
  ctx.beginPath(); ctx.arc(bx, cy, 7, 0, 2 * Math.PI); ctx.fillStyle = pal.text; ctx.fill();
  ctx.fillStyle = o.bobCan ? pal.a : pal.dim;
  ctx.fillText(o.bobCan ? "Bob can tell the two directions apart" : "Bob cannot tell the two directions apart", bx - 30, cy + 44);
  ctx.fillStyle = pal.dim; ctx.fillText(o.bobCan ? "his test mass records the position" : "the difference is below the fluctuations of the metric", bx - 30, cy + 62);
  // distance and the graviton
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax + 95, cy - 150); ctx.lineTo(bx + 10, cy - 150); ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.fillText("distance D, light needs the time D/c", (ax + bx) / 2 + 50, cy - 164);
  if (o.emits) {
    wavy(ctx, ax + rad + 6, cy + sep + 8, ax + 150, cy + sep + 78, pal.b);
    ctx.fillStyle = pal.b; ctx.textAlign = "left"; ctx.fillText("graviton: a record of the position", ax + 158, cy + sep + 82); ctx.textAlign = "center";
  } else {
    ctx.fillStyle = pal.dim; ctx.fillText(st.grav ? "no graviton is emitted" : "no gravitons exist", ax, cy + sep + rad + 22);
  }
  // Alice's result in the two cases
  const sy = Math.min(H - 150, cy + sep + 150), sw = Math.min(190, W * 0.24), sh = 34;
  ctx.fillStyle = pal.text; ctx.font = "600 13px Inter, sans-serif"; ctx.fillText("What Alice finds when she recombines", W / 2, sy - 44);
  ctx.font = "12px Inter, sans-serif";
  [["if Bob releases his test mass", o.release, W / 2 - sw * 0.7], ["if Bob does nothing", o.nothing, W / 2 + sw * 0.7]].forEach(([label, fr, x]) => {
    ctx.fillStyle = pal.dim; ctx.fillText(label, x, sy - 16);
    strip(ctx, x - sw / 2, sy, sw, sh, fr);
    ctx.fillStyle = pal.text; ctx.fillText(fr ? "interference" : "no interference", x, sy + sh + 16);
  });
  ctx.fillStyle = o.signal ? pal.warn : pal.dim; ctx.font = "600 13px Inter, sans-serif";
  ctx.fillText(o.signal ? "The two results differ: Alice can read Bob's choice" : "The two results are the same: Alice learns nothing about Bob's choice", W / 2, sy + sh + 48);
}

function updateOut() {
  const o = outcome(st);
  let v;
  if (o.signal) v = '<div class="ty-verdict bad"><b>Contradiction: a signal faster than light.</b><br>' +
    (o.emits ? "" : "Bob's test mass records the position of Alice's mass, and nothing else does. ") +
    "Alice finds no interference if Bob releases his test mass and interference if he does nothing. She reads his choice from her own result before light from Bob could reach her.<br>" +
    "Here the rule that a record removes interference is kept. If special relativity is kept instead, Alice finds interference although a record exists, which contradicts quantum mechanics.</div>";
  else if (o.emits) v = '<div class="ty-verdict"><b>No contradiction: no interference, whatever Bob does.</b><br>The superposition is large. Bob can determine the position, but Alice\'s recombination emits a graviton, which is a record of the position whether Bob acts or not.</div>';
  else v = '<div class="ty-verdict"><b>No contradiction: interference, whatever Bob does.</b><br>The superposition is small. Bob cannot determine the position, and no graviton is emitted. No record of the position exists.</div>';
  $("out").innerHTML = v + '<dl class="ty-kv"><dt>Bob can determine the position</dt><dd>' + (o.bobCan ? "yes" : "no") + "</dd><dt>Graviton emitted</dt><dd>" + (o.emits ? "yes" : "no") +
    "</dd><dt>Size relative to the threshold</dt><dd>" + st.q.toPrecision(2) + "</dd></dl>";
  $("val-q").textContent = st.q > 1 ? "large" : "small";
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>fall of Bob\'s test mass for the two positions</span><span style="color:' + pal.b + '"><i></i>graviton</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-q").value = Math.log10(st.q); $("chk-fluct").checked = st.fluct; $("chk-grav").checked = st.grav; }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.q = Math.max(0.0316, Math.min(31.6, st.q)); sync(); update(); }
$("rng-q").addEventListener("input", (e) => set({ q: Math.pow(10, parseFloat(e.target.value)) }));
$("chk-fluct").addEventListener("change", (e) => set({ fluct: e.target.checked }));
$("chk-grav").addEventListener("change", (e) => set({ grav: e.target.checked }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, outcome }; // for tests
