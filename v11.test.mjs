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

async function regionLuma(page, u, v, span = 0.22) {
  return page.evaluate(
    ([cx, cy, s]) => {
      const c = document.getElementById("world");
      const g = c.getContext("2d");
      const x = Math.max(0, Math.floor((cx - s / 2) * c.width));
      const y = Math.max(0, Math.floor((cy - s / 2) * c.height));
      const w = Math.max(4, Math.floor(s * c.width));
      const h = Math.max(4, Math.floor(s * c.height));
      const d = g.getImageData(x, y, w, h).data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4)
        sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      return sum / (d.length / 4);
    },
    [u, v, span],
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
      await p.waitForTimeout(500);

      // Switch to midnight to verify phone screen glow affects canvas brightness
      await hit("#climate");
      await hit("#atmo [data-time='3']");
      await hit("#climate");
      await p.waitForTimeout(1400);
      const glowX = width < height ? 0.5 : 0.78;
      const darkRight = await regionLuma(p, glowX, 0.56);

      // Open smartphone -> Lock Screen
      await hit("#smart");
      assert.equal(await p.locator("#handset").isHidden(), false);
      await p.waitForTimeout(600);
      const glowRight = await regionLuma(p, glowX, 0.56);
      assert.ok(
        glowRight > darkRight * 1.15,
        `expected phone glow (${glowRight.toFixed(1)}) brighter than unlit night (${darkRight.toFixed(1)})`,
      );
      assert.ok((await p.textContent("#ph-clock")).includes("17:40"));
      if (width === 1440) {
        await p.screenshot({ path: folder + "/lock1440.jpg", quality: 91 });
      }

      // Restore evening for clean daytime app screenshots & signal testing
      await hit("#climate");
      await hit("#atmo [data-time='0']");
      await hit("#climate");
      await hit("#smart");
      await p.waitForTimeout(500);

      // Unlock -> Home Screen
      await hit("[data-ph='unlock'].ph-unlock-btn");
      assert.equal(await p.locator(".ph-app").count(), 9);
      if (width === 1440) {
        await p.screenshot({ path: folder + "/home1440.jpg", quality: 91 });
      } else if (width === 390) {
        await p.screenshot({ path: folder + "/mobile390.jpg", quality: 91 });
      }

      // 1. Family Chat
      await hit("[data-app='chat']");
      await hit("[data-ph='reply'][data-id='dinner']");
      await p.waitForTimeout(800);
      assert.ok((await p.locator(".ph-msg").count()) >= 5);
      if (width === 1440) {
        await p.screenshot({ path: folder + "/chat1440.jpg", quality: 91 });
      }

      // 2. Call & Contacts
      await hit("[data-ph='home']");
      await hit("[data-app='call']");
      await hit("[data-ph='dial'][data-id='wife']");
      await p.waitForTimeout(1100);
      assert.ok((await p.locator(".ph-call-line").count()) === 1);
      await hit("[data-ph='hangup']");

      // 3. Video Recorder
      await hit("[data-ph='home']");
      await hit("[data-app='video']");
      await hit("[data-ph='vid-toggle']");
      await p.waitForTimeout(450);
      await hit("[data-ph='vid-toggle']");
      assert.equal(await p.locator(".ph-clip").count(), 1);

      // 4. Voice Recorder
      await hit("[data-ph='home']");
      await hit("[data-app='recorder']");
      await hit("[data-ph='rec-toggle']");
      await p.waitForTimeout(400);
      await hit("[data-ph='rec-toggle']");
      assert.equal(await p.locator("[data-ph='rec-play']").count(), 1);
      await hit("[data-ph='rec-play']");

      // 5. Weather
      await hit("[data-ph='home']");
      await hit("[data-app='weather']");
      assert.ok((await p.textContent("#ph-hum")).includes("%"));

      // 6. Map -> move to dock
      await hit("[data-ph='home']");
      await hit("[data-app='map']");
      await hit("[data-ph='pin'][data-id='dock']");
      await p.waitForTimeout(400);
      assert.equal((await saved()).place, "dock");
      if (width === 1440) {
        await p.screenshot({ path: folder + "/map1440.jpg", quality: 91 });
      }

      // 7. Compass
      await hit("[data-ph='home']");
      await hit("[data-app='compass']");
      assert.ok((await p.textContent("#ph-deg")).includes("°"));

      // 8. Reload & verify persistence
      await hit("[data-ph='close']");
      assert.equal(await p.locator("#handset").isHidden(), true);
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      const st = await saved();
      assert.ok(st.handset.replied.includes("dinner"));
      assert.ok(st.handset.recordings.length >= 1);
      assert.deepEqual(errors, []);
      console.log("v11", width, "OK");
    }),
  );
} finally {
  await b.close();
}
