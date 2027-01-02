import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import fs from "node:fs";
const folder = process.env.SHOTS || "test-shots";
fs.mkdirSync(folder, { recursive: true });
const launchOpts = fs.existsSync("/usr/bin/chromium")
  ? { executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] }
  : { channel: "chrome" };
const b = await chromium.launch(launchOpts);
const outcomes = new Set();
const metrics = [];
try {
  await Promise.all(
    [0, 1, 2].map(async (format) => {
      const mobile = format > 0;
      const p = await b.newPage({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1440, height: 810 },
        isMobile: mobile,
        hasTouch: mobile,
        offline: true,
      });
      const errors = [];
      p.on("pageerror", (e) => {
        errors.push(e.message);
        console.error(e.message.slice(0, 100));
      });
      p.setDefaultTimeout(12000);
      const hit = (s) => p.locator(s)[mobile ? "tap" : "click"](),
        opt = (n = 1) => hit("#opts button:nth-child(" + n + ")"),
        act = () => hit("#act"),
        nav = (k) => hit("#nav [data-key=" + k + "]");
      const ready = () =>
        p.waitForSelector("body[data-ready=yes]", {
          state: "attached",
          timeout: 15000,
        });
      const shot = async (name) => {
        await p.waitForTimeout(750);
        await p.screenshot({ path: folder + "/" + name + ".jpg", quality: 94 });
      };
      const state = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));
      const cdp = await p.context().newCDPSession(p);
      async function drag(dx, dy) {
        const { width: w, height: h } = p.viewportSize();
        const n = Math.ceil(Math.max(Math.abs(dx) / w, Math.abs(dy) / h) * 3);
        for (let i = 0; i < n; i++) {
          const a = w * 0.5 - dx / n / 2,
            d = h * 0.48 - dy / n / 2;
          if (mobile) {
            const touch = (type, x, y) =>
              cdp.send("Input.dispatchTouchEvent", {
                type,
                touchPoints: x ? [{ x, y }] : [],
              });
            await touch("touchStart", a, d);
            await touch("touchMove", a + dx / n, d + dy / n);
            await touch("touchEnd");
          } else {
            await p.mouse.move(a, d);
            await p.mouse.down();
            await p.mouse.move(a + dx / n, d + dy / n, { steps: 3 });
            await p.mouse.up();
          }
        }
      }
      const t0 = Date.now();
      await p.goto(pathToFileURL(process.env.GAME || "play.html").href);
      await ready();
      metrics.push({
        env: ["desktop", "landscape", "portrait"][format],
        readyMs: Date.now() - t0,
      });
      if (!mobile) await shot("title");
      await hit("#start");
      await opt();
      if (format !== 1) await shot(mobile ? "portrait" : "wide");
      if (format === 1) {
        await p.setViewportSize({ width: 844, height: 390 });
        await shot("landscape");
      }
      await hit("#plus");
      await drag(90, 0);
      await hit("#minus");
      if (!mobile) await p.keyboard.press("f");
      else await hit("#lamp");
      assert.equal(await p.getAttribute("#lamp", "aria-pressed"), "true");
      await hit("#lamp");
      await hit("#phone");
      await act();
      assert.ok(
        (await p.getAttribute("#album", "src")).startsWith("data:image/jpeg"),
      );
      await opt();
      await nav("dock");
      if (!mobile) {
        await shot("dock");
        await hit("#phone");
        await shot("camera");
        await hit("#phone");
      }
      if (!mobile) {
        for (const name of ["dock", "car", "tent"]) {
          await nav(name);
          await hit("#phone");
          await hit("#plus");
          await hit("#plus");
          if (name === "tent") await drag(610, 0);
          await p.waitForFunction(() =>
            document.getElementById("field").textContent.includes("可以拍摄"),
          );
          await act();
          assert.ok((await state()).collection[name]);
          if (name === "tent") {
            if (!(await p.locator("#book").evaluate((el) => el.open)))
              await hit("#book summary");
            await shot("collection");
            const file = p.waitForEvent("download");
            await hit("#book a");
            assert.ok(fs.statSync(await (await file).path()).size > 12000);
          }
          await opt();
        }
      }
      await nav("home");
      if (!mobile) await p.keyboard.press("e");
      else await act();
      await opt();
      await nav("shore");
      if (!mobile) await shot("shore");
      await act();
      await opt(2);
      await nav("dock");
      await hit("#phone");
      await p.waitForFunction(
        () => document.getElementById("field").textContent.includes("可以拍摄"),
        null,
        { timeout: 24000 },
      );
      await act();
      assert.ok((await state()).collection.water);
      await opt();
      await nav("tent");
      await act();
      await act();
      await opt();
      assert.equal((await state()).place, "car");
      await p.reload();
      await ready();
      await hit("#resume");
      assert.ok((await state()).collection.water);
      await act();
      await opt();
      await opt(2);
      await opt();
      await hit("#turn");
      await act();
      await opt();
      await nav("home");
      await act();
      await opt(mobile ? 2 : 1);
      await nav("shore");
      await act();
      await opt();
      let x = 0.5,
        y = 0.79;
      const { width: w, height: h } = p.viewportSize();
      for (const [u, v] of [
        [0.69, 0.58],
        [0.315, 0.39],
        [0.54, 0.263],
      ]) {
        await drag(
          (x - u) * Math.max(w, h * 1.78) * 2.8,
          (y - v) * Math.max(h, w / 1.78) * 2.8,
        );
        x = u;
        y = v;
        if (format !== 1)
          await p.waitForFunction(
            (k) =>
              JSON.parse(localStorage.getItem("rainlake.cinema.5")).collection[
                k
              ],
            v === 0.58 ? "scan9" : v === 0.39 ? "scan10" : "scan4",
          );
        await act();
        if (v > 0.3) await opt();
      }
      await p.waitForFunction(
        () => document.querySelector("video").currentTime > 0.2,
      );
      if (!mobile) await hit("#skip");
      await p.waitForSelector("#film", { state: "hidden", timeout: 24000 });
      await opt();
      await act();
      await opt((await state()).code - 1);
      outcomes.add(await p.textContent("#speaker"));
      await opt(2);
      await hit("#resume");
      await act();
      await opt();
      outcomes.add(await p.textContent("#speaker"));
      assert.deepEqual(errors, []);
      console.log(["desktop", "landscape", "portrait"][format], "OK");
      await p.close();
    }),
  );
  assert.equal(outcomes.size, 3);
  console.log("METRICS:", JSON.stringify(metrics));
} finally {
  await b.close();
}
