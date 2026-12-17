// Checks of the toy models of the black hole section. Needs the local server on port 8110.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
const dir = os.homedir() + "/.cache/ms-playwright/chromium_headless_shell-1255";
const exe = dir + "/" + fs.readdirSync(dir).find((d) => d.startsWith("chrome")) + "/chrome-headless-shell";
const b = await chromium.launch({ executablePath: exe });
let fails = 0;
const near = (name, x, y, tol = 0.02) => { const ok = Math.abs(x - y) <= tol * Math.abs(y); if (!ok) fails++; console.log((ok ? "ok   " : "FAIL ") + name + ": " + x + " (expected " + y + ")"); };
const is = (name, x, y) => { const ok = x === y; if (!ok) fails++; console.log((ok ? "ok   " : "FAIL ") + name + ": " + x + " (expected " + y + ")"); };
async function open(app) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("http://127.0.0.1:8110/" + app + "/"); await p.waitForFunction(() => window.__app);
  await p.waitForTimeout(300);
  is(app + " errors", errs.join(" | "), "");
  return p;
}
let p = await open("pagecurve");
let v = await p.evaluate(() => { const a = window.__app, e = a.evap(a.XPAGE); return [e.sbh, e.hawking, e.page, a.evap(0.9).page, a.evap(0.9).sbh]; });
near("S_BH at Page time", v[0], 0.5); near("Hawking at Page time", v[1], 0.5); near("Page curve late equals S_BH", v[3], v[4]);
p = await open("lightcones");
v = await p.evaluate(() => { const a = window.__app; return [a.path(1, 0, 0).tau, a.path(3.2, 0.4, 0.99).end, a.path(0.9, 0, 0.99).end, a.path(0.9, 0, -0.99).end, a.path(3, 0, 0).tau]; });
near("free fall from the horizon, tau", v[0], 2 / 3); is("rocket outside", v[1], "escapes"); is("rocket outward inside", v[2], "singularity"); is("rocket inward inside", v[3], "singularity"); near("free fall from 3 r_s", v[4], Math.pow(3, 1.5) / 1.5);
p = await open("tube");
v = await p.evaluate(() => { const a = window.__app; return [a.shape(0.75) > a.shape(0.74) && a.shape(0.75) > a.shape(0.76), a.volume(0.75, 1e10), a.stretch(0.5)]; });
is("volume largest at 3/4", v[0], true); near("volume, Sun, 1e10 yr (m3)", v[1], 3.36e33); near("stretch at r_s/2", v[2], 1);
p = await open("photon");
v = await p.evaluate(() => { const a = window.__app; return [a.ray(8).deflection, a.ray(2.5).end, a.ray(2.7).end, a.ray(2.5985).turns, a.ray(100 / 10).deflection, a.BCRIT, a.ray(3).rmin]; });
near("deflection at b = 8 (rad)", v[0], 2 / 8 + (15 * Math.PI / 16) / 64 + (16 / 3) / 512, 0.03); is("b = 2.5", v[1], "captured"); is("b = 2.7", v[2], "leaves"); is("near critical: more than one turn", v[3] > 1, true); near("deflection at b = 10 (rad)", v[4], 2 / 10 + (15 * Math.PI / 16) / 100 + (16 / 3) / 1000, 0.03); near("critical b", v[5], 2.598);
console.log("     closest approach at b = 3: " + v[6]);
p = await open("infall");
v = await p.evaluate(() => { const a = window.__app; return [a.TAUH, a.TAUS, a.flash(1).freq, a.flash(9).arrive, a.flash(9.5).out, a.flashes(9.7, 1).filter((f) => f.out).length]; });
near("horizon at tau", v[0], 9.131); near("r = 0 at tau", v[1], 9.798); near("frequency of the first flash", v[2], 1 - 1 / Math.sqrt(Math.pow(Math.pow(6, 1.5) - 1.5, 2 / 3))); is("flash at 9.5 arrives", v[4], false); is("flashes that arrive", v[5], 9);
console.log("     arrival of the flash sent at 9: " + v[3]);
await b.close();
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
