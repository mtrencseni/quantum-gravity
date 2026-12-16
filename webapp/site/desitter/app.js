// The horizon of an observer in de Sitter space, and light sent toward the observer from inside and from beyond it.
import { $, canvas2d, fit, num, sci, big, frame, arrow, tag, start } from "../toy.js";
import { rng } from "../qsim.js";

Shell.init({ root: "../", active: "desitter", title: "Horizon in de Sitter space", subtitle: "why light from beyond the horizon never arrives" });

const G = 6.6743e-11, c = 299792458, hbar = 1.054571817e-34, LP2 = hbar * G / (c * c * c), YEAR = 3.15576e7, LY = 9.4607e15, MPC = 3.0857e22;
export const LAMBDA0 = 1.1e-52;                                    // value for our universe, in 1/m^2
export const ds = (Lam) => {
  const D = Math.sqrt(3 / Lam), Hr = c / D, A = 4 * Math.PI * D * D;
  return { Lam, D, H: Hr, Hkm: Hr * MPC / 1000, tH: 1 / Hr / YEAR, A, lgS: Math.log10(A / 4) - Math.log10(LP2) };
};
// Distances in units of the horizon distance, times in units of 1/H. The flash is sent at t = 0 from the distance d0.
export const source = (d0, t) => d0 * Math.exp(t);                 // the source moves with the expansion
export const light = (d0, t) => Math.max(0, 1 + (d0 - 1) * Math.exp(t));
export const arrival = (d0) => (d0 < 1 ? -Math.log(1 - d0) : Infinity);
const st = { lgL: Math.log10(LAMBDA0), d0: 0.7, t: 0 };
let pal = {}, timer = 0;
const view = canvas2d($("canvas"), $("view"), () => draw());
const DOTS = []; { const r = rng(5); for (let i = 0; i < 240; i++) { const d = 0.08 + 2.9 * Math.pow(r(), 1.3), a = 2 * Math.PI * r(); DOTS.push([d * Math.cos(a), d * Math.sin(a)]); } }

function draw() {
  if (!pal.bg) return;
  const { W, H } = view, ctx = frame(view, pal);
  const top = 112, split = H * 0.6, cx = W / 2, cy = (top + split) / 2, s = Math.max(10, Math.min((W - 60) / 4.4, (split - top - 30) / 2.5)), e = Math.exp(st.t);
  // space: gray beyond the horizon
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, split - top); ctx.clip();
  ctx.fillStyle = pal.alt; ctx.fillRect(0, top, W, split - top);
  ctx.fillStyle = pal.bg; ctx.beginPath(); ctx.arc(cx, cy, s, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = pal.faint;
  for (const [x, y] of DOTS) { ctx.beginPath(); ctx.arc(cx + s * x * e, cy + s * y * e, 2.5, 0, 2 * Math.PI); ctx.fill(); }
  const GREEN = "#009E73";
  ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.arc(cx, cy, s, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
  const xs = cx + s * source(st.d0, st.t), dl = light(st.d0, st.t), xl = cx + s * dl;
  ctx.fillStyle = pal.b; ctx.beginPath(); ctx.arc(xs, cy, 6, 0, 2 * Math.PI); ctx.fill();
  if (st.t > 0 && dl > 0) { ctx.fillStyle = pal.a; ctx.beginPath(); ctx.arc(xl, cy, 5, 0, 2 * Math.PI); ctx.fill(); }
  // the rates of change of the two distances
  const vs = source(st.d0, st.t), vl = dl - 1;
  if (xs < W - 20) arrow(ctx, xs, cy - 16, xs + Math.min(90, 46 * vs), cy - 16, pal.b, 2);
  if (dl > 0 && Math.abs(vl) > 0.02 && xl < W - 20) arrow(ctx, xl, cy + 16, xl + Math.max(-90, Math.min(90, 46 * vl)), cy + 16, pal.a, 2);
  ctx.fillStyle = pal.text; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 2 * Math.PI); ctx.fill();
  ctx.textAlign = "center"; tag(ctx, "observer", cx, cy + 34, pal.text, pal.bg);
  tag(ctx, "horizon", cx, cy - s - 14, GREEN, pal.alt);
  ctx.fillStyle = pal.dim; ctx.textAlign = "left"; ctx.fillText("beyond the horizon", 14, split - 14);
  ctx.restore();
  // distances against time
  const L = 90, R = W - 40, T = split + 30, B = H - 90, DM = 2.2, X = (t) => L + (R - L) * t / 3, Y = (d) => B - (B - T) * Math.min(DM, d) / DM;
  if (B - T > 50) {
    ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(L, T, R - L, B - T);
    ctx.fillStyle = pal.dim; ctx.textAlign = "center";
    for (let t = 0; t <= 3; t++) { ctx.beginPath(); ctx.moveTo(X(t), B); ctx.lineTo(X(t), B + 5); ctx.stroke(); ctx.fillText(t === 0 ? "0" : t + "/H", X(t), B + 16); }
    ctx.fillText("time since the flash", (L + R) / 2, B + 36);
    ctx.textAlign = "right"; ctx.fillText("0", L - 8, Y(0)); ctx.fillText("horizon", L - 8, Y(1)); ctx.fillText("2", L - 8, Y(2));
    ctx.save(); ctx.translate(16, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("distance", 0, 0); ctx.restore();
    ctx.strokeStyle = GREEN; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(L, Y(1)); ctx.lineTo(R, Y(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
    const curve = (fn, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2.25; ctx.beginPath(); for (let i = 0; i <= 300; i++) { const t = 3 * i / 300, d = fn(st.d0, t); if (i) ctx.lineTo(X(t), B - (B - T) * d / DM); else ctx.moveTo(X(t), B - (B - T) * d / DM); if (d <= 0) break; } ctx.stroke(); };
    curve(source, pal.b); curve(light, pal.a);
    ctx.restore();
    ctx.strokeStyle = pal.warn; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(st.t), T); ctx.lineTo(X(st.t), B); ctx.stroke();
  }
}

function updateOut() {
  const k = ds(Math.pow(10, st.lgL)), ta = arrival(st.d0), row = (a, v) => "<tr><td>" + a + "</td><td>" + v + "</td></tr>";
  let h = '<table class="ty-tab">';
  h += row("Cosmological constant Λ", sci(k.Lam, 1) + " m⁻²") + row("Rate of the expansion, H", num(k.Hkm, 3) + " km/s per Mpc") + row("1/H", num(k.tH, 3) + " years");
  h += row("Distance of the horizon, √(3/Λ)", num(k.D, 2) + " m") + row("The same, in light-years", num(k.D / LY, 3));
  h += row("Entropy of the horizon", big(k.lgS) + " k_B") + "</table>";
  h += '<table class="ty-tab">' + row("Source at the flash", num(st.d0 * k.D / LY, 3) + " light-years") + row("Source now", num(source(st.d0, st.t) * k.D / LY, 3) + " light-years");
  h += row("Light now", num(light(st.d0, st.t) * k.D / LY, 3) + " light-years") + row("The light arrives after", isFinite(ta) ? num(ta * k.tH, 3) + " years" : "never") + "</table>";
  if (st.d0 < 1) h += '<div class="ty-verdict">The source is inside the horizon. Its light comes closer, slowly at first, and arrives after ' + num(ta, 3) + " times 1/H. By then the source is at " + num(source(st.d0, ta), 3) + " times the horizon distance.</div>";
  else if (st.d0 === 1) h += '<div class="ty-verdict bad">The source is at the horizon. Its light stays at the same distance and does not arrive.</div>';
  else h += '<div class="ty-verdict bad">The source is beyond the horizon. The distance to its light grows, although the light moves toward the observer, and the light never arrives.</div>';
  $("out").innerHTML = h;
  $("val-l").textContent = sci(k.Lam, 1) + " m⁻²"; $("val-d").textContent = num(st.d0, 2) + " × horizon"; $("val-t").textContent = num(st.t, 2) + " / H";
  $("legend").innerHTML = '<span style="color:' + pal.b + '">● source of the light</span><span style="color:' + pal.a + '">● the flash of light</span><span style="color:#009E73"><i class="dash"></i>horizon</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-l").value = st.lgL; $("rng-d").value = st.d0; $("rng-t").value = st.t; }
function update() { draw(); updateOut(); }
function set(o, keep) {
  if (!keep) cancelAnimationFrame(timer);
  Object.assign(st, o);
  st.lgL = Math.max(-54, Math.min(-50, st.lgL)); st.d0 = Math.max(0.1, Math.min(1.6, st.d0)); st.t = Math.max(0, Math.min(3, st.t));
  sync(); update();
}
function play() {
  cancelAnimationFrame(timer);
  const t0 = performance.now(), end = Math.min(3, arrival(st.d0));
  const tick = (t) => { const v = Math.min(end, (t - t0) / 2500); set({ t: v }, true); if (v < end) timer = requestAnimationFrame(tick); };
  timer = requestAnimationFrame(tick);
}
$("rng-l").addEventListener("input", (e) => set({ lgL: parseFloat(e.target.value) }));
$("rng-d").addEventListener("input", (e) => set({ d0: parseFloat(e.target.value), t: 0 }));
$("rng-t").addEventListener("input", (e) => set({ t: parseFloat(e.target.value) }));
$("btn-ours").addEventListener("click", () => set({ lgL: Math.log10(LAMBDA0) }));
$("btn-play").addEventListener("click", play);
$("btn-in").addEventListener("click", () => { set({ d0: 0.7, t: 0 }); play(); });
$("btn-out").addEventListener("click", () => { set({ d0: 1.2, t: 0 }); play(); });
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, ds, source, light, arrival, LAMBDA0 }; // for tests
