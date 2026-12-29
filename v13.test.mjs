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

async function samplePatch(page, cx = 0.84, cy = 0.66, span = 0.12) {
  return page.evaluate(
    ([u, v, s]) => {
      const c = document.getElementById("world");
      const g = c.getContext("2d");
      const x = Math.max(0, Math.floor((u - s / 2) * c.width));
      const y = Math.max(0, Math.floor((v - s / 2) * c.height));
      const w = Math.max(8, Math.floor(s * c.width));
      const h = Math.max(8, Math.floor(s * c.height));
      return Array.from(g.getImageData(x, y, w, h).data);
    },
    [cx, cy, span],
  );
}

function patchDiff(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i += 4) {
    sum +=
      Math.abs(a[i] - b[i]) +
      Math.abs(a[i + 1] - b[i + 1]) +
      Math.abs(a[i + 2] - b[i + 2]);
  }
  return sum / (a.length / 4);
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
      p.setDefaultTimeout(9000);
      const hit = (s) => p.locator(s)[mobile ? "tap" : "click"]();
      const acoustic = () => p.evaluate(() => window.__rainlakeAcoustic());
      const saved = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("rainlake.cinema.5")));

      await p.goto(pathToFileURL("play.html").href);
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#start");
      await hit("#opts button:first-child");
      await p.waitForTimeout(500);

      // 1. Check opening lakeside physical water dynamics at 栈桥 (dock)
      await hit("#nav [data-key=dock]");
      await p.waitForTimeout(700);
      const acDockDay = await acoustic();
      assert.equal(acDockDay.key, "dock");
      assert.equal(acDockDay.indoor, false);
      assert.equal(acDockDay.surface, "wood");
      assert.ok(acDockDay.rainCutoff > 2000, `expected bright outdoor rain at dock, got ${acDockDay.rainCutoff}`);
      assert.ok(acDockDay.lakeDist <= 0.15);

      const frameA = await samplePatch(p, 0.86, 0.68, 0.12);
      await p.waitForTimeout(550);
      const frameB = await samplePatch(p, 0.86, 0.68, 0.12);
      assert.ok(
        patchDiff(frameA, frameB) > 0.6,
        `expected visible physical water motion on dock surface, diff=${patchDiff(frameA, frameB).toFixed(2)}`,
      );

      // Tap/click open water on dock to trigger physical splash & stereo plop
      if (mobile) {
        await p.touchscreen.tap(width * 0.86, height * 0.7);
      } else {
        await p.mouse.click(width * 0.86, height * 0.7);
      }
      await p.waitForTimeout(180);
      if (width === 1440) {
        await p.screenshot({ path: folder + "/dock-evening1440.jpg", quality: 91 });
      } else if (width === 390) {
        await p.screenshot({ path: folder + "/dock-mobile390.jpg", quality: 91 });
      }

      // 2. Verify dynamic horizontal camera panning shifts stereo panOffset
      const panBefore = (await acoustic()).panOffset;
      await p.keyboard.down("ArrowRight");
      await p.waitForTimeout(420);
      await p.keyboard.up("ArrowRight");
      await p.waitForTimeout(260);
      const panAfter = (await acoustic()).panOffset;
      assert.notEqual(
        panBefore,
        panAfter,
        `expected camera pan to shift spatial panOffset (${panBefore} -> ${panAfter})`,
      );

      // 3. Switch to 深夜 + 暴雨 at dock -> verify deep-water optical pressure rises & acoustic UI readout
      await hit("#climate");
      assert.equal(await p.locator("#atmo").isHidden(), false);
      assert.ok((await p.textContent("#atmo-acoustic")).includes("湿木板"));
      await hit("#atmo [data-time='3']");
      await hit("#atmo [data-weather='2']");
      await p.waitForTimeout(1400);
      const acDockNight = await acoustic();
      assert.ok(
        acDockNight.depthPressure > acDockDay.depthPressure,
        `expected deeper sub-bass pressure at midnight storm (${acDockNight.depthPressure} > ${acDockDay.depthPressure})`,
      );
      if (width === 1440) {
        await p.screenshot({ path: folder + "/dock-atmo1440.jpg", quality: 91 });
        await hit("#climate");
        await p.waitForTimeout(250);
        await p.screenshot({ path: folder + "/dock-midnight1440.jpg", quality: 91 });
      } else {
        await hit("#climate");
      }

      // Reset climate to evening for clear daytime shallow & indoor checks
      await hit("#climate");
      await hit("#atmo [data-time='0']");
      await hit("#atmo [data-weather='0']");
      await hit("#climate");
      await p.waitForTimeout(500);

      // 4. Verify 浅滩 (shallow) caustics, boat ripples & interactive splash
      await hit("#nav [data-key=shore]");
      await p.waitForTimeout(350);
      await hit("#detour");
      await p.waitForTimeout(600);
      const acShallow = await acoustic();
      assert.equal(acShallow.key, "shallow");
      assert.ok(acShallow.lakePan > 0.25, `expected right-biased shore audio at shallow, got ${acShallow.lakePan}`);
      if (mobile) {
        await p.touchscreen.tap(width * 0.82, height * 0.76);
      } else {
        await p.mouse.click(width * 0.82, height * 0.76);
      }
      await p.waitForTimeout(200);
      if (width === 1440) {
        await p.screenshot({ path: folder + "/shallow1440.jpg", quality: 91 });
      }

      // 5. Verify indoor/outdoor acoustic muffling (汽车 -> 车厢内)
      await hit("#nav [data-key=car]");
      await p.waitForTimeout(350);
      const acCarOut = await acoustic();
      assert.equal(acCarOut.indoor, false);
      await hit("#detour");
      await p.waitForTimeout(450);
      const acCabin = await acoustic();
      assert.equal(acCabin.key, "cabin");
      assert.equal(acCabin.indoor, true);
      assert.ok(
        acCabin.rainCutoff < acCarOut.rainCutoff * 0.65,
        `expected indoor cabin rain cutoff (${acCabin.rainCutoff}) much lower than exterior (${acCarOut.rainCutoff})`,
      );

      // 6. Toggle 声场 平衡 -> reload & resume -> verify persistence
      await hit("#climate");
      await hit("#atmo [data-spatial='0']");
      assert.equal((await saved()).acoustics.spatial, false);
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      await p.waitForTimeout(350);
      assert.equal((await acoustic()).spatial, false);

      // 7. Backward compatibility: legacy save missing acoustics defaults cleanly to spatial=true
      await p.evaluate(() => {
        const d = JSON.parse(localStorage.getItem("rainlake.cinema.5"));
        delete d.acoustics;
        localStorage.setItem("rainlake.cinema.5", JSON.stringify(d));
      });
      await p.reload();
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      await hit("#resume");
      await p.waitForTimeout(350);
      assert.equal((await acoustic()).spatial, true);

      assert.deepEqual(errors, []);
      console.log("v13", width, "OK");
    }),
  );
} finally {
  await b.close();
}
