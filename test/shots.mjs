/* PeopleOS README screenshots via CDP.
 * Requires: frontend on :5173 (vite, proxies /api to backend :8003).
 * The seeded demo data already covers every view; the browser only renders.
 */
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdir, writeFile } from "node:fs/promises";

const PORT = 5173;
const BIN = "/Users/aashishjha/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const CDP = 9361;
const OUT = new URL("../docs/assets/screenshots/", import.meta.url).pathname;
await mkdir(OUT, { recursive: true });

const SHOTS = [
  { name: "01-dashboard", tab: null },
  { name: "02-directory", tab: "Directory" },
  { name: "03-leave", tab: "Leave" },
  { name: "04-recruitment", tab: "Recruitment" },
  { name: "05-reviews", tab: "Reviews" },
];

const chrome = spawn(BIN, [
  `--remote-debugging-port=${CDP}`,
  `--user-data-dir=/tmp/po-shots-${Date.now()}`,
  "--no-first-run", "--headless=new", "--force-color-profile=srgb",
  "--window-size=1280,800",
  `http://localhost:${PORT}/`,
], { stdio: "ignore" });

let page;
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
    page = list.find((t) => t.type === "page" && t.url.includes(String(PORT)));
    if (page) break;
  } catch {}
  await sleep(250);
}
if (!page) { console.error("no page"); chrome.kill(); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => {
  const i = ++id;
  pending.set(i, res);
  ws.send(JSON.stringify({ id: i, method, params }));
});
const ev = async (expr) =>
  (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
const until = async (expr, tries = 30) => {
  for (let i = 0; i < tries; i++) {
    if (await ev(expr)) return true;
    await sleep(300);
  }
  return false;
};

await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 2, mobile: false });

async function save(name) {
  await sleep(700);
  const r = await send("Page.captureScreenshot", { format: "png" });
  if (r.result?.data) {
    await writeFile(`${OUT}${name}.png`, Buffer.from(r.result.data, "base64"));
    console.log("saved", name);
  } else {
    console.error("capture failed:", JSON.stringify(r).slice(0, 200));
    process.exitCode = 1;
  }
}

await until(`document.querySelector("header") !== null`);

for (const s of SHOTS) {
  // reload between tabs so each shot starts from a clean dashboard state
  if (s.tab) {
    await ev(`location.reload()`);
    await until(`document.querySelector("header") !== null`);
    await until(`[...document.querySelectorAll("button, a")].some((el) => el.textContent.trim() === ${JSON.stringify(s.tab)})`);
    await ev(`[...document.querySelectorAll("button, a")].find((el) => el.textContent.trim() === ${JSON.stringify(s.tab)}).click()`);
    // wait until the tab's content actually rendered
    await sleep(1200);
  }
  await ev(`window.scrollTo(0, 0)`);
  await save(s.name);
}

ws.close();
chrome.kill();
process.exit(process.exitCode ?? 0);