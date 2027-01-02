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
      p.setDefaultTimeout(10000);
      const hit = (s) => p.locator(s)[mobile ? "tap" : "click"]();
      const explore = () => p.evaluate(() => window.__rainlakeExplore());
      const acoustic = () => p.evaluate(() => window.__rainlakeAcoustic());

      await p.goto(pathToFileURL("play.html").href);
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#start");
      await hit("#opts button:first-child");
      await p.waitForTimeout(450);

      // 1. Real photographic look-back at 栈桥 (dock -> dock_back)
      await hit("#nav [data-key=dock]");
      await p.waitForTimeout(450);
      await hit("#lookback");
      await p.waitForTimeout(700);
      assert.equal((await explore()).viewKey, "dock_back");
      if (width === 1440) {
        await p.screenshot({ path: folder + "/dock-back1440.jpg", quality: 91 });
      }
      await hit("#lookback");
      await p.waitForTimeout(450);
      assert.equal((await explore()).viewKey, "dock");

      // 2. True deep-night photography crossfade on 栈桥 (dock -> dock_night blend)
      await hit("#climate");
      await hit("#atmo [data-time='3']");
      await hit("#atmo [data-weather='2']");
      await hit("#climate");
      await p.waitForTimeout(1600);
      assert.ok(
        (await explore()).nightBlend > 0.7,
        `expected dock_night real photo crossfade > 0.7, got ${(await explore()).nightBlend}`,
      );
      if (width === 1440) {
        await p.screenshot({ path: folder + "/dock-night1440.jpg", quality: 91 });
      }

      // 3. True deep-night photography crossfade on 环湖公路 (road -> road_night blend)
      await hit("#nav [data-key=car]");
      await p.waitForTimeout(300);
      await hit("#paths [data-route=road]");
      await p.waitForTimeout(1000);
      assert.ok(
        (await explore()).nightBlend > 0.7,
        `expected road_night real photo crossfade > 0.7, got ${(await explore()).nightBlend}`,
      );
      if (width === 1440) {
        await p.screenshot({ path: folder + "/road-night1440.jpg", quality: 91 });
      }

      // Restore evening for crisp daytime overlook, pavilion & reverse views
      await hit("#climate");
      await hit("#atmo [data-time='0']");
      await hit("#atmo [data-weather='0']");
      await hit("#climate");
      await p.waitForTimeout(800);

      // 4. Real photographic look-back at 环湖公路 (road -> road_back)
      await hit("#lookback");
      await p.waitForTimeout(650);
      assert.equal((await explore()).viewKey, "road_back");
      assert.ok((await acoustic()).lakePan > 0.25);
      await hit("#lookback");
      await p.waitForTimeout(450);

      // 5. Explore 山腰观湖台 (overlook)
      await hit("#paths [data-route=overlook]");
      await p.waitForTimeout(750);
      assert.equal((await explore()).wild, "overlook");
      assert.ok((await p.textContent("#goal")).includes("山腰观湖台"));
      if (width === 1440) {
        await p.screenshot({ path: folder + "/overlook1440.jpg", quality: 91 });
      } else if (width === 390) {
        await p.screenshot({ path: folder + "/overlook-mobile390.jpg", quality: 91 });
      }

      // 6. Explore 旧避雨亭 (pavilion) & verify ceramic roof-tile rain acoustic profile
      await hit("#paths [data-route=pavilion]");
      await p.waitForTimeout(750);
      assert.equal((await explore()).wild, "pavilion");
      const acPav = await acoustic();
      assert.ok(acPav.label.includes("青瓦雨声"));
      assert.equal(acPav.space, "sheltered");
      if (width === 1440) {
        await p.screenshot({ path: folder + "/pavilion1440.jpg", quality: 91 });
      }

      // 7. Verify 11-pin smartphone offline map includes overlook & pavilion
      await hit("#smart");
      await hit("[data-ph='unlock'].ph-unlock-btn");
      await hit("[data-app='map']");
      assert.equal(await p.locator("[data-ph='pin']").count(), 11);
      await hit("[data-ph='pin'][data-id='oldpier']");
      await p.waitForTimeout(550);
      await hit("[data-ph='close']");
      await hit("#lookback");
      await p.waitForTimeout(650);
      assert.equal((await explore()).viewKey, "oldpier_back");

      assert.deepEqual(errors, []);
      console.log("v16", width, "OK");
    }),
  );
} finally {
  await b.close();
}
