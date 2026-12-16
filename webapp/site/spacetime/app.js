// Spacetime diagram app: two observers S and S', events O and A, Lorentz transformation and the interval.
Shell.init({ root: "../", active: "spacetime", title: "Spacetime diagram", subtitle: "two observers in relative motion assign different times and distances to the same events" });

const $ = (id) => document.getElementById(id);

// ----------------------------------------------------------------------------- state
// Units: c = 1.  x in light-seconds, t in seconds.  O is the origin.  A = (x, t) in frame S.
const R = 4.6;          // half height of the view in light-seconds
const ROD_L = 2;        // rest length of the rod in the length contraction example
const st = { v: 0.6, A: { x: 1.5, t: 3 }, preset: null, grid: false, proj: true };

// ----------------------------------------------------------------------------- physics
const gammaOf = (v) => 1 / Math.sqrt(1 - v * v);
// Lorentz transformation of a separation (dx, dt) from S to S'.
function toPrime(v, dx, dt) { const g = gammaOf(v); return { dt: g * (dt - v * dx), dx: g * (dx - v * dt) }; }
// Position in S of the point with coordinates (x', t') of S'.
function fromPrime(v, xp, tp) { const g = gammaOf(v); return { x: g * (xp + v * tp), t: g * (tp + v * xp) }; }
function readout() {
  const v = st.v, g = gammaOf(v), dt = st.A.t, dx = st.A.x, p = toPrime(v, dx, dt);
  const s2 = -dt * dt + dx * dx, s2p = -p.dt * p.dt + p.dx * p.dx;
  const cls = Math.abs(s2) < 1e-9 ? "lightlike" : s2 < 0 ? "timelike" : "spacelike";
  const out = { v, gamma: g, dt, dx, dtp: p.dt, dxp: p.dx, s2, s2p, cls };
  if (cls === "timelike") out.tau = Math.sqrt(-s2);
  if (cls === "spacelike") out.properLength = Math.sqrt(s2);
  if (st.preset === "contraction") { out.rodRest = ROD_L; out.rodInS = ROD_L / g; }
  return out;
}
// Unit points of the axes of S' (positions in S): n = 1, 2, ... on the ct' axis and on the x' axis.
function ticks() {
  const tAxis = [], xAxis = [];
  for (let n = -12; n <= 12; n++) {
    if (n === 0) continue;
    tAxis.push({ n, ...fromPrime(st.v, 0, n) });
    xAxis.push({ n, ...fromPrime(st.v, n, 0) });
  }
  return { tAxis, xAxis };
}

// ----------------------------------------------------------------------------- presets
const PRESETS = {
  dilation: { v: 0.6, place: (v) => ({ x: 2.5 * v, t: 2.5 }) },          // A on the worldline x = v t
  simul: { v: 0.6, place: () => ({ x: 2, t: 0 }) },                       // A at the same time of S as O
  contraction: { v: 0.6, place: (v) => ({ x: ROD_L / gammaOf(v), t: 0 }) }, // A = far end of the rod at t = 0
  light: { v: 0.6, place: () => ({ x: 2, t: 2 }) },                        // A on the light ray x = c t
};
const TEXT = {
  free: ["Two observers",
    "Frame S is at rest in the diagram. Frame S′ moves along x at velocity v relative to S. " +
    "The ct′ axis is the worldline of the origin of S′, x = vt. The x′ axis is the set of events at t′ = 0, ct = vx/c. " +
    "The two frames assign different Δt and Δx to the pair O, A, but the same interval Δs². " +
    "The thin dashed lines from A are parallel to the axes of each frame and show the coordinates of A in that frame."],
  dilation: ["Time dilation",
    "A is on the worldline of a clock at rest in S′ that passes through O. " +
    "In S′ the two events are at the same place, Δx′ = 0, so Δt′ is the time shown by that clock: its proper time. " +
    "In S the time between the same two events is longer: Δt = γΔt′. " +
    "Move the velocity slider: A stays on the worldline at Δt = 2.5 s and Δt′ = Δt/γ decreases as |v| increases."],
  simul: ["Relativity of simultaneity",
    "A and O are at the same time in S: Δt = 0. " +
    "In S′ they are not at the same time: Δt′ = −γvΔx/c². " +
    "Events at the same time of S′ lie on lines parallel to the x′ axis, and A is not on the line through O. " +
    "The separation is spacelike. For such a pair the sign of Δt′ depends on the sign of v, so the order in time of O and A depends on the observer."],
  contraction: ["Length contraction",
    "The band is a rod at rest in S′ with rest length L = " + ROD_L + " ls. Its two ends are the worldlines x′ = 0 and x′ = L. " +
    "S measures the length of the rod as the distance between the two ends at one time of S, here t = 0: the thick segment from O to A. " +
    "Its length is L/γ, shorter than L. " +
    "The thick segment along the x′ axis is the rod at one time of S′, t′ = 0, and its end is at x′ = L. " +
    "O and A are at the same time in S but not in S′."],
  light: ["Lightlike separation",
    "A is on the light ray emitted at O in the +x direction. " +
    "The interval is zero in both frames: Δs² = 0, so Δx = cΔt and Δx′ = cΔt′. " +
    "Both observers measure the same speed c for the ray. " +
    "Δt and Δx are different in the two frames: for this ray both are multiplied by √((1 − v/c)/(1 + v/c))."],
};

function setPreset(name) {
  st.preset = name && PRESETS[name] ? name : null;
  if (st.preset) { st.v = PRESETS[name].v; st.A = PRESETS[name].place(st.v); }
  refresh();
}
function setV(v) {
  st.v = Math.max(-0.95, Math.min(0.95, v));
  if (st.preset) st.A = PRESETS[st.preset].place(st.v);   // an example keeps its condition when v changes
  refresh();
}
function setA(x, t) { st.A = { x, t }; st.preset = null; refresh(); }

// ----------------------------------------------------------------------------- formatting
function fmt(x, d) {
  let s = x.toFixed(d === undefined ? 3 : d);
  if (/^-0\.?0*$/.test(s)) s = s.slice(1);
  return s.replace("-", "−");
}

// ----------------------------------------------------------------------------- panel
function updatePanel() {
  const r = readout();
  $("rng-v").value = st.v;
  $("val-v").textContent = "v = " + fmt(st.v, 2) + " c";
  $("chk-grid").checked = st.grid; $("chk-proj").checked = st.proj;
  for (const b of document.querySelectorAll("[data-preset]")) b.classList.toggle("on", b.dataset.preset === st.preset);
  const row = (k, val) => "<dt>" + k + "</dt><dd>" + val + "</dd>";
  let h = "";
  h += '<div class="sd-grp"><div class="sd-gh"><span class="sw"></span>Frame S <small>(at rest in the diagram)</small></div><dl class="sd-kv">' +
    row("<b>Δt</b>, time between O and A", fmt(r.dt) + " s") +
    row("<b>Δx</b>, distance between O and A", fmt(r.dx) + " ls") + "</dl></div>";
  h += '<div class="sd-grp"><div class="sd-gh"><span class="sw sp"></span>Frame S′ <small>(moves at v = ' + fmt(r.v, 2) + ' c relative to S)</small></div><dl class="sd-kv">' +
    row("<b>γ</b> = 1/√(1 − v²/c²)", fmt(r.gamma, 4)) +
    row("<b>Δt′</b> = γ(Δt − vΔx/c²)", fmt(r.dtp) + " s") +
    row("<b>Δx′</b> = γ(Δx − vΔt)", fmt(r.dxp) + " ls") + "</dl></div>";
  h += '<div class="sd-grp"><div class="sd-gh">Interval <small>Δs² = −c²Δt² + Δx²</small></div><dl class="sd-kv">' +
    row("from Δt, Δx of S", fmt(r.s2) + " ls²") +
    row("from Δt′, Δx′ of S′", fmt(r.s2p) + " ls²") + "</dl></div>";
  if (r.rodRest !== undefined) {
    h += '<div class="sd-grp"><div class="sd-gh"><span class="sw rod"></span>Rod <small>(at rest in S′)</small></div><dl class="sd-kv">' +
      row("<b>L</b>, length in S′ (rest length)", fmt(r.rodRest) + " ls") +
      row("<b>L/γ</b>, length in S at t = 0", fmt(r.rodInS) + " ls") + "</dl></div>";
  }
  let c;
  if (r.cls === "timelike") c = "<b>Timelike</b> separation: Δs² &lt; 0. A clock that moves at constant velocity from one event to the other shows the proper time √(−Δs²)/c = <b>" + fmt(r.tau) + " s</b>.";
  else if (r.cls === "spacelike") c = "<b>Spacelike</b> separation: Δs² &gt; 0. No signal at or below the speed of light connects O and A. In the frame where they are at the same time their distance is √(Δs²) = <b>" + fmt(r.properLength) + " ls</b>.";
  else c = "<b>Lightlike</b> separation: Δs² = 0. A light ray connects O and A.";
  h += '<div class="sd-class">' + c + "</div>";
  $("readout").innerHTML = h;
  const [title, text] = TEXT[st.preset || "free"];
  $("exp-title").textContent = title;
  $("exp").textContent = text;
  fit();
}
// Shrink the right column if it is taller than the window, so that nothing needs scrolling.
function fit() {
  const side = $("side"), col = $("col");
  col.style.zoom = "";
  if (window.innerWidth <= 1000) return;
  const H = side.clientHeight, h = col.scrollHeight;
  if (h > H) col.style.zoom = Math.max(0.6, H / h * 0.995);
}

// ----------------------------------------------------------------------------- drawing
const canvas = $("canvas"), ctx = canvas.getContext("2d");
let W = 1, H = 1, scale = 1, pal = {};
function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function readPalette() {
  pal = {
    text: cssVar("--text"), dim: cssVar("--text-dim"), faint: cssVar("--text-faint"), border: cssVar("--border"), panel: cssVar("--panel"),
    accent: cssVar("--accent"), sp: cssVar("--kind-a"), rod: cssVar("--kind-b"), light: cssVar("--warn"),
    font: getComputedStyle(document.body).fontFamily,
  };
}
const X = (x) => W / 2 + x * scale, Y = (t) => H / 2 - t * scale;
function resize() {
  const r = $("view").getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(1, r.width); H = Math.max(1, r.height);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scale = Math.min(W, H) / (2 * R);
  draw();
}
function line(x1, t1, x2, t2) { ctx.beginPath(); ctx.moveTo(X(x1), Y(t1)); ctx.lineTo(X(x2), Y(t2)); ctx.stroke(); }
function text(s, x, t, dxPx, dyPx, color, align, bold) {
  ctx.font = (bold ? "600 " : "") + "12px " + pal.font;
  ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
  const px = X(x) + (dxPx || 0), py = Y(t) + (dyPx || 0);
  ctx.lineWidth = 3; ctx.strokeStyle = pal.panel; ctx.lineJoin = "round"; ctx.setLineDash([]);
  ctx.strokeText(s, px, py);
  ctx.fillStyle = color; ctx.fillText(s, px, py);
}
function dot(x, t, r, color) {
  ctx.beginPath(); ctx.arc(X(x), Y(t), r, 0, 2 * Math.PI); ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = pal.panel; ctx.setLineDash([]); ctx.stroke();
}

function draw() {
  const v = st.v, g = gammaOf(v), A = st.A;
  const xm = W / 2 / scale, tm = H / 2 / scale, far = 2 * (xm + tm);
  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = "butt"; ctx.setLineDash([]);

  // grid of S
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.globalAlpha = 0.7;
  for (let n = Math.ceil(-xm); n <= xm; n++) if (n) line(n, -tm, n, tm);
  for (let n = Math.ceil(-tm); n <= tm; n++) if (n) line(-xm, n, xm, n);
  ctx.globalAlpha = 1;

  // grid of S': lines of constant x' (parallel to the ct' axis) and of constant t' (parallel to the x' axis)
  if (st.grid) {
    ctx.strokeStyle = pal.sp; ctx.globalAlpha = 0.28; ctx.lineWidth = 1;
    const N = Math.ceil(g * (xm + tm));
    for (let n = -N; n <= N; n++) {
      if (!n) continue;
      line(n / g - v * far, -far, n / g + v * far, far);     // x' = n:  x = n/γ + v t
      line(-far, n / g - v * far, far, n / g + v * far);     // t' = n:  t = n/γ + v x
    }
    ctx.globalAlpha = 1;
  }

  // rod at rest in S' (length contraction example): band between the worldlines x' = 0 and x' = L
  if (st.preset === "contraction") {
    const w = ROD_L / g;
    ctx.beginPath();
    ctx.moveTo(X(-v * far), Y(-far)); ctx.lineTo(X(v * far), Y(far)); ctx.lineTo(X(w + v * far), Y(far)); ctx.lineTo(X(w - v * far), Y(-far)); ctx.closePath();
    ctx.fillStyle = pal.rod; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = pal.rod; ctx.lineWidth = 1.5;
    line(w - v * far, -far, w + v * far, far);
  }

  // calibration hyperbolas t^2 - x^2 = 1 and x^2 - t^2 = 1
  ctx.strokeStyle = pal.faint; ctx.lineWidth = 1;
  const eta = Math.acosh(Math.max(xm, tm) * 1.5);
  for (const [sx, st_, swap] of [[1, 1, 0], [1, -1, 0], [1, 1, 1], [-1, 1, 1]]) {
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const e = -eta + 2 * eta * i / 120, ch = Math.cosh(e), sh = Math.sinh(e);
      const x = swap ? sx * ch : sh, t = swap ? sh : st_ * ch;
      if (i) ctx.lineTo(X(x), Y(t)); else ctx.moveTo(X(x), Y(t));
    }
    ctx.stroke();
  }

  // axes of S
  ctx.strokeStyle = pal.text; ctx.lineWidth = 1.5;
  line(-xm, 0, xm, 0); line(0, -tm, 0, tm);
  ctx.lineWidth = 1;
  for (let n = Math.ceil(-xm); n <= xm; n++) if (n) { line(n, -4 / scale, n, 4 / scale); if (Math.abs(n) < xm - 0.4) text(String(n).replace("-", "−"), n, 0, 0, 13, pal.dim, "center"); }
  for (let n = Math.ceil(-tm); n <= tm; n++) if (n) { line(-4 / scale, n, 4 / scale, n); if (Math.abs(n) < tm - 0.4) text(String(n).replace("-", "−"), 0, n, -9, 0, pal.dim, "right"); }
  text("x (ls)", xm, 0, -8, -11, pal.text, "right", true);
  text("ct (ls)", 0, tm, 8, 12, pal.text, "left", true);

  // light rays through O
  ctx.strokeStyle = pal.light; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
  line(-far, -far, far, far); line(-far, far, far, -far);
  ctx.setLineDash([]);
  text("light ray", Math.min(xm, tm) - 0.9, Math.min(xm, tm) - 0.9, 10, 8, pal.light, "left");

  // axes of S': the tick labels first, so that their outlines do not cut the lines
  const tk = ticks(), tl = 5 / scale / Math.sqrt(1 + v * v), num = (n) => String(n).replace("-", "−");
  const inView = (p) => Math.abs(p.x) < xm - 0.3 && Math.abs(p.t) < tm - 0.3;
  for (const p of tk.tAxis) if (inView(p)) text(num(p.n), p.x, p.t, v >= 0 ? -13 : 13, -6, pal.sp, v >= 0 ? "right" : "left");
  for (const p of tk.xAxis) if (inView(p)) text(num(p.n), p.x, p.t, 7, v >= 0 ? 16 : -16, pal.sp, "center");
  text("ct′", v * tm, tm, v >= 0 ? 10 : -10, 28, pal.sp, v >= 0 ? "left" : "right", true);
  text("x′", xm, v * xm, -26, v >= 0 ? 12 : -12, pal.sp, "right", true);
  ctx.strokeStyle = pal.sp; ctx.lineWidth = 2;
  line(-v * far, -far, v * far, far);       // ct' axis: x = v t
  line(-far, -v * far, far, v * far);       // x' axis: t = v x
  ctx.lineWidth = 1.5;
  for (const p of tk.tAxis) line(p.x - tl, p.t - v * tl, p.x + tl, p.t + v * tl);   // tick parallel to the x' axis
  for (const p of tk.xAxis) line(p.x - v * tl, p.t - tl, p.x + v * tl, p.t + tl);   // tick parallel to the ct' axis

  // rod: its length at one time of S (O to A) and at one time of S' (along the x' axis)
  if (st.preset === "contraction") {
    const e = fromPrime(v, ROD_L, 0);
    ctx.strokeStyle = pal.rod; ctx.lineWidth = 5; ctx.lineCap = "round";
    line(0, 0, ROD_L / g, 0);
    line(0, 0, e.x, e.t);
    ctx.lineCap = "butt";
    dot(e.x, e.t, 4, pal.rod);
    text("L/γ", ROD_L / g / 2, 0, 0, -13, pal.rod, "center", true);
    text("L", e.x / 2, e.t / 2, -4, -14, pal.rod, "center", true);
    text("rod", ROD_L / g / 2 - v * 2.2, -2.2, 0, 0, pal.rod, "center", true);
  }

  // coordinate lines of A in both frames
  if (st.proj) {
    ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    ctx.strokeStyle = pal.dim;
    line(A.x, A.t, A.x, 0); line(A.x, A.t, 0, A.t);
    const p = toPrime(v, A.x, A.t), ft = fromPrime(v, 0, p.dt), fx = fromPrime(v, p.dx, 0);
    ctx.strokeStyle = pal.sp;
    line(A.x, A.t, ft.x, ft.t); line(A.x, A.t, fx.x, fx.t);
    ctx.setLineDash([]);
    dot(ft.x, ft.t, 3, pal.sp); dot(fx.x, fx.t, 3, pal.sp);
    dot(A.x, 0, 3, pal.dim); dot(0, A.t, 3, pal.dim);
  }

  // events
  ctx.strokeStyle = pal.accent; ctx.lineWidth = 1.5;
  line(0, 0, A.x, A.t);
  dot(0, 0, 5, pal.text);
  dot(A.x, A.t, 7, pal.accent);
  text("O", 0, 0, -9, 13, pal.text, "right", true);
  text("A", A.x, A.t, A.x >= 0 ? 12 : -12, -12, pal.accent, A.x >= 0 ? "left" : "right", true);
}

function refresh() { updatePanel(); draw(); }

// ----------------------------------------------------------------------------- input
function eventAt(e) {
  const r = canvas.getBoundingClientRect();
  const xm = W / 2 / scale - 0.1, tm = H / 2 / scale - 0.1;
  let x = (e.clientX - r.left - W / 2) / scale, t = (H / 2 - (e.clientY - r.top)) / scale;
  x = Math.max(-xm, Math.min(xm, x)); t = Math.max(-tm, Math.min(tm, t));
  // positions are multiples of 0.05, so that the light cone and the axes of S can be reached exactly
  return [Math.round(x * 20) / 20, Math.round(t * 20) / 20];
}
let dragging = false;
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  dragging = true;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* no capture for a synthetic event */ }
  setA(...eventAt(e)); e.preventDefault();
});
canvas.addEventListener("pointermove", (e) => { if (dragging) setA(...eventAt(e)); });
const stop = () => { dragging = false; };
canvas.addEventListener("pointerup", stop);
canvas.addEventListener("pointercancel", stop);

$("rng-v").addEventListener("input", (e) => setV(parseFloat(e.target.value)));
$("chk-grid").addEventListener("change", (e) => { st.grid = e.target.checked; draw(); });
$("chk-proj").addEventListener("change", (e) => { st.proj = e.target.checked; draw(); });
for (const b of document.querySelectorAll("[data-preset]")) b.addEventListener("click", () => setPreset(st.preset === b.dataset.preset ? null : b.dataset.preset));

// ----------------------------------------------------------------------------- start
readPalette();
Shell.onTheme(() => { readPalette(); draw(); });
new ResizeObserver(resize).observe($("view"));
new ResizeObserver(fit).observe($("side"));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { readPalette(); refresh(); });
refresh(); resize();
window.__app = { st, setV, setA, setPreset, readout, ticks, toPrime, fromPrime, gammaOf, refresh, draw }; // for tests
