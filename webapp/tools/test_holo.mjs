// Checks of the toy models of the holography section. Needs the local server on port 8110.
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
// numbers of Section 7.1 for a region of 1 m^3
let p = await open("holocount");
let v = await p.evaluate(() => { const a = window.__app, k = a.count(Math.cbrt(3 / (4 * Math.PI))); return [k.V, k.A, 10 ** (k.lgCells - 104), 10 ** (k.lgBound - 69), k.M, 10 ** (k.lgQubits - 69), 10 ** (k.lgRatio - 34), a.count(0.75 * a.LP).lgRatio]; });
near("volume (m3)", v[0], 1, 1e-9); near("area (m2)", v[1], 4.84, 0.005); near("cells / 1e104", v[2], 2.4); near("bound / 1e69", v[3], 4.6); near("mass (kg)", v[4], 4.2e26, 0.03); near("qubits / 1e69", v[5], 6.6); near("ratio / 1e34", v[6], 5.1, 0.03); near("counts equal at 3/4 l_P", v[7] + 1, 1, 1e-6);
p = await open("shell");
v = await p.evaluate(() => { const a = window.__app; return [a.M, a.SBH, a.WATER.S, a.balance({ lgS: 1, lgSh: -20 }).decrease, a.balance({ lgS: Math.log10(0.5), lgSh: -0.5 }).decrease, a.balance({ lgS: Math.log10(0.5), lgSh: Math.log10(0.5) }).lgBefore, a.balance({ lgS: -40, lgSh: -20 }).lgBefore]; });
near("M (kg)", v[0], 4.18e26); near("S_BH (k_B)", v[1], 4.63e69); near("entropy of 1000 kg of water (k_B)", v[2], 2.81e29); is("10 S_BH decreases", v[3], true); is("half the bound grows", v[4], false); near("0.5 + 0.5", v[5] + 1, 1, 1e-9); near("tiny system", v[6], -20, 1e-6);
// numbers of Section 7.2
p = await open("circuits");
v = await p.evaluate(() => {
  const a = window.__app, c = a.counts(4, 4), U = a.unitary([0, 5, 10, 3], a.gate());
  let err = 0;   // U U† = 1
  for (let r = 0; r < 16; r++) for (let s = 0; s < 16; s++) { let x = 0, y = 0; for (let k = 0; k < 16; k++) { x += U.re[16 * r + k] * U.re[16 * s + k] + U.im[16 * r + k] * U.im[16 * s + k]; y += U.im[16 * r + k] * U.re[16 * s + k] - U.re[16 * r + k] * U.im[16 * s + k]; } err = Math.max(err, Math.abs(x - (r === s ? 1 : 0)), Math.abs(y)); }
  const U1 = a.unitary([0], a.gate()), U2 = a.unitary([1], a.gate()); let diff = 0; for (let i = 0; i < 256; i++) diff = Math.max(diff, Math.abs(U1.re[i] - U2.re[i]));
  return [c.params, c.d, c.logUnitaries, c.stepsExact, c.steps, c.gates, a.PAIRINGS4.length, new Set(a.PAIRINGS4.map(JSON.stringify)).size, err, diff > 0.01, a.counts(6, 4).d, a.counts(2, 4).params];
});
is("parameters", v[0], 255); is("pairings d", v[1], 12); near("log10 of 4^255", v[2], 153.5, 0.001); near("steps exact", v[3], 142.3, 0.001); is("steps", v[4], 143); is("gates", v[5], 286); is("12 pairings", v[6], 12); is("all different", v[7], 12); is("circuit is unitary", v[8] < 1e-12, true); is("order in a pair matters", v[9], true); is("d for K = 6", v[10], 120); is("parameters of a gate", v[11], 15);
await p.click("#btn-full"); await p.waitForTimeout(200);
is("fill to 143", await p.evaluate(() => window.__app.st.steps.length), 143);
p = await open("randomcircuit");
v = await p.evaluate(() => { const a = window.__app; a.step(60); const h = a.hist(); let av = 0; for (let i = 31; i <= 60; i++) av += h[i] / 30; return [h[0], av, a.page(), a.smax(), a.norm(), Math.max(...h)]; });
is("entropy at the start", v[0], 0); near("average entropy after 30 steps, K = 8", v[1], v[2], 0.05); near("Page, K = 8", v[2], 2.275, 0.001); near("norm", v[4], 1, 1e-9); is("entropy below the largest value", v[5] < v[3], true);
v = await p.evaluate(() => { const a = window.__app; a.set({ K: 4 }); a.step(200); const h = a.hist(); let av = 0; for (let i = 101; i <= 200; i++) av += h[i] / 100; return [av, a.page(), a.counts(4, 4).gates]; });
near("average entropy, K = 4", v[0], v[1], 0.12); is("largest complexity, K = 4", v[2], 286);
p = await open("twoqubits");
v = await p.evaluate(() => { const a = window.__app; return [a.calc([1, 0, 0, 1]).S, a.calc([1, 1, 0, 0]).S, a.calc([1, 1, 1, 1]).S, a.calc([1, 0, 0, 0.4]).p1, a.calc([1, 0, 0, 0.4]).S, a.calc([1, 1, 1, -1]).S]; });
near("(00 + 11)/√2", v[0], Math.log(2), 1e-9); is("(00 + 01)/√2", Math.abs(v[1]) < 1e-12, true); is("all equal is a product", Math.abs(v[2]) < 1e-12, true); near("p1 of 1, 0.4", v[3], 1 / 1.16, 1e-9);
near("entropy of 1, 0.4", v[4], -(1 / 1.16) * Math.log(1 / 1.16) - (0.16 / 1.16) * Math.log(0.16 / 1.16), 1e-9); near("(00 + 01 + 10 − 11)/2", v[5], Math.log(2), 1e-9);
// Section 7.4: the time on a clock at the middle of the tube, against a numerical integral
p = await open("bridge");
v = await p.evaluate(() => { const a = window.__app; const f = (x) => { let s = 0; const n = 200000; for (let i = 0; i < n; i++) { const r = x + (1 - x) * (i + 0.5) / n; s += (1 - x) / n / Math.sqrt(1 / r - 1); } return s; }; return [a.clock(1), a.clock(0), a.clock(0.5), f(0.5), a.clock(0.1), f(0.1), a.tubeLength(1)]; });
is("clock at (a)", v[0], 0); near("whole time", v[1], Math.PI / 2, 1e-12); near("clock at 0.5", v[2], v[3], 0.005); near("clock at 0.1", v[4], v[5], 0.005); is("no straight tube at (a)", v[6], 0);
// Section 7.5
p = await open("desitter");
v = await p.evaluate(() => { const a = window.__app, k = a.ds(a.LAMBDA0); const num = (d0, T) => { let D = d0; const n = 100000; for (let i = 0; i < n; i++) D += (D - 1) * T / n; return D; }; return [k.D, k.Hkm, 10 ** (k.lgS - 122), a.light(0.7, 1), num(0.7, 1), a.arrival(0.7), a.light(0.7, a.arrival(0.7)), a.light(1.2, 2) > 1.2, a.light(1, 2), a.arrival(1.2), a.source(0.5, 1)]; });
near("horizon (m)", v[0], 1.65e26, 0.01); near("H (km/s/Mpc)", v[1], 67.4 * Math.sqrt(0.6847), 0.01); near("entropy / 1e122", v[2], 3.3, 0.02); near("light: formula against integration", v[3], v[4], 0.001); near("arrival from 0.7", v[5], -Math.log(0.3), 1e-12); is("distance zero at arrival", Math.abs(v[6]) < 1e-12, true); is("beyond the horizon the light moves away", v[7], true); is("at the horizon it stays", v[8], 1); is("never arrives", v[9], Infinity); near("source moves with the expansion", v[10], 0.5 * Math.E, 1e-12);
await b.close();
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
