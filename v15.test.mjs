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
      const acoustic = () => p.evaluate(() => window.__rainlakeAcoustic());
      const archive = () => p.evaluate(() => window.__rainlakeArchive());
      const saved = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));

      await p.goto(pathToFileURL("play.html").href);
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });

      // 1. Title screen spoiler-free Replay Archive (往日手记)
      await hit("#archiveBtn");
      const arcText = await p.textContent("#story");
      assert.ok(arcText.includes("终章收录：0 / 3"));
      assert.ok(arcText.includes("尚未经历的雨夜终章"));
      assert.ok(arcText.includes("雨湖四境踏查"));
      if (width === 1440) {
        await p.screenshot({ path: folder + "/archive1440.jpg", quality: 91 });
      }
      await hit("#opts button:last-child");

      // 2. Start game & verify music/voice toggles in #atmo persist cleanly
      await hit("#start");
      await hit("#opts button:first-child");
      await p.waitForTimeout(450);

      await hit("#climate");
      assert.equal((await acoustic()).music, true);
      assert.equal((await acoustic()).voice, false);
      await hit("#atmo [data-music]");
      await hit("#atmo [data-voice]");
      assert.equal((await acoustic()).music, false);
      assert.equal((await acoustic()).voice, true);
      if (width === 1440) {
        await p.screenshot({ path: folder + "/atmo1440.jpg", quality: 91 });
      }
      await hit("#climate");

      // Reload & resume -> verify acoustics { music, voice } persisted
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      await p.waitForTimeout(350);
      assert.equal((await acoustic()).music, false);
      assert.equal((await acoustic()).voice, true);

      // Restore voice=false for quiet execution
      await hit("#climate");
      await hit("#atmo [data-voice]");
      await hit("#climate");

      // 3. Walk to road -> steps -> woods -> oldpier, craft warm_tinder & verify family + journal echoes
      await hit("#nav [data-key=car]");
      await p.waitForTimeout(250);
      await hit("#paths [data-route=road]");
      await p.waitForTimeout(300);
      await hit("#paths [data-route=steps]");
      await p.waitForTimeout(300);
      await hit("#paths [data-route=woods]");
      await p.waitForTimeout(300);
      await hit("#paths [data-pickup=pine_resin]");
      await hit("#paths [data-route=steps]");
      await p.waitForTimeout(300);
      await hit("#paths [data-route=oldpier]");
      await p.waitForTimeout(300);
      await hit("#paths [data-pickup=flint]");

      // Combine flint + pine_resin => warm_tinder
      await hit("#bagBtn");
      await hit("#pack [data-item=flint]");
      await hit("#pack-combine");
      await hit("#pack [data-item=pine_resin]");
      await hit("#pack .pack-head button");

      // Return to camp -> verify family status reacts to V1.4 exploration & crafted item
      await hit("#nav [data-key=home]");
      await p.waitForTimeout(350);
      await hit("#kin");
      const kinText = await p.textContent("#story");
      assert.ok(kinText.includes("防雨松脂火绒"), "expected 林岚 to notice warm_tinder");
      assert.ok(kinText.includes("环湖公路") || kinText.includes("旧码头"), "expected 宁溪 to notice wild exploration");
      await hit("#opts button:last-child");

      // Open Journal -> verify #echoes section populated and wild4 stamp recorded in archive
      await hit("#journal");
      assert.equal(await p.locator("#echoes").isHidden(), false);
      await hit("#echoes summary");
      const echoText = await p.textContent("#echoes p");
      assert.ok(echoText.includes("防雨松脂火绒"));
      assert.ok(echoText.includes("废弃码头"));
      assert.ok((await archive()).stamps.includes("wild4"));
      if (width === 1440) {
        await p.screenshot({ path: folder + "/journal-echo1440.jpg", quality: 91 });
      } else if (width === 390) {
        await p.screenshot({ path: folder + "/mobile390.jpg", quality: 91 });
      }
      await hit("#opts button:first-child");

      // 4. Verify New Game+ opening echo when rainlake.archive.1 has runs >= 1
      await p.evaluate(() => {
        const a = JSON.parse(localStorage.getItem("rainlake.archive.1") || "{}");
        a.runs = 1;
        a.echoEnabled = true;
        a.lastRun = { boat: "小雨号" };
        localStorage.setItem("rainlake.archive.1", JSON.stringify(a));
      });
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#start");
      const intro = await p.textContent("#story");
      assert.ok(intro.includes("雨点落在天幕上的节拍格外熟悉"));
      assert.ok(intro.includes("小雨号"));
      assert.equal((await archive()).runs, 1);

      // 5. Legacy save backward compatibility (missing music/voice in acoustics)
      await p.evaluate(() => {
        const d = JSON.parse(localStorage.getItem("rainlake.cinema.5") || "{}");
        d.acoustics = { spatial: true };
        localStorage.setItem("rainlake.cinema.5", JSON.stringify(d));
      });
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      await p.waitForTimeout(300);
      assert.equal((await acoustic()).music, true);
      assert.equal((await acoustic()).voice, false);
      assert.deepEqual(errors, []);
      console.log("v15", width, "OK");
    }),
  );
} finally {
  await b.close();
}
