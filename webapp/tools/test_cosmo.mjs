// Checks of the toy models of the cosmology section. Needs the local server on port 8110.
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
  p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errs.push(m.text()); });
  await p.goto("http://127.0.0.1:8110/" + app + "/"); await p.waitForFunction(() => window.__app);
  await p.waitForTimeout(300);
  is(app + " errors", errs.join(" | "), "");
  return p;
}
// Section 7.1: the numbers of the text
let p = await open("expansion");
let v = await p.evaluate(() => { const a = window.__app, m = a.model(0.685), u = a.hubbleTimeGyr(67.4), m0 = a.model(0), f = a.fractions(m, m.OR / m.OM), g = a.fractions(m, Math.cbrt(m.OM / m.OL)); return [a.time(m, 1) * u, a.hubbleTimeGyr(68), a.time(m, m.OR / m.OM) * u * 1e9, a.time(m0, 1), f.r - f.m, g.m - g.L, a.accel(m, 1) > 0, a.accel(m0, 1) < 0, a.fractions(m, 1).L, a.time(m, Math.cbrt(m.OM / m.OL)) * u]; });
near("age (billion years)", v[0], 13.8, 0.005); near("1/H0 for 68 (billion years)", v[1], 14.4, 0.005); near("radiation = matter (years)", v[2], 51000, 0.02); near("matter only: age H0", v[3], 2 / 3, 0.001);
is("equal shares of radiation and matter", Math.abs(v[4]) < 1e-12, true); is("equal shares of matter and Λ", Math.abs(v[5]) < 1e-12, true); is("accelerating today", v[6], true); is("matter only slows down", v[7], true); near("share of Λ today", v[8], 0.685, 1e-9); near("matter = Λ (billion years)", v[9], 10.3, 0.01);
await p.click("#btn-matter"); await p.click("#btn-obs"); await p.waitForTimeout(200);
is("matter only button", await p.evaluate(() => window.__app.st.OL), 0);
// Section 7.2: the wave obeys f'' + 3f' + x^2 f = 0 and keeps its value
p = await open("inflation");
v = await p.evaluate(() => { const a = window.__app; let worst = 0; for (const th of [0, 1, 2.2]) for (let N = 0; N < 8; N += 0.37) { const h = 1e-3, f = (n) => a.wave(n, 4, th), x = a.xOf(N, 4); const r = (f(N + h) - 2 * f(N) + f(N - h)) / h / h + 3 * (f(N + h) - f(N - h)) / (2 * h) + x * x * f(N); worst = Math.max(worst, Math.abs(r) / (1 + a.envelope(N, 4) * x * x)); } return [worst, a.wave(14, 4, 0.6), a.envelope(4, 4), a.lambdaOverHorizon(4, 4), a.envelope(0, 4) / a.envelope(1, 4)]; });
is("equation of the wave", v[0] < 1e-3, true); near("value that it keeps", v[1], Math.cos(0.6), 1e-6); near("size when λ/2π = c/H", v[2], Math.SQRT2, 1e-12); near("λ then, in c/H", v[3], 2 * Math.PI, 1e-12); near("size falls as 1/a while short", v[4], Math.E, 0.002);
// Section 7.3: the table of the text
p = await open("vacuum");
v = await p.evaluate(() => { const a = window.__app, l = a.lengthOfEnergy(1e12); return [l, a.estimate(l), a.lgRatio(l), a.lgRatio(a.LP), a.measured, a.lgRatio(a.agree), a.agree]; });
near("length of 1 TeV (m)", v[0], 2.0e-19, 0.02); near("estimate at 1 TeV (J/m3)", v[1], 2e49, 0.05); near("log10 of the ratio, 1 TeV", v[2], 58, 0.02); near("log10 of the ratio, Planck", v[3], 123, 0.001); near("measured (J/m3)", v[4], 5.3e-10, 0.01); is("agreement", Math.abs(v[5]) < 1e-9, true); near("length of agreement (m)", v[6], 8.8e-5, 0.01);
// Section 7.4: the two solutions
p = await open("noboundary");
v = await p.evaluate(() => { const a = window.__app, K = a.Kof(2), n = a.solve(K, "nb"), t = a.solve(K, "tun"), H = 1 / 4000;
  const res = (s, arr, i) => { const x = i * H; return Math.abs((arr[i + 1] - 2 * arr[i] + arr[i - 1]) / H / H - K * K * x * x * (1 - x * x) * arr[i]) / (1 + Math.abs(K * K * arr[i])); };
  return [a.lnWeight(n) / (2 * K / 3), a.lnWeight(t) / (2 * K / 3), a.flux(n, a.index(1.5)), a.flux(t, a.index(1.2)), a.flux(t, a.index(2.1)), a.flux(t, 0), Math.max(res(n, n.re, 2000), res(n, n.re, 6000), res(t, t.re, 2000), res(t, t.im, 6000)), t.im[0], a.Kof(1)]; });
near("no boundary: ln of the weight / (2K/3)", v[0], 1, 0.15); near("tunneling: ln of the weight / (2K/3)", v[1], -1, 0.1); is("no boundary: no net flux", v[2], 0); near("tunneling: flux", v[3], -1, 1e-6); near("flux is constant", v[4], v[3], 1e-6); near("flux under the barrier", v[5], v[3], 1e-6);
is("equation", v[6] < 1e-3, true); is("Ψ(0) real", Math.abs(v[7]) < 1e-9, true); near("K for a0 = l_P", v[8], 1.5 * Math.PI, 1e-12);
await p.click("#btn-tun"); await p.waitForTimeout(200);
is("tunneling button", await p.evaluate(() => window.__app.st.kind), "tun");
await b.close();
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
