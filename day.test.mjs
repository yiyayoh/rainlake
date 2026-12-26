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
      p.on("pageerror", (e) => errors.push(e.name));
      p.setDefaultTimeout(8000);
      const hit = (s) => p.locator(s)[mobile ? "tap" : "click"]();
      const saved = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));
      await p.goto(pathToFileURL("play.html").href);
      await hit("#start");
      await hit("#opts button:first-child");
      for (const [loc, name] of Object.entries({
        tent: "inside",
        car: "cabin",
        dock: "trail",
        home: "tea",
        shore: "shallow",
      })) {
        await hit("[data-key=" + loc + "]");
        await hit("#detour");
        await p.waitForTimeout(800);
        assert.ok((await saved()).away);
        if (!mobile || name === "inside")
          await p.screenshot({
            path: folder + "/" + name + width + ".jpg",
            quality: 91,
          });
        if (name === "cabin") await p.mouse.click(width * 0.4, height * 0.43);
        await hit("#act");
        await hit("#opts button:nth-child(" + (mobile ? 2 : 1) + ")");
        assert.ok((await saved()).outing[name]);
        if (name === "trail") {
          await p.reload();
          await hit("#resume");
          assert.ok((await saved()).away);
        }
        await hit("#detour");
        assert.equal((await saved()).away, false);
      }
      await hit("#journal");
      await hit("#diary summary");
      assert.ok(
        (await p.textContent("#diary p")).includes(
          (await saved()).outing.shallow,
        ),
      );
      await hit("#opts button:first-child");
      await hit("[data-key=home]");
      await hit("#act");
      await hit("#opts button:first-child");
      assert.equal((await saved()).step, 1);
      assert.deepEqual(errors, []);
      console.log(width, "OK");
    }),
  );
} finally {
  await b.close();
}
