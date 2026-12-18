/* Screenshot script for PeopleOS.
 * Run: node test/shots.mjs
 * Requires: playwright (npm install -D playwright)
 * Starts dev server on :5173, captures screenshots.
 */

import { spawn } from "node:child_process"
import { writeFileSync, existsSync, mkdirSync } from "node:fs"
import path from "node:path"

const SHOTS = [
  { name: "01-dashboard", url: "/" },
  { name: "02-directory", url: "/", click: "Directory" },
  { name: "03-leave", url: "/", click: "Leave" },
  { name: "04-recruitment", url: "/", click: "Recruitment" },
  { name: "05-reviews", url: "/", click: "Reviews" },
]

const DIR = path.resolve("docs/assets/screenshots")
if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true })

const script = `
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const shots = ${JSON.stringify(SHOTS)};
  for (const s of shots) {
    await page.goto("http://localhost:5173" + s.url);
    await page.waitForSelector("header");
    await new Promise(r => setTimeout(r, 800));
    if (s.click) {
      await page.getByText(s.click).click();
      await new Promise(r => setTimeout(r, 600));
    }
    await page.screenshot({ path: "${DIR}/" + s.name + ".png", fullPage: false });
    console.log("OK", s.name);
  }
  await browser.close();
})();
`
writeFileSync("/tmp/peopleos-shots.mjs", script)
console.log("Run: cd people-os/test && npx playwright run /tmp/peopleos-shots.mjs")