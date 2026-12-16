// Two-slit model: amplitudes of two paths, their sum, and the effect of a record of the slit.
import { $, palette, canvas2d, fit, num, arrow, start } from "../toy.js";
import { XW, XS, YMAX, amps, prob } from "./physics.js";

Shell.init({ root: "../", active: "twoslit", title: "Two slits", subtitle: "amplitudes, interference and the record of the slit" });

const st = { lam: 2.4, d: 9, rec: 0, open: [true, true], y: 0, parts: false, hits: false };
let pal = {}, hits = [], raf = 0;
const XMAX = 128, PW = 8.5;            // world width; plot width per unit of probability
const view = canvas2d($("canvas"), $("view"), () => draw());
const small = canvas2d($("arrows"), $("arrows"), () => drawArrows());
let S = 1, OX = 0, OY = 0;
const px = (x) => OX + x * S, py = (y) => OY - y * S;

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  S = Math.min(W / (XMAX + 6), H / (2 * YMAX + 26)); OX = (W - XMAX * S) / 2; OY = H / 2 + 4;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const sy = [st.d / 2, -st.d / 2], gap = 0.9, col = [pal.a, pal.b];

  // paths from the source through the open slits to the chosen point
  for (let j = 0; j < 2; j++) if (st.open[j]) {
    ctx.strokeStyle = col[j]; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(px(4), py(0)); ctx.lineTo(px(XW), py(sy[j])); ctx.lineTo(px(XS), py(st.y)); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // source
  ctx.fillStyle = pal.text; ctx.beginPath(); ctx.arc(px(4), py(0), 4, 0, 2 * Math.PI); ctx.fill();
  ctx.textAlign = "center"; ctx.fillStyle = pal.dim; ctx.fillText("source", px(4), py(0) + 16);
  // wall with the two slits
  ctx.strokeStyle = pal.text; ctx.lineWidth = 4; ctx.lineCap = "butt";
  const cuts = [YMAX];
  for (let j = 0; j < 2; j++) if (st.open[j]) cuts.push(sy[j] + gap, sy[j] - gap);
  cuts.push(-YMAX);
  for (let i = 0; i < cuts.length; i += 2) { ctx.beginPath(); ctx.moveTo(px(XW), py(cuts[i])); ctx.lineTo(px(XW), py(cuts[i + 1])); ctx.stroke(); }
  ctx.textAlign = "right";
  for (let j = 0; j < 2; j++) { ctx.fillStyle = st.open[j] ? col[j] : pal.faint; ctx.fillText("slit " + (j + 1) + (st.open[j] ? "" : " (closed)"), px(XW) - 8, py(sy[j]) + (j === 0 ? -12 : 12)); }
  // screen and the brightness seen on it
  const x0 = px(XS), sw = Math.max(10, 5 * S);
  for (let yy = Math.ceil(py(YMAX)); yy <= py(-YMAX); yy++) {
    const p = prob(st, (OY - yy) / S).P / 4;
    ctx.fillStyle = pal.accent; ctx.globalAlpha = Math.min(1, Math.max(0, p)); ctx.fillRect(x0, yy, sw, 1);
  }
  ctx.globalAlpha = 1; ctx.strokeStyle = pal.text; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0, py(YMAX)); ctx.lineTo(x0, py(-YMAX)); ctx.stroke();
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(x0, py(YMAX), sw, 2 * YMAX * S);
  ctx.fillStyle = pal.dim; ctx.textAlign = "center"; ctx.fillText("screen", x0 + sw / 2, py(YMAX) - 10);
  // single particles
  if (st.hits) {
    const hx = x0 + sw + 6, hw = Math.max(26, 9 * S);
    ctx.strokeStyle = pal.border; ctx.strokeRect(hx, py(YMAX), hw, 2 * YMAX * S);
    ctx.fillStyle = pal.text;
    for (const h of hits) ctx.fillRect(hx + h.u * (hw - 2), py(h.y), 1.6, 1.6);
    ctx.fillStyle = pal.dim; ctx.fillText(hits.length + " hits", hx + hw / 2, py(-YMAX) + 12);
  }
  // probability curve to the right of the screen
  const xa = px(XS + (st.hits ? 19 : 9)), unit = PW * S;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(xa, py(YMAX)); ctx.lineTo(xa, py(-YMAX)); ctx.moveTo(xa, py(-YMAX)); ctx.lineTo(xa + 4.3 * unit, py(-YMAX)); ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "center";
  for (const v of [1, 2, 3, 4]) { ctx.fillText(String(v), xa + v * unit, py(-YMAX) + 12); ctx.beginPath(); ctx.moveTo(xa + v * unit, py(-YMAX)); ctx.lineTo(xa + v * unit, py(-YMAX) + 4); ctx.stroke(); }
  ctx.fillText("probability (1 = one slit at its maximum)", xa + 2.15 * unit, py(-YMAX) + 28);
  const curve = (f, color, width, dash) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []); ctx.beginPath();
    for (let y = -YMAX; y <= YMAX + 1e-9; y += 0.1) { const X = xa + f(prob(st, y)) * unit; if (y === -YMAX) ctx.moveTo(X, py(y)); else ctx.lineTo(X, py(y)); }
    ctx.stroke(); ctx.setLineDash([]);
  };
  if (st.parts) { if (st.open[0]) curve((p) => p.P1, pal.a, 1.25); if (st.open[1]) curve((p) => p.P2, pal.b, 1.25); }
  if (st.open[0] && st.open[1]) curve((p) => p.sum, pal.dim, 1.25, [5, 4]);
  curve((p) => p.P, pal.text, 2.25);
  // the chosen point
  const p = prob(st, st.y);
  ctx.strokeStyle = pal.accent; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(x0, py(st.y)); ctx.lineTo(xa + p.P * unit, py(st.y)); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = pal.accent; ctx.beginPath(); ctx.arc(xa + p.P * unit, py(st.y), 4.5, 0, 2 * Math.PI); ctx.fill();
  ctx.beginPath(); ctx.arc(x0, py(st.y), 4.5, 0, 2 * Math.PI); ctx.fill();
}

function drawArrows() {
  const { ctx, W, H } = small;
  if (!pal.bg) return;
  ctx.clearRect(0, 0, W, H);
  const p = prob(st, st.y), u = Math.min(W / 5, H / 2.5), cx = W * 0.3, cy = H / 2;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(8, cy); ctx.lineTo(W - 8, cy); ctx.moveTo(cx, 6); ctx.lineTo(cx, H - 6); ctx.stroke();
  ctx.font = "11px Inter, sans-serif"; ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("Re", W - 10, cy - 8); ctx.textAlign = "left"; ctx.fillText("Im", cx + 6, 12);
  const ax = p.a1 * u, bx = p.a2 * u * Math.cos(p.delta), by = p.a2 * u * Math.sin(p.delta);
  if (p.a1 > 0) arrow(ctx, cx, cy, cx + ax, cy, pal.a, 2.25);
  if (p.a2 > 0) arrow(ctx, cx + ax, cy, cx + ax + bx, cy - by, pal.b, 2.25);
  if (p.a1 > 0 && p.a2 > 0) arrow(ctx, cx, cy, cx + ax + bx, cy - by, pal.text, 3, 9);
}

function updateOut() {
  const p = prob(st, st.y), both = st.open[0] && st.open[1];
  const sw = (c) => '<span class="ty-sw" style="background:' + c + '"></span>';
  const deg = ((p.delta * 180 / Math.PI) % 360 + 360) % 360;
  let h = '<table class="ty-tab"><tr><th>at the chosen point</th><th>value</th></tr>' +
    "<tr><td>" + sw(pal.a) + "|ψ₁|², slit 1 alone</td><td>" + num(p.P1) + "</td></tr>" +
    "<tr><td>" + sw(pal.b) + "|ψ₂|², slit 2 alone</td><td>" + num(p.P2) + "</td></tr>" +
    "<tr><td>sum of the two probabilities</td><td>" + num(p.sum) + "</td></tr>" +
    (both ? "<tr><td>angle δ between the arrows</td><td>" + deg.toFixed(0) + "°</td></tr>" +
      "<tr><td>interference term" + (st.rec > 0 ? " × " + num(1 - st.rec, 2) : "") + "</td><td>" + num(p.inter) + "</td></tr>" : "") +
    '<tr class="sel"><td>' + sw(pal.text) + "probability P</td><td>" + num(p.P) + "</td></tr></table>";
  if (!st.open[0] && !st.open[1]) h += '<div class="ty-note">Both slits are closed. No particle reaches the screen.</div>';
  else if (!both) h += '<div class="ty-note">With one slit open there is one arrow and no interference.</div>';
  else if (st.rec >= 1) h += '<div class="ty-note">The record is complete. The probability is the sum of the two probabilities at every point.</div>';
  $("out").innerHTML = h;
  $("val-lam").textContent = st.lam.toFixed(2);
  $("val-d").textContent = st.d.toFixed(1);
  $("val-rec").textContent = st.rec === 0 ? "none" : st.rec === 1 ? "complete" : st.rec.toFixed(2);
  $("btn-s1").classList.toggle("on", st.open[0]); $("btn-s2").classList.toggle("on", st.open[1]);
  $("btn-s1").textContent = "Slit 1 " + (st.open[0] ? "open" : "closed"); $("btn-s2").textContent = "Slit 2 " + (st.open[1] ? "open" : "closed");
  let lg = '<span style="color:' + pal.text + '"><i></i>probability</span>';
  if (both) lg += '<span><i class="dash"></i>sum of the two probabilities</span>';
  if (st.parts) lg += '<span style="color:' + pal.a + '"><i></i>slit 1 alone</span><span style="color:' + pal.b + '"><i></i>slit 2 alone</span>';
  $("legend").innerHTML = lg;
  fit($("side"), $("col"));
}
function sync() {
  $("rng-lam").value = st.lam; $("rng-d").value = st.d; $("rng-rec").value = st.rec;
  $("chk-parts").checked = st.parts; $("chk-hits").checked = st.hits;
}
function update() { draw(); drawArrows(); updateOut(); }
function set(o) {
  const keep = o.y !== undefined && Object.keys(o).length === 1;
  Object.assign(st, o);
  st.y = Math.max(-YMAX, Math.min(YMAX, st.y));
  if (!keep) hits = [];
  sync(); update(); tick();
}
// one particle at a time, placed with the probability P
function tick() {
  if (!st.hits || raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    if (!st.hits) return;
    for (let i = 0; i < 12 && hits.length < 6000; i++) {
      const y = (Math.random() * 2 - 1) * YMAX;
      if (Math.random() * 4 < prob(st, y).P) hits.push({ y, u: Math.random() });
    }
    draw();
    if (hits.length < 6000) tick();
  });
}

$("rng-lam").addEventListener("input", (e) => set({ lam: parseFloat(e.target.value) }));
$("rng-d").addEventListener("input", (e) => set({ d: parseFloat(e.target.value) }));
$("rng-rec").addEventListener("input", (e) => set({ rec: parseFloat(e.target.value) }));
$("btn-s1").addEventListener("click", () => set({ open: [!st.open[0], st.open[1]] }));
$("btn-s2").addEventListener("click", () => set({ open: [st.open[0], !st.open[1]] }));
$("chk-parts").addEventListener("change", (e) => set({ parts: e.target.checked }));
$("chk-hits").addEventListener("change", (e) => set({ hits: e.target.checked }));

const canvas = $("canvas");
let dragging = false;
function pointer(e, down) {
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - OX) / S, y = (OY - (e.clientY - r.top)) / S;
  if (down && Math.abs(x - XW) < 5) {
    for (let j = 0; j < 2; j++) if (Math.abs(y - (j === 0 ? 1 : -1) * st.d / 2) < 2.5) { const o = st.open.slice(); o[j] = !o[j]; set({ open: o }); return false; }
  }
  set({ y: Math.round(y * 10) / 10 });
  return true;
}
canvas.addEventListener("pointerdown", (e) => { if (e.button !== 0) return; dragging = pointer(e, true); if (dragging) canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointermove", (e) => { if (dragging) pointer(e, false); });
canvas.addEventListener("pointerup", () => { dragging = false; });
canvas.addEventListener("pointercancel", () => { dragging = false; });

sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, prob, amps, hits: () => hits }; // for tests
