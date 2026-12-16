// The expanding universe: galaxies seen from one of them, and the scale factor from the Friedmann equation.
import { $, canvas2d, fit, num, frame, arrow, tag, start } from "../toy.js";
import { rng } from "../qsim.js";
import { model, E2, fractions, time, accel, curve, hubbleTimeGyr, OR } from "./physics.js";

Shell.init({ root: "../", active: "expansion", title: "Expanding universe", subtitle: "Hubble's law and the scale factor from the Friedmann equation" });

const AMAX = 3, st = { OL: 0.685, H0: 67.4, a: 1, obs: -1 };
let pal = {}, timer = 0, tab = null, tabKey = "";
const view = canvas2d($("canvas"), $("view"), () => draw());
const DOTS = []; { const r = rng(11); for (let i = 0; i < 90; i++) DOTS.push([3.2 * (2 * r() - 1), 2.0 * (2 * r() - 1)]); }
const table = () => { const k = String(st.OL); if (k !== tabKey) { tab = curve(model(st.OL), AMAX); tabKey = k; } return tab; };

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal), m = model(st.OL), GREEN = "#009E73";
  const top = 96, split = H * 0.52, cx = W / 2, cy = (top + split) / 2, s = Math.min((W - 40) / 6.4, (split - top) / 2.6);
  const o = st.obs >= 0 ? DOTS[st.obs] : [0, 0], Hrel = Math.sqrt(E2(m, st.a));
  // galaxies
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, split - top); ctx.clip();
  for (let i = 0; i < DOTS.length; i++) {
    const wrap = (v, w) => ((v + w) % (2 * w) + 2 * w) % (2 * w) - w;   // the pattern repeats, so every observer is in the middle
    const dx = wrap(DOTS[i][0] - o[0], 3.2) * st.a, dy = wrap(DOTS[i][1] - o[1], 2.0) * st.a, x = cx + s * dx, y = cy + s * dy;
    if (i === st.obs) continue;
    const v = 0.11 * Hrel / Math.max(1, Hrel * 0.5);
    arrow(ctx, x, y, x + s * dx * v, y + s * dy * v, pal.b, 1.5, 5);
    ctx.fillStyle = pal.a; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 2 * Math.PI); ctx.fill();
  }
  ctx.fillStyle = pal.text; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 2 * Math.PI); ctx.fill();
  ctx.textAlign = "center"; tag(ctx, "observer", cx, cy + 16, pal.text, pal.bg);
  ctx.restore();
  // shares of the three parts at this a
  const f = fractions(m, st.a), L = 80, R = W - 40, by = split + 8, bh = 14;
  let x0 = L; const seg = (v, col, name) => { const w = (R - L) * v; ctx.fillStyle = col; ctx.fillRect(x0, by, w, bh); if (w > 70) { ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(name + " " + (100 * v).toFixed(v < 0.1 ? 1 : 0) + "%", x0 + w / 2, by + bh / 2 + 0.5); } x0 += w; };
  seg(f.r, pal.warn, "radiation"); seg(f.m, pal.a, "matter"); seg(f.L, GREEN, "Λ");
  ctx.fillStyle = pal.dim; ctx.textAlign = "right"; ctx.fillText("shares", L - 8, by + bh / 2);
  // a(t)
  const T = by + bh + 26, B = H - 78, tb = table(), tmax = tb[tb.length - 1][0], X = (t) => L + (R - L) * t / tmax, Y = (a) => B - (B - T) * a / AMAX, unit = hubbleTimeGyr(st.H0);
  if (B - T > 40) {
    ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(L, T, R - L, B - T);
    ctx.fillStyle = pal.dim; ctx.textAlign = "right";
    for (let a = 0; a <= AMAX; a++) ctx.fillText(String(a), L - 8, Y(a));
    ctx.save(); ctx.translate(18, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("scale factor a", 0, 0); ctx.restore();
    ctx.textAlign = "center";
    const stepG = tmax * unit > 60 ? 20 : tmax * unit > 30 ? 10 : 5;
    for (let g = 0; g <= tmax * unit; g += stepG) { const x = X(g / unit); ctx.strokeStyle = pal.border; ctx.beginPath(); ctx.moveTo(x, B); ctx.lineTo(x, B + 5); ctx.stroke(); ctx.fillText(String(g), x, B + 16); }
    ctx.fillText("time since a = 0, in billions of years", (L + R) / 2, B + 36);
    const t1 = time(m, 1);
    ctx.strokeStyle = pal.dim; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(X(t1), T); ctx.lineTo(X(t1), B); ctx.moveTo(L, Y(1)); ctx.lineTo(X(t1), Y(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.textAlign = "left"; tag(ctx, "today", X(t1) + 6, T + 12, pal.dim, pal.bg);
    ctx.strokeStyle = pal.a; ctx.lineWidth = 2.25; ctx.beginPath(); tb.forEach(([t, a], i) => { if (i) ctx.lineTo(X(t), Y(a)); else ctx.moveTo(X(t), Y(a)); }); ctx.stroke();
    const tn = time(m, st.a);
    ctx.fillStyle = pal.warn; ctx.beginPath(); ctx.arc(X(tn), Y(st.a), 5, 0, 2 * Math.PI); ctx.fill();
  }
}

function updateOut() {
  const m = model(st.OL), f = fractions(m, st.a), unit = hubbleTimeGyr(st.H0), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>", pct = (v) => (100 * v).toFixed(v < 0.1 ? 2 : 1) + "%";
  const age = time(m, 1) * unit, t = time(m, st.a) * unit, acc = accel(m, st.a);
  let h = '<table class="ty-tab">';
  h += row("Shares today: matter, Λ, radiation", pct(m.OM) + ", " + pct(m.OL) + ", " + pct(m.OR));
  h += row("1/H₀", num(unit, 3) + " billion years") + row("Age of the universe today", num(age, 3) + " billion years") + "</table>";
  h += '<table class="ty-tab">' + row("Time at this scale factor", t < 0.01 ? num(t * 1e9, 3) + " years" : num(t, 3) + " billion years");
  h += row("Rate of the expansion H", num(st.H0 * Math.sqrt(E2(m, st.a)), 3) + " km/s per Mpc");
  h += row("Shares: radiation, matter, Λ", pct(f.r) + ", " + pct(f.m) + ", " + pct(f.L)) + "</table>";
  h += '<div class="ty-verdict' + (acc > 0 ? "" : " bad") + '">' + (acc > 0 ? "The term with Λ is large enough here that the expansion speeds up." : "Matter and radiation slow the expansion down here.") + (st.obs >= 0 ? " The observer is now another galaxy, and it measures the same law: speeds away from it, in proportion to the distance." : "") + "</div>";
  $("out").innerHTML = h;
  $("val-l").textContent = pct(st.OL); $("val-h").textContent = num(st.H0, 3) + " km/s/Mpc"; $("val-a").textContent = num(st.a, 3);
  $("legend").innerHTML = '<span style="color:' + pal.a + '">● galaxies</span><span style="color:' + pal.b + '"><i></i>velocity seen by the observer</span><span style="color:' + pal.warn + '">● now</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-l").value = st.OL; $("rng-h").value = st.H0; $("rng-a").value = st.a; }
function update() { draw(); updateOut(); }
function set(o, keep) {
  if (!keep) cancelAnimationFrame(timer);
  Object.assign(st, o);
  st.OL = Math.max(0, Math.min(0.95, st.OL)); st.H0 = Math.max(50, Math.min(90, st.H0)); st.a = Math.max(0.02, Math.min(AMAX, st.a));
  sync(); update();
}
function play() {
  cancelAnimationFrame(timer);
  const t0 = performance.now(), tb = table(), tmax = tb[tb.length - 1][0];
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / 7000), tt = tmax * p;
    let i = 1; while (i < tb.length - 1 && tb[i][0] < tt) i++;
    const [ta, aa] = tb[i - 1], [tc, ac] = tb[i], a = aa + (ac - aa) * (tt - ta) / Math.max(1e-12, tc - ta);
    set({ a }, true); if (p < 1) timer = requestAnimationFrame(tick);
  };
  timer = requestAnimationFrame(tick);
}
$("rng-l").addEventListener("input", (e) => set({ OL: parseFloat(e.target.value) }));
$("rng-h").addEventListener("input", (e) => set({ H0: parseFloat(e.target.value) }));
$("rng-a").addEventListener("input", (e) => set({ a: parseFloat(e.target.value) }));
$("btn-ours").addEventListener("click", () => set({ OL: 0.685, H0: 67.4 }));
$("btn-matter").addEventListener("click", () => set({ OL: 0 }));
$("btn-today").addEventListener("click", () => set({ a: 1 }));
$("btn-play").addEventListener("click", play);
$("btn-obs").addEventListener("click", () => set({ obs: (st.obs + 37) % DOTS.length }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, model, E2, fractions, time, accel, hubbleTimeGyr, OR }; // for tests
