import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
fs.mkdirSync("shots", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1280, height: 720 },
      hasTouch: mobile,
      isMobile: mobile,
      offline: true,
    });
    p.setDefaultTimeout(3500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      let cb,
        t = 0;
      window.requestAnimationFrame = (f) => (cb = f);
      window.tick = (n) => {
        while (n--) cb((t += 50));
      };
    });
    await p.goto(
      pathToFileURL(process.env.GAME || process.cwd() + "/play.html").href,
    );
    await p.waitForSelector("body[data-ready=yes]", {
      state: "attached",
      timeout: 10000,
    });
    const tick = (n = 1) => p.evaluate((n) => tick(n), n);
    const click = async (s) => {
      let l = p.locator(s);
      await (mobile ? l.tap() : l.click());
      await tick();
    };
    const opt = (i = 1) => click("#opts button:nth-child(" + i + ")");
    const press = async (k) => {
      await p.keyboard.press(k);
      await tick();
    };
    const act = () => (mobile ? click("#act") : press("e"));
    let swipe;
    const move = async (k, n) => {
      if (mobile) {
        const r = await p.locator("#stick").boundingBox(),
          x = r.x + 52,
          y = r.y + 52;
        return swipe(
          x,
          y,
          x + ({ a: -46, d: 46 }[k] || 0),
          y + ({ w: -46, s: 46 }[k] || 0),
          n,
        );
      }
      await p.keyboard.down(k);
      await tick(n);
      await p.keyboard.up(k);
      await tick();
    };
    const shot = (name) =>
      p.screenshot({ path: "shots/" + name + ".jpg", quality: 92 });
    assert(
      Math.abs((await p.locator("video").evaluate((v) => v.duration)) - 12) <
        0.1,
    );
    await click("#start");
    await opt();
    await tick(4);
    await shot(mobile ? "portrait" : "camp");
    if (mobile) {
      const c = await p.context().newCDPSession(p);
      swipe = async (x, y, u, v, n) => {
        for (let [type, touchPoints] of [
          ["touchStart", [{ x, y }]],
          ["touchMove", [{ x: u, y: v }]],
          ["touchEnd", []],
        ]) {
          await c.send("Input.dispatchTouchEvent", { type, touchPoints });
          if (type === "touchMove") await tick(n);
        }
        await tick();
      };
      let r = await p.locator("#stick").boundingBox();
      await click("#mark");
      await move("w", 14);
      await swipe(300, 340, 230, 340, 1);
      await swipe(230, 340, 300, 340, 1);
      await click("#lamp");
      await p.setViewportSize({ width: 844, height: 390 });
      await tick();
      await shot("landscape");
    } else {
      await p.mouse.move(450, 320);
      await p.mouse.down();
      await p.mouse.move(540, 335);
      await p.mouse.up();
      await click("#mark");
      await press("f");
      await move("w", 14);
    }
    assert(await p.isVisible("#act"));
    await (mobile ? click("#phone") : press("p"));
    await act();
    assert(await p.locator("#album").evaluate((i) => i.src.length > 3000));
    await opt();
    await act();
    await opt();
    assert.match(await p.innerText("#goal"), /小满/);
    assert.deepEqual(errors, []);
    console.log(mobile ? "touch" : "desktop", "camp OK");

    await click("#pause");
    await opt();
    await move("d", 28);
    await click("#mark");
    await move("w", 34);
    await act();
    await opt(2);
    const check = async () => {
      assert(
        await p.isVisible("#act"),
        (await p.innerText("#goal")) + " " + (await p.innerText("#mark")),
      );
      await act();
    };
    await move("s", 39);
    await move("a", 49);
    await check();
    await check();
    await opt();
    assert.match(await p.innerText("#goal"), /收音机/);
    await p.reload();
    await click("#resume");
    if (mobile) await swipe(350, 180, 396, 180, 1);
    else {
      await p.mouse.move(350, 300);
      await p.mouse.down();
      await p.mouse.move(396, 300);
      await p.mouse.up();
    }
    await move("d", 54);
    await move("w", 14);
    await check();
    await opt();
    await opt(2);
    await opt();
    assert(!(await p.isVisible("#act")));
    await click("#turn");
    await check();
    await opt();
    await move("w", 14);
    await click("#mark");
    await move("w", 38);
    await check();
    await opt(mobile ? 2 : 1);
    await click("#mark");
    await move("w", 24);
    await check();
    await opt();
    await move("w", 27);
    await move("d", 16);
    await check();
    await opt();
    await move("a", 32);
    await move("w", 20);
    await check();
    await opt();
    await move("w", 10);
    await check();
    assert(await p.isVisible("#film"));
    await p.waitForFunction(
      () => document.querySelector("video").currentTime > 0.2,
      null,
      { polling: 100 },
    );
    if (!mobile) await click("#skip");
    else await p.locator("#film").waitFor({ state: "hidden", timeout: 16000 });
    await opt();
    await move("w", 28);
    await check();
    const correct = await p.evaluate(
      () => JSON.parse(localStorage.getItem("rainlake.v2")).code - 1,
    );
    await opt(correct);
    const title = await p.innerText("#speaker");
    assert(title.startsWith(mobile ? "尾声" : "结局一"));
    await opt(2);
    await click("#resume");
    await move("w", 28);
    await check();
    await opt();
    assert((await p.innerText("#speaker")).startsWith("结局二"));
    assert(await p.isVisible("#speaker"));
    assert.equal(await p.locator("#opts button").count(), 2);
    assert.deepEqual(errors, []);
    console.log("five chapters OK");
    await p.close();
  }
} finally {
  await browser.close();
}
