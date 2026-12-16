// Gravitational wave app: a ring of free particles in the xy plane under a wave that travels along z,
// and a detector with two perpendicular arms.
Shell.init({ root: "../", active: "gwave", title: "Gravitational wave", subtitle: "the two polarizations h₊ and h×, and what one detector measures" });

const $ = (id) => document.getElementById(id);
const RAD = Math.PI / 180;
const N_RING = 32;      // particles on the ring
const CHART_SPAN = 3;   // periods shown in the strip chart
const CHART_MAX = 0.6;  // vertical range of the strip chart, in units of 10^-21

// ----------------------------------------------------------------------------- state
// Amplitudes are in units of 10^-21.  Time t is in periods, so that omega t = 2 pi t.
const st = {
  Ap: 0.3, Ac: 0, phi: 0,   // amplitudes of h+ and hx, phase of hx relative to h+ in degrees
  psi: 0,                   // angle of arm 1 from the x axis, in degrees
  ex: 1,                    // exaggeration, in units of 10^21
  speed: 0.25,              // periods per second
  t: 0, playing: true, grid: false,
};

// ----------------------------------------------------------------------------- physics
const hPlus = (t) => st.Ap * Math.cos(2 * Math.PI * t);
const hCross = (t) => st.Ac * Math.cos(2 * Math.PI * t + st.phi * RAD);
// Detector signal s = (dL1 - dL2)/L = h+ cos 2psi + hx sin 2psi.
const signal = (t) => hPlus(t) * Math.cos(2 * st.psi * RAD) + hCross(t) * Math.sin(2 * st.psi * RAD);
// Fractional change of the length of an arm along the direction at angle a (radians): (1/2) h_ij n_i n_j.
const armChange = (a, t) => 0.5 * (hPlus(t) * Math.cos(2 * a) + hCross(t) * Math.sin(2 * a));
// Position of the particle with rest position (x, y) for strains hp, hc.
const displace = (x, y, hp, hc) => [x + 0.5 * (hp * x + hc * y), y + 0.5 * (hc * x - hp * y)];
// The same, as drawn at time t: the strains are multiplied by the exaggeration.
const drawnAt = (x, y, t) => displace(x, y, st.ex * hPlus(t), st.ex * hCross(t));
function ring(t) {
  const out = [];
  for (let i = 0; i < N_RING; i++) { const a = 2 * Math.PI * i / N_RING; out.push(drawnAt(Math.cos(a), Math.sin(a), t)); }
  return out;
}
function polygonArea(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - a[1] * b[0]; }
  return s / 2;
}
// Drawn arm lengths in units of L: the distance from the corner to the displaced end of each arm.
function arms(t) {
  const a = st.psi * RAD;
  const e1 = drawnAt(Math.cos(a), Math.sin(a), t), e2 = drawnAt(-Math.sin(a), Math.cos(a), t);
  return { end1: e1, end2: e2, len1: Math.hypot(e1[0], e1[1]), len2: Math.hypot(e2[0], e2[1]) };
}
// Direction along which distances are stretched the most at time t, in degrees in [0, 180), or null if h = 0.
function stretchAngle(t) {
  const hp = hPlus(t), hc = hCross(t);
  if (Math.hypot(hp, hc) < 1e-9) return null;
  let a = 0.5 * Math.atan2(hc, hp) / RAD;
  if (a < 0) a += 180;
  return a >= 179.95 ? 0 : a;
}

// ----------------------------------------------------------------------------- formatting
const fix = (x, d) => { const s = x.toFixed(d); return (parseFloat(s) === 0 ? s.replace("-", "") : s).replace("-", "−"); };
const signed = (x, d) => { const s = fix(x, d); return s[0] === "−" ? s : "+" + s; };

// ----------------------------------------------------------------------------- drawing
let pal = {};
function readPalette() {
  const cs = getComputedStyle(document.documentElement), v = (n) => cs.getPropertyValue(n).trim();
  pal = {
    panel: v("--panel"), text: v("--text"), dim: v("--text-dim"), faint: v("--text-faint"), border: v("--border"),
    accent: v("--accent"), hp: v("--kind-a"), hc: v("--kind-b"), warn: v("--warn"),
  };
}
function fitCanvas(c) {
  const r = c.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, r.width, r.height);
  return [g, r.width, r.height];
}

function drawView() {
  const [g, W, H] = fitCanvas($("canvas"));
  const cx = W / 2, cy = H / 2, R = 0.3 * Math.min(W, H), t = st.t;
  const px = (p) => [cx + R * p[0], cy - R * p[1]];
  g.font = "12px Inter, sans-serif"; g.lineCap = "round"; g.lineJoin = "round";

  // axes
  g.strokeStyle = pal.border; g.lineWidth = 1;
  g.beginPath(); g.moveTo(cx - 1.55 * R, cy); g.lineTo(cx + 1.55 * R, cy); g.moveTo(cx, cy + 1.55 * R); g.lineTo(cx, cy - 1.55 * R); g.stroke();
  g.fillStyle = pal.dim; g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText("x", cx + 1.55 * R + 6, cy); g.textAlign = "center"; g.fillText("y", cx, cy - 1.55 * R - 10);

  // more particles on a square grid
  if (st.grid) {
    g.fillStyle = pal.faint;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = i * 0.35, y = j * 0.35;
      if (Math.hypot(x, y) > 1.45) continue;
      const p = px(drawnAt(x, y, t));
      g.beginPath(); g.arc(p[0], p[1], 2, 0, 2 * Math.PI); g.fill();
    }
  }

  // ring at rest
  g.strokeStyle = pal.dim; g.lineWidth = 1; g.setLineDash([4, 4]);
  g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
  g.setLineDash([]);

  // direction of stretching at this time
  const sa = stretchAngle(t);
  if (sa !== null) {
    const c = Math.cos(sa * RAD), s = Math.sin(sa * RAD), a = px([-1.42 * c, -1.42 * s]), b = px([1.42 * c, 1.42 * s]);
    g.strokeStyle = pal.warn; g.lineWidth = 1.5; g.setLineDash([7, 5]);
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.setLineDash([]);
  }

  // the curve through the displaced ring
  g.strokeStyle = pal.faint; g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i <= 120; i++) { const a = 2 * Math.PI * i / 120, p = px(drawnAt(Math.cos(a), Math.sin(a), t)); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
  g.stroke();

  // detector: rest positions of the arm ends, then the arms
  const A = arms(t), a0 = st.psi * RAD, o = px([0, 0]);
  const rest = [px([Math.cos(a0), Math.sin(a0)]), px([-Math.sin(a0), Math.cos(a0)])];
  const ends = [px(A.end1), px(A.end2)];
  g.strokeStyle = pal.accent; g.lineWidth = 1;
  for (const p of rest) { g.beginPath(); g.arc(p[0], p[1], 6, 0, 2 * Math.PI); g.stroke(); }
  g.lineWidth = 3;
  for (const p of ends) { g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(p[0], p[1]); g.stroke(); }
  g.fillStyle = pal.accent;
  g.fillRect(o[0] - 4, o[1] - 4, 8, 8);

  // ring particles
  g.fillStyle = pal.text;
  for (const q of ring(t)) { const p = px(q); g.beginPath(); g.arc(p[0], p[1], 3.5, 0, 2 * Math.PI); g.fill(); }
  g.fillStyle = pal.accent;
  for (const p of ends) { g.beginPath(); g.arc(p[0], p[1], 5, 0, 2 * Math.PI); g.fill(); }

  // arm labels, placed beyond the arm ends
  g.font = "600 12px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  [A.end1, A.end2].forEach((e, i) => {
    const l = Math.hypot(e[0], e[1]) || 1, p = px([e[0] * (1 + 0.2 / l), e[1] * (1 + 0.2 / l)]);
    const txt = "arm " + (i + 1), w = g.measureText(txt).width + 8;
    g.fillStyle = pal.panel; g.fillRect(p[0] - w / 2, p[1] - 8, w, 16);
    g.fillStyle = pal.accent; g.fillText(txt, p[0], p[1]);
  });
}

function drawChart() {
  const [g, W, H] = fitCanvas($("chart"));
  const l = 40, r = 14, top = 8, bot = 22, w = W - l - r, h = H - top - bot, t1 = st.t, t0 = t1 - CHART_SPAN;
  const X = (t) => l + w * (t - t0) / CHART_SPAN, Y = (v) => top + h * (1 - (v + CHART_MAX) / (2 * CHART_MAX));
  g.font = "11px Inter, sans-serif"; g.lineJoin = "round";
  // horizontal lines and their values
  g.textAlign = "right"; g.textBaseline = "middle";
  for (const v of [-0.4, 0, 0.4]) {
    g.strokeStyle = pal.border; g.lineWidth = 1;
    g.beginPath(); g.moveTo(l, Y(v)); g.lineTo(l + w, Y(v)); g.stroke();
    g.fillStyle = pal.dim; g.fillText(fix(v, 1), l - 6, Y(v));
  }
  // one tick per period before now
  g.textAlign = "center"; g.textBaseline = "top";
  for (let k = 0; k <= CHART_SPAN; k++) {
    const x = X(t1 - k);
    g.strokeStyle = pal.border; g.beginPath(); g.moveTo(x, top + h); g.lineTo(x, top + h + 4); g.stroke();
    g.fillStyle = pal.dim; g.textAlign = k === 0 ? "right" : k === CHART_SPAN ? "left" : "center";
    g.fillText(k === 0 ? "now" : "−" + k + (k === 1 ? " period" : " periods"), k === 0 ? x + r - 2 : x, top + h + 7);
  }
  const curve = (f, color, lw) => {
    g.strokeStyle = color; g.lineWidth = lw; g.beginPath();
    const n = Math.max(60, Math.round(w / 2));
    for (let i = 0; i <= n; i++) { const t = t0 + CHART_SPAN * i / n; if (i) g.lineTo(X(t), Y(f(t))); else g.moveTo(X(t), Y(f(t))); }
    g.stroke();
    g.fillStyle = color; g.beginPath(); g.arc(X(t1), Y(f(t1)), lw + 1.5, 0, 2 * Math.PI); g.fill();
  };
  curve(hPlus, pal.hp, 1.5); curve(hCross, pal.hc, 1.5); curve(signal, pal.accent, 2.5);
}

// ----------------------------------------------------------------------------- panel
function updateReadout() {
  const t = st.t, hp = hPlus(t), hc = hCross(t), s = signal(t), a = st.psi * RAD;
  const c2 = Math.cos(2 * a), s2 = Math.sin(2 * a);
  let combo = "This detector measures s = " + fix(c2, 2) + " h₊ " + (parseFloat(s2.toFixed(2)) < 0 ? "− " : "+ ") + fix(Math.abs(s2), 2) + " h×.";
  if (Math.abs(c2) < 0.005) combo += " It does not respond to h₊.";
  if (Math.abs(s2) < 0.005) combo += " It does not respond to h×.";
  if ($("out-combo").textContent !== combo) $("out-combo").textContent = combo;
  const sa = stretchAngle(t), area = polygonArea(ring(t)) / polygonArea(ring0);
  $("readout").innerHTML =
    "<dt>h₊</dt><dd>" + signed(hp, 3) + "</dd><dt>h×</dt><dd>" + signed(hc, 3) + "</dd>" +
    "<dt>δL₁/L</dt><dd>" + signed(armChange(a, t), 3) + "</dd><dt>δL₂/L</dt><dd>" + signed(armChange(a + Math.PI / 2, t), 3) + "</dd>" +
    "<dt>s</dt><dd>" + signed(s, 3) + "</dd><dt>stretching at</dt><dd>" + (sa === null ? "–" : sa.toFixed(1) + "° from x") + "</dd>" +
    '<dt class="full">area of the drawn ring / area at rest</dt><dd>' + area.toFixed(3) + "</dd>";
  $("val-t").textContent = "t = " + (((st.t % 1) + 1) % 1).toFixed(2) + " periods";
  if (document.activeElement !== $("rng-t")) $("rng-t").value = ((st.t % 1) + 1) % 1;
}
const ring0 = (() => { const p = []; for (let i = 0; i < N_RING; i++) { const a = 2 * Math.PI * i / N_RING; p.push([Math.cos(a), Math.sin(a)]); } return p; })();

const PRESETS = {
  plus: { Ap: 0.3, Ac: 0, phi: 0 },
  cross: { Ap: 0, Ac: 0.3, phi: 0 },
  inphase: { Ap: 0.3, Ac: 0.3, phi: 0 },
  circular: { Ap: 0.3, Ac: 0.3, phi: 90 },
};
function updateControls() {
  $("rng-ap").value = st.Ap; $("val-ap").textContent = st.Ap.toFixed(2);
  $("rng-ac").value = st.Ac; $("val-ac").textContent = st.Ac.toFixed(2);
  $("rng-phi").value = st.phi; $("val-phi").textContent = st.phi.toFixed(0) + "°";
  $("rng-psi").value = st.psi; $("val-psi").textContent = (st.psi % 1 ? st.psi.toFixed(1) : st.psi.toFixed(0)) + "°";
  $("rng-ex").value = st.ex; $("val-ex").textContent = st.ex.toFixed(2) + " × 10²¹";
  $("rng-speed").value = st.speed; $("val-speed").textContent = st.speed.toFixed(2) + " periods/s";
  $("chk-grid").checked = st.grid;
  $("btn-play").textContent = st.playing ? "Pause" : "Play";
  $("rng-t").disabled = st.playing;
  $("t-hint").textContent = st.playing ? "Pause to set the time by hand." : "Drag the slider to set the time.";
  for (const b of document.querySelectorAll("[data-preset]")) {
    const p = PRESETS[b.dataset.preset];
    b.classList.toggle("on", p.Ap === st.Ap && p.Ac === st.Ac && (p.phi === st.phi || p.Ap === 0 || p.Ac === 0));
  }
  for (const b of document.querySelectorAll("[data-psi]")) b.classList.toggle("on", parseFloat(b.dataset.psi) === st.psi);
}
function redraw() { drawView(); drawChart(); updateReadout(); }
function set(o) { Object.assign(st, o); updateControls(); redraw(); fit(); }

const bind = (id, key) => $(id).addEventListener("input", (e) => set({ [key]: parseFloat(e.target.value) }));
bind("rng-ap", "Ap"); bind("rng-ac", "Ac"); bind("rng-phi", "phi"); bind("rng-psi", "psi"); bind("rng-ex", "ex"); bind("rng-speed", "speed");
$("rng-t").addEventListener("input", (e) => { if (!st.playing) set({ t: parseFloat(e.target.value) }); });
$("chk-grid").addEventListener("change", (e) => set({ grid: e.target.checked }));
$("btn-play").addEventListener("click", () => set({ playing: !st.playing }));
for (const b of document.querySelectorAll("[data-preset]")) b.addEventListener("click", () => set(PRESETS[b.dataset.preset]));
for (const b of document.querySelectorAll("[data-psi]")) b.addEventListener("click", () => set({ psi: parseFloat(b.dataset.psi) }));

// Shrink the right column when its boxes are taller than the window, so that nothing needs scrolling.
function fit() {
  const side = $("side"), col = $("col");
  col.style.zoom = "";
  if (window.innerWidth <= 1000) return;
  const H = side.clientHeight, h = col.scrollHeight;
  if (h > H) col.style.zoom = Math.max(0.6, H / h * 0.995);
}

// ----------------------------------------------------------------------------- animation
let last = null;
function tick(now) {
  if (st.playing && last !== null) { st.t += st.speed * Math.min(0.1, (now - last) / 1000); redraw(); }
  last = now;
  requestAnimationFrame(tick);
}

// ----------------------------------------------------------------------------- start
readPalette();
Shell.onTheme(() => { readPalette(); redraw(); });
new ResizeObserver(redraw).observe($("view"));
new ResizeObserver(redraw).observe($("chart"));
new ResizeObserver(fit).observe($("side"));
updateControls(); redraw();
requestAnimationFrame(tick);

// For tests.  setTime(t) pauses and sets the time in periods.
window.__app = {
  st, set, redraw, PRESETS,
  pause: () => set({ playing: false }), play: () => set({ playing: true }),
  setTime: (t) => set({ playing: false, t }),
  preset: (name) => set(PRESETS[name]),
  hPlus, hCross, signal, armChange, displace, drawnAt, ring, arms, stretchAngle, polygonArea,
  areaRatio: (t) => polygonArea(ring(t)) / polygonArea(ring0),
};
