// Renders site/favicon.svg to PNG files with a transparent background, and writes favicon.ico (a PNG inside an ICO container).
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.join(here, "..", "site");
const svg = fs.readFileSync(path.join(site, "favicon.svg"), "utf8");
import os from "node:os";
const dir = os.homedir() + "/.cache/ms-playwright/chromium_headless_shell-1255";
const exe = process.env.CHROME || dir + "/" + fs.readdirSync(dir).find((d) => d.startsWith("chrome")) + "/chrome-headless-shell";
const b = await chromium.launch({ executablePath: exe });
async function render(size, file) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent('<html><body style="margin:0;background:transparent">' + svg.replace("<svg ", '<svg width="' + size + '" height="' + size + '" ') + "</body></html>");
  const buf = await p.screenshot({ omitBackground: true });
  fs.writeFileSync(path.join(site, file), buf);
  await p.close();
  return buf;
}
await render(180, "apple-touch-icon.png");
const png = await render(48, "favicon-48.png");
const head = Buffer.alloc(22);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(48, 6); head.writeUInt8(48, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9);
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
fs.writeFileSync(path.join(site, "favicon.ico"), Buffer.concat([head, png]));
await b.close();
