// Sizes of the terms of the power series of quantum electrodynamics and of perturbative gravity.
import { $, palette, canvas2d, fit, sci, start } from "../toy.js";

Shell.init({ root: "../", active: "series", title: "Two power series", subtitle: "the expansion parameters of electrodynamics and of gravity" });

const ALPHA = 1 / 137.036, EP = 1.22e19;     // Planck energy in GeV
const NMAX = 6, YLO = -45, YHI = 6;
const st = { E: 1.36e4 };                    // energy in GeV
let pal = {};
const terms = (E) => { const g = Math.pow(E / EP, 2), o = []; for (let n = 0; n <= NMAX; n++) o.push({ n, qed: n * Math.log10(ALPHA), grav: n * Math.log10(g) }); return { g, o }; };
const view = canvas2d($("canvas"), $("view"), () => draw());
const lg = (x) => { const e = Math.round(x * 10) / 10; return Number.isInteger(e) ? "10" + String(e).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]) : ((k) => (Math.pow(10, x - k)).toFixed(1) + "·10" + String(k).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]))(Math.floor(x)); };
function energyText(E) {
  if (E < 1e-6) return (E * 1e9).toPrecision(2) + " eV"; if (E < 1e-3) return (E * 1e6).toPrecision(2) + " keV";
  if (E < 1) return (E * 1e3).toPrecision(2) + " MeV"; if (E < 1e3) return E.toPrecision(2) + " GeV";
  if (E < 1e6) return (E / 1e3).toPrecision(3) + " TeV"; return sci(E, 1) + " GeV";
}

function draw() {
  const { ctx, W, H } = view;
  if (!pal.bg) return;
  const t = terms(st.E);
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle";
  const L = 86, R = W - 40, T = 120, B = H - 120;
  const X = (n) => L + (R - L) * (n + 0.5) / (NMAX + 1), Y = (v) => B - (B - T) * (Math.max(YLO, Math.min(YHI, v)) - YLO) / (YHI - YLO);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.fillStyle = pal.dim; ctx.textAlign = "right";
  for (let v = YLO; v <= YHI; v += 5) {
    ctx.globalAlpha = v === 0 ? 1 : 0.5; ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(R, Y(v)); ctx.stroke(); ctx.globalAlpha = 1;
    if (v % 10 === 0 || v === YLO || v === 5) ctx.fillText(v === 0 ? "1" : lg(v), L - 8, Y(v));
  }
  ctx.textAlign = "center";
  for (let n = 0; n <= NMAX; n++) ctx.fillText(n === 0 ? "first term" : n + (n === 1 ? " loop" : " loops"), X(n), B + 18);
  ctx.save(); ctx.translate(22, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText("size of the term, relative to the first", 0, 0); ctx.restore();
  const line = (key, color, name) => {
    ctx.strokeStyle = color; ctx.lineWidth = 2.25; ctx.beginPath();
    t.o.forEach((p, i) => { if (i) ctx.lineTo(X(p.n), Y(p[key])); else ctx.moveTo(X(p.n), Y(p[key])); }); ctx.stroke();
    ctx.fillStyle = color;
    for (const p of t.o) {
      const below = p[key] < YLO, above = p[key] > YHI;
      ctx.beginPath(); ctx.arc(X(p.n), Y(p[key]), 4.5, 0, 2 * Math.PI); ctx.fill();
      if (p.n > 0) { const side = key === "grav" && !below && !above; ctx.textAlign = side ? "left" : "center"; ctx.fillText((below || above ? (below ? "↓ " : "↑ ") : "") + lg(p[key]), X(p.n) + (side ? 10 : 0), Y(p[key]) + (side ? 0 : (key === "qed" ? -15 : 15) * (below ? -1 : 1) * (above ? -1 : 1))); ctx.textAlign = "center"; }
    }
  };
  line("grav", pal.b); line("qed", pal.a);
  ctx.fillStyle = pal.text; ctx.font = "600 13px Inter, sans-serif"; ctx.textAlign = "left";
  ctx.fillText("E = " + energyText(st.E) + ",  (E/E_P)² = " + sci(t.g, 1), L, T - 22);
}

function updateOut() {
  const t = terms(st.E);
  const sw = (c) => '<span class="ty-sw" style="background:' + c + '"></span>';
  let h = '<table class="ty-tab"><tr><th>loops</th><th>' + sw(pal.a) + "electrodynamics, αⁿ</th><th>" + sw(pal.b) + "gravity, (E/E_P)²ⁿ</th></tr>";
  for (const p of t.o) if (p.n > 0) h += "<tr><td>" + p.n + "</td><td>" + sci(Math.pow(10, p.qed), 1) + "</td><td>" + lg(p.grav) + "</td></tr>";
  h += "</table>";
  const r = st.E / EP;
  if (r >= 0.99 && r <= 1.01) h += '<div class="ty-verdict bad">At the Planck energy every term of the series of gravity is as large as the first. The series gives no prediction.</div>';
  else if (r > 1) h += '<div class="ty-verdict bad">Above the Planck energy each term of the series of gravity is larger than the one before.</div>';
  else h += '<div class="ty-verdict">Each loop of gravity is smaller than the one before by the factor ' + sci(t.g, 1) + ". In electrodynamics the factor is about 1/137 at every energy.</div>";
  $("out").innerHTML = h;
  $("val-e").textContent = energyText(st.E);
  $("legend").innerHTML = '<span style="color:' + pal.a + '"><i></i>quantum electrodynamics</span><span style="color:' + pal.b + '"><i></i>gravity</span>';
  fit($("side"), $("col"));
}
function sync() { $("rng-e").value = Math.log10(st.E); }
function update() { draw(); updateOut(); }
function set(o) { Object.assign(st, o); st.E = Math.max(1e-9, Math.min(1e20, st.E)); sync(); update(); }
$("rng-e").addEventListener("input", (e) => set({ E: Math.pow(10, parseFloat(e.target.value)) }));
$("btn-atom").addEventListener("click", () => set({ E: 1e-8 }));
$("btn-lhc").addEventListener("click", () => set({ E: 1.36e4 }));
$("btn-planck").addEventListener("click", () => set({ E: EP }));
sync();
start({ pal: (p) => { pal = p; }, update });
window.__app = { st, set, terms, ALPHA, EP }; // for tests
