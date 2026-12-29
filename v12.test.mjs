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
      p.setDefaultTimeout(9000);
      const hit = (s) => p.locator(s)[mobile ? "tap" : "click"]();
      const saved = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));

      await p.goto(pathToFileURL("play.html").href);
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#start");
      await hit("#opts button:first-child");

      // Wait briefly for first organic ambient family banter (~5.5s)
      await p.waitForSelector("#banter:not([hidden])", { timeout: 8500 });
      if (width === 1440) {
        await p.screenshot({ path: folder + "/banter1440.jpg", quality: 91 });
      }

      // Open 家人近况与闲聊
      await hit("#kin");
      const summary = await p.textContent("#story");
      assert.ok(summary.includes("林岚（妻子）"));
      assert.ok(summary.includes("宁溪（女儿）"));
      assert.ok(summary.includes("小满（儿子）"));
      if (width === 1440) {
        await p.screenshot({ path: folder + "/kin1440.jpg", quality: 91 });
      } else if (width === 390) {
        await p.screenshot({ path: folder + "/mobile390.jpg", quality: 91 });
      }

      // Chat with 林岚 and choose option 1 (试喝菌菇汤)
      await hit("#opts button:first-child");
      await hit("#opts button:first-child");
      await hit("#opts button:first-child");

      // Verify family memory updated, bond incremented, and smartphone chat received reactive message
      const st1 = await saved();
      assert.equal(st1.family.tags.soup, "试喝菌菇汤");
      assert.equal(st1.family.bond.wife, 1);
      assert.ok(st1.handset.chats.some((m) => m.text.includes("菌菇汤")));

      // Reopen 家人近况 and verify 林岚's live status remembers the soup choice!
      await hit("#kin");
      const summaryAfter = await p.textContent("#story");
      assert.ok(summaryAfter.includes("葱花") || summaryAfter.includes("小火"));
      await hit("#opts button:last-child");

      // Reload & resume -> verify family memory persists cleanly
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      const st2 = await saved();
      assert.equal(st2.family.tags.soup, "试喝菌菇汤");
      assert.equal(st2.family.bond.wife, 1);
      assert.deepEqual(errors, []);
      console.log("v12", width, "OK");
    }),
  );
} finally {
  await b.close();
}
