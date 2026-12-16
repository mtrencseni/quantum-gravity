// Orbit of Mercury app: integrates the orbit equation of a test body in the Schwarzschild geometry
// and measures the advance of the perihelion.
Shell.init({ root: "../", active: "mercury", title: "Orbit of Mercury", subtitle: "the advance of the perihelion in general relativity" });

const $ = (id) => document.getElementById(id);

// ----------------------------------------------------------------------------- constants (SI units)
const G = 6.6743e-11, M_SUN = 1.98841e30, C = 299792458;
const A_MERCURY = 5.79e10, E_MERCURY = 0.206, PERIOD_DAYS = 87.969;
const RS_HALF = G * M_SUN / (C * C);                       // GM/c² in meters
const EPS_MERCURY = RS_HALF / A_MERCURY;                   // ε = GM/(c² a)
const EPS_MAX = 0.03;
const ARCSEC = 180 * 3600 / Math.PI;                       // arcseconds per radian
const formula = (eps, e) => 6 * Math.PI * eps / (1 - e * e);
const MERCURY = {
  rsHalf: RS_HALF, eps: EPS_MERCURY,
  dphi: formula(EPS_MERCURY, E_MERCURY),
  orbitsPerCentury: Math.round(36525 / PERIOD_DAYS),
};
MERCURY.arcsecPerCentury = MERCURY.dphi * MERCURY.orbitsPerCentury * ARCSEC;

// ----------------------------------------------------------------------------- integration
// Lengths are in units of a.  The closest and farthest distances are fixed at a(1 − e) and a(1 + e),
// which determines k = GM a/L².  The equation is u'' + u = k + 3 ε u², with u = a/r and ' = d/dφ.
// The time is integrated along with it: dt = r² dφ (in arbitrary units).
const STEPS = 4096;   // integration steps per turn of 2π
const SKIP = 4;       // every fourth step is stored for drawing
function compute({ eps, e, gr, orbits }) {
  const E = gr ? eps : 0;
  const u1 = 1 / (1 + e), u2 = 1 / (1 - e);
  const k = (u1 + u2) / 2 + E * u1 * u2 - E * (u1 + u2) * (u1 + u2);
  const acc = (u) => k - u + 3 * E * u * u;
  const step = (s, h) => {
    const [u, v] = s;
    const k1u = v, k1v = acc(u), k1t = 1 / (u * u);
    const ua = u + 0.5 * h * k1u, va = v + 0.5 * h * k1v;
    const k2u = va, k2v = acc(ua), k2t = 1 / (ua * ua);
    const ub = u + 0.5 * h * k2u, vb = v + 0.5 * h * k2v;
    const k3u = vb, k3v = acc(ub), k3t = 1 / (ub * ub);
    const uc = u + h * k3u, vc = v + h * k3v;
    const k4u = vc, k4v = acc(uc), k4t = 1 / (uc * uc);
    return [u + h * (k1u + 2 * k2u + 2 * k3u + k4u) / 6, v + h * (k1v + 2 * k2v + 2 * k3v + k4v) / 6, s[2] + h * (k1t + 2 * k2t + 2 * k3t + k4t) / 6];
  };
  const h = 2 * Math.PI / STEPS, circular = e < 1e-3;
  let s = [u2, 0, 0], n = 0, period = 0;
  const phi = [0], r = [1 / u2], t = [0];
  const peri = [{ phi: 0, r: 1 / u2, t: 0 }];
  const cap = orbits * STEPS * 8;
  for (;;) {
    const sn = step(s, h);
    if (!circular && s[1] > 0 && sn[1] <= 0) {
      // u' changes sign from + to −: a perihelion lies inside this step.  Find it by bisection.
      let lo = 0, hi = 1;
      for (let i = 0; i < 52; i++) { const mid = 0.5 * (lo + hi); if (step(s, mid * h)[1] > 0) lo = mid; else hi = mid; }
      const f = 0.5 * (lo + hi), p = step(s, f * h);
      peri.push({ phi: (n + f) * h, r: 1 / p[0], t: p[2] });
      if (peri.length - 1 >= orbits) { phi.push((n + f) * h); r.push(1 / p[0]); t.push(p[2]); break; }
    }
    s = sn; n++;
    if (n === STEPS) period = s[2];
    const last = (circular && n >= orbits * STEPS) || n >= cap;
    if (n % SKIP === 0 || last) { phi.push(n * h); r.push(1 / s[0]); t.push(s[2]); }
    if (last) break;
  }
  if (!circular && peri.length > 1) period = peri[1].t;
  const measured = peri.length > 1 ? peri[1].phi - peri[0].phi - 2 * Math.PI : NaN;
  // all advances (they should be equal); the largest deviation from the first is a check of the integration
  let spread = 0;
  for (let i = 2; i < peri.length; i++) spread = Math.max(spread, Math.abs(peri[i].phi - peri[i - 1].phi - 2 * Math.PI - measured));
  const form = gr ? formula(eps, e) : 0;
  return { eps, e, gr, orbits, circular, phi, r, t, peri, period, tEnd: t[t.length - 1], measured, spread, formula: form, ratio: gr && !circular ? measured / form : NaN };
}

// ----------------------------------------------------------------------------- state
const st = {
  eps: 0.01, e: 0.5, gr: true, orbits: 8, speed: 0.5,
  playing: true,
  time: 0,            // elapsed time in units of the period (the time from one perihelion to the next)
  orbit: null,
};

// ----------------------------------------------------------------------------- formatting
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
function num(x, sig) {
  sig = sig || 3;
  if (!isFinite(x)) return "–";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 1e4 || a < 1e-3) {
    const [m, ex] = x.toExponential(sig - 1).split("e");
    return m.replace("-", "−") + "·10" + String(parseInt(ex, 10)).split("").map((ch) => SUP[ch]).join("");
  }
  return x.toPrecision(sig).replace("-", "−");
}
function angle(x) {
  if (!isFinite(x)) return "–";
  const a = Math.abs(x);
  if (a >= 1e-3) return num(x) + " rad = " + num(x * 180 / Math.PI) + "°";
  return num(x) + " rad = " + num(x * ARCSEC) + " arcseconds";
}

// ----------------------------------------------------------------------------- drawing
const canvas = $("canvas"), ctx = canvas.getContext("2d");
let pal = {}, W = 0, H = 0;
function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function readPalette() {
  pal = {
    bg: cssVar("--panel"), text: cssVar("--text"), dim: cssVar("--text-dim"), faint: cssVar("--text-faint"),
    orbit: cssVar("--accent"), peri: cssVar("--kind-a"), sun: cssVar("--warn"),
    font: getComputedStyle(document.body).fontFamily,
  };
}
function resize() {
  const r = $("view").getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = r.width; H = r.height;
  canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}

// index i and fraction f such that the time T lies between the stored points i and i + 1
function locate(o, T) {
  const t = o.t;
  if (T >= o.tEnd) return [t.length - 2, 1];
  let lo = 0, hi = t.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (t[mid] <= T) lo = mid; else hi = mid; }
  return [lo, (T - t[lo]) / (t[hi] - t[lo])];
}

function draw() {
  const o = st.orbit;
  if (!o || !W) return;
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2, sc = (Math.min(W, H) / 2 - 30) / (1 + o.e);
  const X = (r, ph) => cx + sc * r * Math.cos(ph), Y = (r, ph) => cy - sc * r * Math.sin(ph);
  const T = Math.min(st.time, o.orbits) * o.period;

  // the ellipse of Newton's theory with the same a and e, for comparison
  if (o.gr) {
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const ph = 2 * Math.PI * i / 360, r = (1 - o.e * o.e) / (1 + o.e * Math.cos(ph));
      if (i) ctx.lineTo(X(r, ph), Y(r, ph)); else ctx.moveTo(X(r, ph), Y(r, ph));
    }
    ctx.setLineDash([5, 4]); ctx.strokeStyle = pal.faint; ctx.lineWidth = 1.25; ctx.stroke(); ctx.setLineDash([]);
  }

  // the part of the orbit traced so far
  const [i0, f] = locate(o, T);
  const php = o.phi[i0] + f * (o.phi[i0 + 1] - o.phi[i0]);
  const rp = 1 / (1 / o.r[i0] + f * (1 / o.r[i0 + 1] - 1 / o.r[i0]));
  ctx.beginPath();
  ctx.moveTo(X(o.r[0], o.phi[0]), Y(o.r[0], o.phi[0]));
  for (let i = 1; i <= i0; i++) ctx.lineTo(X(o.r[i], o.phi[i]), Y(o.r[i], o.phi[i]));
  ctx.lineTo(X(rp, php), Y(rp, php));
  ctx.strokeStyle = pal.orbit; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.stroke();

  // perihelia reached so far: a line from the Sun and a dot
  const shown = o.peri.filter((p) => p.t <= T * (1 + 1e-12));
  const adv = isFinite(o.measured) ? o.measured : 0;
  const spacing = Math.abs(adv) * o.peri[0].r * sc;       // distance in pixels between successive perihelia
  const stride = spacing > 0 ? Math.ceil(15 / spacing) : Infinity;
  // numbers are left out when the perihelia go around the Sun more than once and would overlap
  const numbered = o.peri.length * Math.abs(adv) < 2 * Math.PI || o.peri.length * 15 < 2 * Math.PI * o.peri[0].r * sc;
  ctx.font = "600 11px " + pal.font; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  shown.forEach((p, kIdx) => {
    const x = X(p.r, p.phi), y = Y(p.r, p.phi);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y);
    ctx.strokeStyle = pal.peri; ctx.lineWidth = 1.25; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3.25, 0, 2 * Math.PI); ctx.fillStyle = pal.peri; ctx.fill();
    const lx = x + 13 * Math.cos(p.phi), ly = y - 13 * Math.sin(p.phi);
    if (stride < o.peri.length) { if (numbered && kIdx % stride === 0) ctx.fillText(String(kIdx), lx, ly); }
    else if (kIdx === 0) { const inside = x + 75 > W; ctx.textAlign = inside ? "right" : "left"; ctx.fillText(o.circular ? "start" : "perihelion", x + (inside ? -9 : 9), y - 10); ctx.textAlign = "center"; }
  });

  // the angle between the first two perihelion lines
  if (shown.length > 1 && adv > 0.04 && adv < 2 * Math.PI - 0.4) {
    const ra = Math.max(26, 0.5 * o.peri[0].r * sc);
    ctx.beginPath(); ctx.arc(cx, cy, ra, 0, -adv, true);
    ctx.strokeStyle = pal.peri; ctx.lineWidth = 1.25; ctx.stroke();
    ctx.fillStyle = pal.peri;
    ctx.fillText("Δφ", cx + (ra + 13) * Math.cos(adv / 2), cy - (ra + 13) * Math.sin(adv / 2));
  }

  // the Sun and the planet
  ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 2 * Math.PI); ctx.fillStyle = pal.sun; ctx.fill();
  ctx.beginPath(); ctx.arc(X(rp, php), Y(rp, php), 4.5, 0, 2 * Math.PI); ctx.fillStyle = pal.text; ctx.fill();
  ctx.strokeStyle = pal.bg; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = pal.dim; ctx.textAlign = "left"; ctx.font = "11px " + pal.font;
  ctx.fillText("Sun", cx + 10, cy + 12);

  let s = "Orbit " + Math.min(st.time, o.orbits).toFixed(2) + " of " + o.orbits + ". Perihelia reached: " + (shown.length - 1) + ".";
  if (!o.circular && stride >= o.peri.length) s += o.gr ? "<br>At this scale the perihelion lines lie on top of each other." : "<br>The perihelion lines lie on top of each other: the ellipse is closed.";
  if (o.circular) s += "<br>The orbit is a circle, so it has no perihelion.";
  if ($("status").innerHTML !== s) $("status").innerHTML = s;
}

// ----------------------------------------------------------------------------- readouts
function updateOut() {
  const o = st.orbit;
  let h = "";
  h += "<dt>measured from the integration</dt><dd>" + (o.circular ? "–" : angle(o.measured)) + "</dd>";
  h += "<dt>formula 6π ε / (1 − e²)</dt><dd>" + (o.gr ? angle(o.formula) : "0 (no correction in Newton's theory)") + "</dd>";
  h += "<dt>measured / formula</dt><dd>" + (isFinite(o.ratio) ? o.ratio.toFixed(4) : "–") + "</dd>";
  $("out").innerHTML = h;
  let note = "Measured: the angle between two successive perihelia minus 2π.";
  if (o.circular) note = "The orbit is a circle, so there is no perihelion to measure.";
  else if (!o.gr) note += " In Newton's theory this is zero up to the error of the integration: the ellipse is closed.";
  else if (Math.abs(o.ratio - 1) > 0.03) {
    note += " The formula is the first-order result in ε. At this ε the integrated value is larger " +
      (o.ratio >= 2 ? "by a factor of " + o.ratio.toFixed(1) + "." : "by " + Math.round(100 * (o.ratio - 1)) + " percent.");
  }
  $("out-note").textContent = note;
  fit();
}
function fillReal() {
  $("real-in").textContent = "Computed from G = " + num(G, 5) + " m³/(kg s²) (gravitational constant), M = " + num(M_SUN, 6) +
    " kg (mass of the Sun), c = 299792458 m/s (speed of light), a = " + num(A_MERCURY) + " m and e = " + E_MERCURY + ".";
  $("real").innerHTML =
    "<dt>ε = GM/(c² a)</dt><dd>" + num(MERCURY.eps) + "</dd>" +
    "<dt>Δφ = 6π ε / (1 − e²)</dt><dd>" + num(MERCURY.dphi) + " rad per orbit</dd>" +
    "<dt>orbits per century</dt><dd>" + MERCURY.orbitsPerCentury + "</dd>" +
    "<dt>advance per century</dt><dd>" + MERCURY.arcsecPerCentury.toFixed(1) + " arcseconds</dd>";
}

// ----------------------------------------------------------------------------- controls
const epsOfSlider = (v) => EPS_MERCURY * Math.pow(EPS_MAX / EPS_MERCURY, v / 1000);
const sliderOfEps = (eps) => Math.round(1000 * Math.log(eps / EPS_MERCURY) / Math.log(EPS_MAX / EPS_MERCURY));

function syncControls() {
  $("rng-eps").value = sliderOfEps(st.eps); $("rng-eps").disabled = !st.gr;
  $("rng-e").value = st.e; $("rng-n").value = st.orbits; $("rng-speed").value = st.speed;
  $("val-eps").textContent = num(st.eps);
  $("val-e").textContent = st.e.toFixed(3);
  $("val-n").textContent = st.orbits;
  $("val-speed").textContent = st.speed.toFixed(1);
  $("th-newton").classList.toggle("on", !st.gr); $("th-gr").classList.toggle("on", st.gr);
  $("pre-mercury").classList.toggle("on", st.gr && st.eps === EPS_MERCURY && st.e === E_MERCURY);
  $("pre-big").classList.toggle("on", st.gr && st.eps === 0.01 && st.e === 0.5);
  $("btn-play").textContent = st.playing ? "Pause" : "Play";
  $("leg-ref").hidden = !st.gr;
}
function recompute() {
  st.orbit = compute(st);
  st.time = Math.min(st.time, st.orbits);
  syncControls(); updateOut(); draw();
}
// Change any of eps, e, gr, orbits, speed, playing, time (time in orbits).
function set(o) {
  for (const key of ["eps", "e", "orbits", "speed", "time"]) if (key in o) st[key] = Number(o[key]);
  for (const key of ["gr", "playing"]) if (key in o) st[key] = Boolean(o[key]);
  st.eps = Math.min(EPS_MAX, Math.max(EPS_MERCURY, st.eps));
  st.e = Math.min(0.8, Math.max(0, st.e));
  st.orbits = Math.min(30, Math.max(1, Math.round(st.orbits)));
  st.time = Math.max(0, st.time);
  recompute();
  return summary();
}
function summary() {
  const o = st.orbit;
  return { eps: o.eps, e: o.e, gr: o.gr, orbits: o.orbits, time: st.time, playing: st.playing, measured: o.measured, formula: o.formula, ratio: o.ratio, spread: o.spread, perihelia: o.peri.length - 1 };
}
function preset(name) {
  if (name === "mercury") return set({ eps: EPS_MERCURY, e: E_MERCURY, gr: true, orbits: 3, time: 0 });
  return set({ eps: 0.01, e: 0.5, gr: true, orbits: 8, time: 0 });
}
const pause = () => set({ playing: false });
const play = () => set({ playing: true, time: st.time >= st.orbits ? 0 : st.time });
// Pause and show the orbit after x orbits (x = 2.5: halfway through the third orbit).
const setOrbit = (x) => set({ playing: false, time: x });

$("pre-mercury").addEventListener("click", () => preset("mercury"));
$("pre-big").addEventListener("click", () => preset("big"));
$("th-newton").addEventListener("click", () => set({ gr: false }));
$("th-gr").addEventListener("click", () => set({ gr: true }));
$("rng-eps").addEventListener("input", (ev) => set({ eps: epsOfSlider(Number(ev.target.value)) }));
$("rng-e").addEventListener("input", (ev) => set({ e: ev.target.value }));
$("rng-n").addEventListener("input", (ev) => set({ orbits: ev.target.value }));
$("rng-speed").addEventListener("input", (ev) => set({ speed: ev.target.value }));
$("btn-play").addEventListener("click", () => (st.playing ? pause() : play()));
$("btn-restart").addEventListener("click", () => set({ time: 0, playing: true }));
$("btn-end").addEventListener("click", () => setOrbit(st.orbits));

// ----------------------------------------------------------------------------- animation
let lastFrame = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (st.playing && st.orbit) {
    st.time += dt * st.speed;
    if (st.time >= st.orbits) { st.time = st.orbits; st.playing = false; syncControls(); }
    draw();
  }
  requestAnimationFrame(frame);
}

// ----------------------------------------------------------------------------- start
readPalette();
Shell.onTheme(() => { readPalette(); draw(); });
new ResizeObserver(resize).observe($("view"));
// Shrink the right column when its boxes are taller than the window, so that nothing needs scrolling.
function fit() {
  const side = $("side"), col = $("col");
  col.style.zoom = "";
  if (window.innerWidth <= 1000) return;
  const Hs = side.clientHeight, hc = col.scrollHeight;
  if (hc > Hs) col.style.zoom = Math.max(0.6, 0.995 * Hs / hc);
}
new ResizeObserver(fit).observe($("side"));
fillReal();
recompute();
fit();
resize();
requestAnimationFrame((now) => { lastFrame = now; requestAnimationFrame(frame); });

window.__app = { st, set, preset, pause, play, setOrbit, summary, compute, formula, MERCURY, constants: { G, M_SUN, C, A_MERCURY, E_MERCURY, PERIOD_DAYS } }; // for tests
