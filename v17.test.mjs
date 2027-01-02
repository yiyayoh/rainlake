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

      await p.goto(pathToFileURL("play.html").href);
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#start");
      await hit("#opts button:first-child");
      await p.waitForTimeout(450);

      // 1. Cinema pure-viewing mode via #atmo button and exit via #cinemaExit
      await hit("#climate");
      await hit("#atmo [data-cinema='toggle']");
      await p.waitForTimeout(450);
      assert.equal((await explore()).cinemaView, true);
      assert.equal(await p.locator("#cinemaExit").isVisible(), true);
      assert.equal(
        await p.evaluate(() => document.body.classList.contains("cinema-view")),
        true,
      );
      if (width === 1440) {
        await p.screenshot({ path: folder + "/v17-cinema1440.jpg", quality: 91 });
      } else if (width === 390) {
        await p.screenshot({ path: folder + "/v17-cinema390.jpg", quality: 91 });
      }
      await hit("#cinemaExit");
      await p.waitForTimeout(350);
      assert.equal((await explore()).cinemaView, false);
      assert.equal(await p.locator("#cinemaExit").isVisible(), false);

      // 2. Desktop keyboard shortcuts: U toggles cinema mode, Esc exits, N toggles mute
      if (!mobile) {
        await p.keyboard.press("KeyU");
        await p.waitForTimeout(250);
        assert.equal((await explore()).cinemaView, true);
        await p.keyboard.press("Escape");
        await p.waitForTimeout(250);
        assert.equal((await explore()).cinemaView, false);

        await p.keyboard.press("KeyN");
        await p.waitForTimeout(150);
        assert.equal((await explore()).muted, true);
        await p.keyboard.press("KeyN");
        await p.waitForTimeout(150);
        assert.equal((await explore()).muted, false);
      }

      // 3. Double-tap / double-click empty scenery smoothly zooms in and resets
      await hit("#nav [data-key=dock]");
      await p.waitForTimeout(450);
      const beforeZoom = (await explore()).zoom;
      const tapX = Math.round(width * 0.25);
      const tapY = Math.round(height * 0.32);
      if (mobile) {
        await p.touchscreen.tap(tapX, tapY);
        await p.waitForTimeout(90);
        await p.touchscreen.tap(tapX, tapY);
      } else {
        await p.mouse.click(tapX, tapY);
        await p.waitForTimeout(90);
        await p.mouse.click(tapX, tapY);
      }
      await p.waitForTimeout(750);
      const zoomed = (await explore()).zoom;
      assert.ok(
        zoomed > beforeZoom + 0.3,
        `expected double-tap smooth zoom > ${beforeZoom + 0.3}, got ${zoomed}`,
      );
      if (mobile) {
        await p.touchscreen.tap(tapX, tapY);
        await p.waitForTimeout(90);
        await p.touchscreen.tap(tapX, tapY);
      } else {
        await p.mouse.click(tapX, tapY);
        await p.waitForTimeout(90);
        await p.mouse.click(tapX, tapY);
      }
      await p.waitForTimeout(850);
      const resetZoom = (await explore()).zoom;
      assert.ok(
        Math.abs(resetZoom - 1.065) < 0.08,
        `expected double-tap reset near 1.065, got ${resetZoom}`,
      );

      // 4. Flashlight smooth damping & raindrop glint in deep-night storm
      await hit("#climate");
      await hit("#atmo [data-time='3']");
      await hit("#atmo [data-weather='2']");
      await hit("#climate");
      await hit("#lamp");
      if (!mobile) {
        await p.mouse.move(width * 0.72, height * 0.44);
      } else {
        await p.touchscreen.tap(Math.round(width * 0.72), Math.round(height * 0.44));
      }
      await p.waitForTimeout(650);
      const beamState = await explore();
      assert.ok(
        Math.hypot(
          beamState.beam[0] - beamState.beamTarget[0],
          beamState.beam[1] - beamState.beamTarget[1],
        ) < 0.08,
        "expected damped beam to converge smoothly toward target",
      );
      if (width === 1440) {
        await p.waitForTimeout(750);
        await p.screenshot({ path: folder + "/v17-beam1440.jpg", quality: 91 });
      }
      await hit("#lamp");

      // 5. Soft-feathered windshield fog wipe in car cabin
      await hit("#nav [data-key=car]");
      await p.waitForTimeout(350);
      await hit("#detour");
      await p.waitForTimeout(450);
      assert.equal((await explore()).viewKey, "cabin");
      const wx = Math.round(width * 0.5);
      const wy = Math.round(height * 0.36);
      if (mobile) {
        await p.touchscreen.tap(wx, wy);
      } else {
        await p.mouse.click(wx, wy);
      }
      await p.waitForTimeout(250);
      assert.equal((await explore()).hasClearSpot, true);

      assert.deepEqual(errors, []);
      console.log("v17", width, "OK");
    }),
  );
} finally {
  await b.close();
}
