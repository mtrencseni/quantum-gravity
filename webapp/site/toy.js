// Helpers shared by the toy models of Sections 4 and 5.
export const $ = (id) => document.getElementById(id);
export function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
export function palette() {
  return {
    bg: cssVar("--panel"), alt: cssVar("--panel-alt"), text: cssVar("--text"), dim: cssVar("--text-dim"), faint: cssVar("--text-faint"),
    border: cssVar("--border"), a: cssVar("--kind-a"), b: cssVar("--kind-b"), accent: cssVar("--accent"), warn: cssVar("--warn"),
    dark: Shell.theme() === "dark",
  };
}
// A canvas that follows the size of its host element. draw() is called after every resize.
export function canvas2d(canvas, host, draw) {
  const c = { ctx: canvas.getContext("2d"), W: 0, H: 0 };
  c.resize = () => {
    const r = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.W = Math.max(50, r.width); c.H = Math.max(50, r.height);
    canvas.width = Math.round(c.W * dpr); canvas.height = Math.round(c.H * dpr);
    c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };
  new ResizeObserver(c.resize).observe(host);
  return c;
}
// Shrink the right column if its boxes are taller than the window, so that nothing needs scrolling.
export function fit(side, col) {
  col.style.zoom = "";
  if (window.innerWidth <= 1000) return;
  const Hs = side.clientHeight, h = col.scrollHeight;
  if (h > Hs) {
    let z = Math.max(0.6, Hs / h);
    col.style.zoom = z;
    for (let i = 0; i < 6 && col.getBoundingClientRect().height > Hs && z > 0.6; i++) { z *= 0.98; col.style.zoom = z; }
  }
}
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
export const sup = (n) => String(n).split("").map((ch) => SUP[ch]).join("");
export function sci(x, digits = 1) {
  if (x === 0) return "0";
  const [a, e] = x.toExponential(digits).split("e");
  return (a === "1" || a === "1.0" ? "" : a + "·") + "10" + sup(parseInt(e, 10));
}
export function num(x, sig = 3) {
  if (!isFinite(x)) return "–";
  const a = Math.abs(x);
  if (a !== 0 && (a < 1e-3 || a >= 1e5)) return sci(x, sig - 1).replace("-", "−");
  return String(parseFloat(x.toPrecision(sig))).replace("-", "−");
}
export function arrow(ctx, x0, y0, x1, y1, color, width = 2, head = 7) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  if (L > 2) {
    const h = Math.min(head, L * 0.6), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - h * ux + 0.45 * h * uy, y1 - h * uy - 0.45 * h * ux);
    ctx.lineTo(x1 - h * ux - 0.45 * h * uy, y1 - h * uy + 0.45 * h * ux);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// Standard start of a model: palette, redraw on a change of theme, and fitting of the right column.
export function start(o) {
  const refresh = () => { o.pal(palette()); o.update(); };
  Shell.onTheme(refresh);
  new ResizeObserver(() => fit($("side"), $("col"))).observe($("side"));
  refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => o.update());
}
// A number given by its logarithm to the base 10, for numbers too large for a float.
export function big(lg, digits = 1) {
  if (!isFinite(lg)) return "–";
  if (lg < 5) return num(Math.pow(10, lg), 3);
  if (lg >= 1e5) return "10^(" + sci(lg, 1) + ")";
  let e = Math.floor(lg), a = Math.pow(10, lg - e).toFixed(digits);
  if (parseFloat(a) >= 10) { e += 1; a = (1).toFixed(digits); }
  return (parseFloat(a) === 1 ? "" : a + "·") + "10" + sup(e);
}
// Start of a canvas frame: clear, background, default font.
export function frame(c, pal, fill = true) {
  const { ctx, W, H } = c;
  ctx.clearRect(0, 0, W, H);
  if (fill) { ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); }
  ctx.font = "12px Inter, sans-serif"; ctx.textBaseline = "middle"; ctx.lineWidth = 1; ctx.setLineDash([]);
  return ctx;
}
// Text on a patch of the background color, for labels that lie over lines. Uses the current font and alignment.
export function tag(ctx, text, x, y, color, bg) {
  const w = ctx.measureText(text).width, a = ctx.textAlign, x0 = a === "right" ? x - w : a === "center" ? x - w / 2 : x;
  ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = bg; ctx.fillRect(x0 - 3, y - 8, w + 6, 16); ctx.restore();
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
