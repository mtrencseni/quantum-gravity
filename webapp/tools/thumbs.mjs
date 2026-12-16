// Snapshot of every toy model for the website: the drawing in the model's view, light and dark.
//   node tools/thumbs.mjs [id ...]        (needs the site served on 127.0.0.1:8110)
// Writes site/thumbs/<id>-light.webp and <id>-dark.webp (square, 480 px). The list of models is the
// APPS array of site/shell.js. The sidebars, the contents list and the cards in the text use these files.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "..", "site", "thumbs");
fs.mkdirSync(OUT, { recursive: true });
const ids = [...fs.readFileSync(path.join(HERE, "..", "site", "shell.js"), "utf8").matchAll(/\{ id: "(\w+)", title: "[^"]*", href/g)].map((m) => m[1]);
const only = process.argv.slice(2);
const dir = os.homedir() + "/.cache/ms-playwright/chromium_headless_shell-1255";
const exe = dir + "/" + fs.readdirSync(dir).find((d) => d.startsWith("chrome")) + "/chrome-headless-shell";
const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

// how long to let a model run before the snapshot, in ms
const WAIT = { curvature: 3000 };
// actions before the snapshot, so that the view shows the model in use
const ACT = {
  randomcircuit: () => window.__app.step(60),
  circuits: () => document.getElementById("btn-rand").click(),
  desitter: () => window.__app.set({ d0: 0.7, t: 0.5 }),
  bridge: () => window.__app.set({ x: 0.6 }),
  twoqubits: () => document.getElementById("btn-part").click(),
  inflation: () => window.__app.set({ N: 5 }),
  expansion: () => window.__app.set({ a: 1.4 }),
  vacuum: () => window.__app.set({ lgL: -19 }),
};
// the thumbnail is a square of this fraction of the drawing's shorter side, placed where the drawing has the
// most color and ink (found automatically); THUMB gives a fixed square [x0, y0, side] in fractions instead
const SIDE = 0.62;
const THUMB = JSON.parse(process.env.THUMB || "{}");
const FIXED = {};

// crop a PNG buffer to a square (automatic or fixed) and encode it as WebP, inside the browser
async function square(page, png, width, quality, fixed) {
  const url = "data:image/png;base64," + png.toString("base64");
  const data = await page.evaluate(async ({ url, width, quality, fixed, SIDE }) => {
    const img = new Image(); img.src = url; await img.decode();
    const W = img.width, H = img.height;
    let sx, sy, s;
    if (fixed) { s = fixed[2] * Math.min(W, H); sx = fixed[0] * W; sy = fixed[1] * H; }
    else {
      const N = 96, c0 = document.createElement("canvas"); c0.width = N; c0.height = N;
      const g0 = c0.getContext("2d"); g0.drawImage(img, 0, 0, N, N);
      const d = g0.getImageData(0, 0, N, N).data;
      const bg = [d[0], d[1], d[2]];
      const ink = new Float64Array((N + 1) * (N + 1));           // integral image of the ink
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = 4 * (y * N + x), r = d[i], gg = d[i + 1], bb = d[i + 2];
        const diff = Math.abs(r - bg[0]) + Math.abs(gg - bg[1]) + Math.abs(bb - bg[2]);
        const sat = Math.max(r, gg, bb) - Math.min(r, gg, bb);
        const v = Math.min(diff, 200) + 2 * sat;
        ink[(y + 1) * (N + 1) + x + 1] = v + ink[y * (N + 1) + x + 1] + ink[(y + 1) * (N + 1) + x] - ink[y * (N + 1) + x];
      }
      s = SIDE * Math.min(W, H);
      const kx = Math.round(N * s / W), ky = Math.round(N * s / H);
      let best = -1, bx = 0, by = 0;
      for (let y = 0; y + ky <= N; y++) for (let x = 0; x + kx <= N; x++) {
        const v = ink[(y + ky) * (N + 1) + x + kx] - ink[y * (N + 1) + x + kx] - ink[(y + ky) * (N + 1) + x] + ink[y * (N + 1) + x];
        if (v > best) { best = v; bx = x; by = y; }
      }
      sx = bx * W / N; sy = by * H / N;
    }
    const w = Math.min(width, Math.round(s));
    const c = document.createElement("canvas"); c.width = w; c.height = w;
    const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, sx, sy, s, s, 0, 0, w, w);
    return c.toDataURL("image/webp", quality);
  }, { url, width, quality, fixed, SIDE });
  return Buffer.from(data.split(",")[1], "base64");
}


for (const theme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme, deviceScaleFactor: 1.5 });
  await ctx.addInitScript(() => { try { localStorage.setItem("side-left", "0"); localStorage.setItem("side-right", "0"); } catch (e) {} });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror", String(e).slice(0, 200)));
  for (const id of ids) {
    if (only.length && !only.includes(id)) continue;
    await page.goto("http://127.0.0.1:8110/" + id + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    if (ACT[id]) await page.evaluate(ACT[id]);
    await page.evaluate(() => { for (const el of document.querySelectorAll(".ty-hint, .ty-legend")) el.style.visibility = "hidden"; });
    await page.waitForTimeout(WAIT[id] || 900);
    // the union of the visible canvases and svgs in the view; the whole view if there are none
    const box = await page.evaluate(() => {
      const v = document.getElementById("view") || document.querySelector("#page > :first-child") || document.getElementById("page");
      const vr = v.getBoundingClientRect();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const el of v.querySelectorAll("canvas, svg")) {
        const r = el.getBoundingClientRect();
        if (r.width * r.height < 0.04 * vr.width * vr.height || getComputedStyle(el).visibility === "hidden") continue;
        x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
      }
      if (!isFinite(x0)) { x0 = vr.left; y0 = vr.top; x1 = vr.right; y1 = vr.bottom; }
      x0 = Math.max(x0, vr.left); y0 = Math.max(y0, vr.top); x1 = Math.min(x1, vr.right); y1 = Math.min(y1, vr.bottom);
      return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
    });
    const png = await page.screenshot({ clip: box });
    fs.writeFileSync(path.join(OUT, `${id}-${theme}.webp`), await square(page, png, 480, 0.84, THUMB[id] || FIXED[id]));
    console.log(theme, id, Math.round(box.width) + "x" + Math.round(box.height));
  }
  await ctx.close();
}
await b.close();
