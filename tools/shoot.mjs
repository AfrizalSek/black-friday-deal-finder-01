// tools/shoot.mjs — takes the entry's 4 screenshots with Playwright and
// checks the site actually works while it is at it: deals render, the
// search narrows the grid, a deal page opens, and no console error fires.
// Run with the test server up: node serve.ts (localhost:8080).
// Usage: node tools/shoot.mjs

import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const BASE = "http://localhost:8081";
const EXE = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell`;

const browser = await chromium.launch({ executablePath: EXE });
const errors = [];
const results = {};

async function shot(name, viewport, setup) {
  const page = await browser.newPage({ viewport });
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${name}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForSelector(".card", { timeout: 30000 });
  if (setup) await setup(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${ROOT}screenshots/${name}`, type: "jpeg", quality: 82 });
  results[name] = await page.evaluate(() => ({
    cards: document.querySelectorAll(".card").length,
    count: document.getElementById("count")?.textContent ?? "",
    detailOpen: !document.getElementById("detail").hidden,
  }));
  await page.close();
}

mkdirSync(`${ROOT}screenshots`, { recursive: true });

// Cover: the full board, desktop.
await shot("1-cover.jpg", { width: 1280, height: 720 });

// Search visibly working: type "airpods" and show the narrowed grid.
await shot("2-search.jpg", { width: 1280, height: 720 }, async (page) => {
  await page.click("#q");
  await page.keyboard.type("airpods", { delay: 30 });
  await page.waitForFunction(() => document.querySelectorAll(".card").length < 35, null, { timeout: 10000 });
});

// One deal's page, desktop.
await shot("3-detail.jpg", { width: 1280, height: 720 }, async (page) => {
  await page.evaluate(() => { location.hash = "#/deal/sony-bravia-6-65"; });
  await page.waitForSelector("#detail:not([hidden])", { timeout: 10000 });
});

// The board on a phone.
await shot("4-phone.jpg", { width: 390, height: 844 });

await browser.close();
console.log(JSON.stringify(results, null, 2));
console.log("console errors:", errors.length ? errors : "none");
if (errors.length) process.exit(1);
