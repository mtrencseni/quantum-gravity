// Screenshot helper: node tools/shot.mjs <url-path> <out.png> [theme] [js-to-eval] [width] [height]
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
const [path, out, theme = "light", js = "", w = "1440", h = "900"] = process.argv.slice(2);
const dir = os.homedir() + "/.cache/ms-playwright/chromium_headless_shell-1255";
const exe = dir + "/" + fs.readdirSync(dir).find((d) => d.startsWith("chrome")) + "/chrome-headless-shell";
const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const pg = await b.newPage({ viewport: { width: +w, height: +h }, colorScheme: theme });
pg.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("console", m.type(), m.text().slice(0, 300)); });
pg.on("pageerror", (e) => console.log("pageerror", String(e).slice(0, 400)));
pg.on("requestfailed", (r) => console.log("failed", r.url()));
await pg.goto("http://127.0.0.1:8110/" + path, { waitUntil: "networkidle" });
await pg.waitForTimeout(1500);
if (js) { const r = await pg.evaluate(js); if (r !== undefined) console.log("eval:", JSON.stringify(r)); await pg.waitForTimeout(1500); }
await pg.screenshot({ path: out });
await b.close();
