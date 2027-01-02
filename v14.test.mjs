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
      const saved = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));

      await p.goto(pathToFileURL("play.html").href);
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#start");
      await hit("#opts button:first-child");
      await p.waitForTimeout(450);

      // 1. Continuous route: car -> 环湖公路 (road)
      await hit("#nav [data-key=car]");
      await p.waitForTimeout(350);
      await hit("#paths [data-route=road]");
      await p.waitForTimeout(700);
      assert.equal((await explore()).wild, "road");
      assert.ok((await p.textContent("#goal")).includes("环湖公路"));
      if (width === 1440) {
        await p.screenshot({ path: folder + "/road1440.jpg", quality: 91 });
      }

      // 2. Universal look-back at 环湖公路 -> flips stereo lakePan from left (<0) to right (>0)
      const panFwd = (await acoustic()).lakePan;
      assert.ok(panFwd < 0, `expected left-side lake on road, got ${panFwd}`);
      await hit("#lookback");
      await p.waitForTimeout(260);
      assert.equal((await explore()).lookBack, true);
      const panBack = (await acoustic()).lakePan;
      assert.ok(
        panBack > 0,
        `expected stereo lakePan flip when looking back (${panFwd} -> ${panBack})`,
      );
      await hit("#lookback");
      await p.waitForTimeout(200);
      assert.equal((await explore()).lookBack, false);

      // 3. Pickup 密封擦镜布 on road
      await hit("#paths [data-pickup=mirror_cloth]");
      assert.ok((await explore()).bag.items.includes("mirror_cloth"));

      // 4. Continuous route: road -> 旧石阶 (steps) -> pickup 干白石粉块
      await hit("#paths [data-route=steps]");
      await p.waitForTimeout(700);
      assert.equal((await explore()).wild, "steps");
      if (width === 1440) {
        await p.screenshot({ path: folder + "/steps1440.jpg", quality: 91 });
      }
      await hit("#paths [data-pickup=chalk]");

      // 5. Continuous route: steps -> 山林深处 (woods) -> pickup 防潮油布角 & 干松脂块
      await hit("#paths [data-route=woods]");
      await p.waitForTimeout(700);
      assert.equal((await explore()).wild, "woods");
      if (width === 1440) {
        await p.screenshot({ path: folder + "/woods1440.jpg", quality: 91 });
      }
      await hit("#paths [data-pickup=oilcloth]");
      await hit("#paths [data-pickup=pine_resin]");

      // 6. Open backpack -> combine 防潮油布角 + 密封擦镜布 => 防雾擦镜包 (lens_wrap)
      await hit("#bagBtn");
      assert.equal(await p.locator("#pack").isHidden(), false);
      await hit("#pack [data-item=oilcloth]");
      await hit("#pack-combine");
      await hit("#pack [data-item=mirror_cloth]");
      await p.waitForTimeout(220);
      assert.ok((await explore()).bag.items.includes("lens_wrap"));
      if (width === 1440) {
        await p.screenshot({ path: folder + "/pack1440.jpg", quality: 91 });
      } else if (width === 390) {
        await p.screenshot({ path: folder + "/mobile390.jpg", quality: 91 });
      }
      await hit("#pack .pack-head button");
      assert.equal(await p.locator("#pack").isHidden(), true);

      // 7. Continuous route: woods -> steps -> 废弃码头 (oldpier)
      await hit("#paths [data-route=steps]");
      await p.waitForTimeout(450);
      await hit("#paths [data-route=oldpier]");
      await p.waitForTimeout(700);
      assert.equal((await explore()).wild, "oldpier");
      if (width === 1440) {
        await p.screenshot({ path: folder + "/oldpier1440.jpg", quality: 91 });
      }
      await hit("#paths [data-pickup=flint]");
      await hit("#paths [data-pickup=wire]");

      // Combine flint + pine_resin => warm_tinder, then use at oldpier
      await hit("#bagBtn");
      await hit("#pack [data-item=flint]");
      await hit("#pack-combine");
      await hit("#pack [data-item=pine_resin]");
      await p.waitForTimeout(180);
      assert.ok((await explore()).bag.items.includes("warm_tinder"));
      await hit("#pack-use");
      await p.waitForTimeout(220);
      assert.equal((await explore()).bag.used["warm_tinder@oldpier"], true);

      // 8. Verify 9-pin smartphone offline map moves to road & use lens_wrap there
      await hit("#smart");
      await hit("[data-ph='unlock'].ph-unlock-btn");
      await hit("[data-app='map']");
      assert.ok((await p.locator("[data-ph='pin']").count()) >= 9);
      await hit("[data-ph='pin'][data-id='road']");
      await p.waitForTimeout(450);
      assert.equal((await explore()).wild, "road");
      await hit("[data-ph='close']");
      await hit("#bagBtn");
      await hit("#pack [data-item=lens_wrap]");
      await hit("#pack-use");
      assert.equal((await explore()).bag.used["lens_wrap@road"], true);

      // 9. Switch to 弱化指引 (minimal guide mode) & verify reload persistence
      await hit("#climate");
      await hit("#atmo [data-guide='minimal']");
      await hit("#climate");
      assert.equal(
        await p.evaluate(() => document.body.classList.contains("minimal-guide")),
        true,
      );
      const st1 = await saved();
      assert.equal(st1.explore.guideMode, "minimal");
      assert.equal(st1.explore.wild, "road");
      assert.ok(st1.bag.items.includes("lens_wrap"));

      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      await p.waitForTimeout(450);
      const exAfter = await explore();
      assert.equal(exAfter.wild, "road");
      assert.equal(exAfter.guideMode, "minimal");
      assert.ok(exAfter.bag.items.includes("lens_wrap"));

      // 10. Legacy save compatibility (missing bag & explore)
      await p.evaluate(() => {
        const d = JSON.parse(localStorage.getItem("rainlake.cinema.5"));
        delete d.bag;
        delete d.explore;
        localStorage.setItem("rainlake.cinema.5", JSON.stringify(d));
      });
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      await p.waitForTimeout(350);
      const exLegacy = await explore();
      assert.equal(exLegacy.wild, null);
      assert.equal(exLegacy.guideMode, "standard");
      assert.deepEqual(exLegacy.bag.items, []);

      assert.deepEqual(errors, []);
      console.log("v14", width, "OK");
    }),
  );
} finally {
  await b.close();
}
