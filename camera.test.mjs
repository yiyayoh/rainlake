import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import assert from "node:assert/strict";
const folder = process.env.SHOTS || "test-shots";
fs.mkdirSync(folder, { recursive: true });
const b = await chromium.launch(
  fs.existsSync("/usr/bin/chromium")
    ? { executablePath: "/usr/bin/chromium" }
    : { channel: "chrome" },
);
try {
  for (const [width, height] of [
    [1440, 810],
    [390, 844],
    [844, 390],
    [568, 320],
  ]) {
    const mobile = width < 960;
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      offline: true,
    });
    const issues = [];
    p.on("pageerror", (e) => issues.push(e.message));
    p.setDefaultTimeout(5500);
    const hit = (s) => p.locator(s)[mobile ? "tap" : "click"]();
    const tap = (u, v) =>
      mobile
        ? p.touchscreen.tap(width * u, height * v)
        : p.mouse.click(width * u, height * v);
    const snap = async (name) => {
      await p.waitForTimeout(520);
      await p.screenshot({
        path: folder + "/" + name + "-" + width + ".jpg",
        quality: 94,
      });
    };
    const state = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));
    const opt = () => hit("#opts button:first-child");
    const ready = () =>
      p.waitForSelector("body[data-ready=yes]", { state: "attached" });
    await p.goto(pathToFileURL(process.env.GAME || "play.html").href);
    await ready();
    await hit("#start");
    await opt();
    const u = width < height ? 0.49 : 0.307;
    await tap(u, 0.76);
    await tap(u, 0.76);
    assert.equal((await state()).moments.length, 1);
    await hit("#phone");
    if (mobile) {
      const cdp = await p.context().newCDPSession(p);
      const pinch = (type, d) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: d
            ? [-1, 1].map((i) => ({
                id: i + 2,
                x: width * 0.5 + i * d,
                y: height * 0.43,
              }))
            : [],
        });
      await pinch("touchStart", 45);
      await pinch("touchMove", 76);
      await pinch("touchEnd");
      assert.ok(parseFloat(await p.textContent("#mag")) > 1.6);
    }
    const readings = new Set();
    for (const [x, y] of [
      [0.32, 0.36],
      [0.18, 0.55],
      [0.47, 0.26],
      [0.74, 0.45],
      [0.66, 0.55],
    ]) {
      await tap(x, y);
      readings.add(await p.textContent("#mag"));
    }
    assert.ok(readings.size >= 2);
    await snap("finder");
    const rect = await p.locator("#finder").boundingBox();
    await hit("#act");
    await p.evaluate(() => document.getElementById("album").decode());
    const actual = await p
      .locator("#album")
      .evaluate((i) => i.naturalWidth / i.naturalHeight);
    assert.ok(Math.abs(actual - rect.width / rect.height) < 0.015);
    await hit("#moments summary");
    assert.equal(await p.locator("#entries p").count(), 1);
    await hit("#moments summary");
    await opt();
    await hit("[data-key=dock]");
    await p.waitForTimeout(500);
    await tap(0.8, 0.65);
    await hit("#phone");
    await hit("#act");
    await snap("journal");
    await hit("#older");
    await hit("#preview");
    if (mobile) {
      const cd = await p.context().newCDPSession(p);
      const r = await p.locator("#big").boundingBox();
      const swipe = (type, x) =>
        cd.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x
            ? [{ x: r.x + r.width * x, y: r.y + r.height * 0.5 }]
            : [],
        });
      await swipe("touchStart", 0.8);
      await swipe("touchMove", 0.2);
      await swipe("touchEnd");
    } else await hit("#nextPic");
    assert.ok((await p.textContent("#stampPic")).endsWith("2 / 2"));
    const downloaded = p.waitForEvent("download");
    await hit("#download");
    const dl = await downloaded;
    assert.equal(await dl.failure(), null);
    assert.ok(fs.statSync(await dl.path()).size > 8000);
    await hit("#closePic");
    await opt();
    if (!mobile) {
      for (let i = 0; i < 5; i++) {
        await hit("#phone");
        await hit("#act");
        await opt();
      }
      assert.equal((await state()).previous.length, 5);
    }
    await p.reload();
    await ready();
    await hit("#resume");
    await hit("#journal");
    assert.ok(
      (await p.textContent("#caption")).endsWith(mobile ? "2 / 2" : "6 / 6"),
    );
    assert.equal(await p.locator("#entries p").count(), 1);
    await p.evaluate(() => {
      const k = "rainlake.cinema.5",
        d = JSON.parse(localStorage.getItem(k));
      delete d.moments;
      delete d.previous;
      delete d.caption;
      localStorage.setItem(k, JSON.stringify(d));
    });
    await p.reload();
    await ready();
    await hit("#resume");
    await hit("#journal");
    assert.ok((await p.textContent("#caption")).endsWith("1 / 1"));
    if (!mobile) {
      await opt();
      await p.evaluate(() => {
        const old = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (v.length > 10000)
            throw new DOMException("Quota exceeded", "QuotaExceededError");
          return old.call(this, k, v);
        };
      });
      await hit("#phone");
      await hit("#act");
      assert.ok(await p.isVisible("#storage"));
      assert.equal((await state()).photo, "");
      assert.equal((await state()).place, "dock");
    }
    assert.deepEqual(issues, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await b.close();
}
