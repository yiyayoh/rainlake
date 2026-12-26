import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import assert from "node:assert/strict";

const b = await chromium.launch(
  fs.existsSync("/usr/bin/chromium")
    ? { executablePath: "/usr/bin/chromium" }
    : { channel: "chrome" },
);
const folder = process.env.SHOTS || "test-shots";
fs.mkdirSync(folder, { recursive: true });

async function avgLuma(page, cx = 0.5, cy = 0.5, span = 0.3) {
  return page.evaluate(
    ([u, v, s]) => {
      const c = document.getElementById("world");
      const g = c.getContext("2d");
      const x = Math.max(0, Math.floor((u - s / 2) * c.width));
      const y = Math.max(0, Math.floor((v - s / 2) * c.height));
      const w = Math.max(4, Math.floor(s * c.width));
      const h = Math.max(4, Math.floor(s * c.height));
      const d = g.getImageData(x, y, w, h).data;
      let sum = 0;
      const count = d.length / 4;
      for (let i = 0; i < d.length; i += 4) {
        sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      }
      return sum / count;
    },
    [cx, cy, span],
  );
}

try {
  await Promise.all(
    [
      [1440, 810],
      [390, 844],
      [844, 390],
    ].map(async ([width, height]) => {
      const mobile = width < 1000;
      const p = await b.newPage({
        viewport: { width, height },
        offline: true,
        hasTouch: mobile,
        isMobile: mobile,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(8000);
      const hit = (s) => p.locator(s)[mobile ? "tap" : "click"]();
      const saved = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));

      await p.goto(pathToFileURL("play.html").href);
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#start");
      await hit("#opts button:first-child");
      await p.waitForTimeout(700);

      const eveningLuma = await avgLuma(p);
      if (width === 1440) {
        await p.screenshot({
          path: folder + "/evening1440.jpg",
          quality: 91,
        });
      }

      // Open atmosphere popover and switch to 黄昏 + 中雨
      await hit("#climate");
      assert.equal(await p.locator("#atmo").isHidden(), false);
      await hit("#atmo [data-time='1']");
      await hit("#atmo [data-weather='1']");
      await p.waitForTimeout(1600);
      assert.ok((await p.textContent("#time")).includes("黄昏 · 中雨"));
      if (width === 1440) {
        await hit("#climate");
        await p.screenshot({
          path: folder + "/dusk1440.jpg",
          quality: 91,
        });
        await hit("#climate");
      }

      // Switch to 深夜 + 暴雨 and verify genuine darkening
      await hit("#atmo [data-time='3']");
      await hit("#atmo [data-weather='2']");
      await p.waitForTimeout(1800);
      assert.ok((await p.textContent("#time")).includes("深夜 · 暴雨"));
      const midnightLuma = await avgLuma(p);
      assert.ok(
        midnightLuma < eveningLuma * 0.65,
        `expected midnight (${midnightLuma.toFixed(1)}) much darker than evening (${eveningLuma.toFixed(1)})`,
      );

      // Test lightning trigger
      await hit("#strike");
      await p.waitForTimeout(250);

      // Close popover and capture midnight camp
      await hit("#climate");
      assert.equal(await p.locator("#atmo").isHidden(), true);
      if (width === 1440) {
        await p.screenshot({
          path: folder + "/midnight1440.jpg",
          quality: 91,
        });
      }

      // Turn on flashlight at midnight and verify center illumination rises
      await hit("#lamp");
      await p.waitForTimeout(350);
      const litLuma = await avgLuma(p, 0.5, 0.5, 0.25);
      assert.ok(
        litLuma > midnightLuma * 1.15,
        `expected flashlight (${litLuma.toFixed(1)}) brighter than unlit midnight (${midnightLuma.toFixed(1)})`,
      );
      if (width === 1440) {
        await p.screenshot({
          path: folder + "/midnight-lamp1440.jpg",
          quality: 91,
        });
      } else if (width === 390) {
        await p.screenshot({
          path: folder + "/midnight-mobile390.jpg",
          quality: 91,
        });
      }

      // Verify car headlights & dock lakeside midnight scenes render cleanly
      await hit("[data-key=car]");
      await p.waitForTimeout(600);
      if (width === 1440) {
        await hit("#lamp"); // turn off flashlight to inspect pure car headlights
        await p.waitForTimeout(300);
        await p.screenshot({
          path: folder + "/car-night1440.jpg",
          quality: 91,
        });
      }
      await hit("[data-key=dock]");
      await p.waitForTimeout(600);

      // Reload & resume: verify climate persisted cleanly
      assert.deepEqual((await saved()).climate, { time: 3, weather: 2 });
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      await p.waitForTimeout(600);
      assert.ok((await p.textContent("#time")).includes("深夜 · 暴雨"));

      // Reset to 随剧情 (auto)
      await hit("#climate");
      await hit("#atmo [data-time='auto']");
      await hit("#atmo [data-weather='auto']");
      assert.deepEqual((await saved()).climate, { time: null, weather: null });
      assert.deepEqual(errors, []);
      console.log("v10", width, "OK");
    }),
  );
} finally {
  await b.close();
}
