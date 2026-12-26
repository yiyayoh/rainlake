import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
const baseline = process.argv[2];
if (!baseline) throw Error("node benchmark.mjs path/to/V0.6.html");
const b = await chromium.launch({ channel: "chrome" });
try {
  const results = {};
  for (let i = 0; i < 4; i++) {
    for (const file of i % 2
      ? ["play.html", baseline]
      : [baseline, "play.html"]) {
      const p = await b.newPage({
        offline: true,
        viewport: { width: 390, height: 844 },
        isMobile: true,
        deviceScaleFactor: 3,
        hasTouch: true,
      });
      const c = await p.context().newCDPSession(p);
      await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const start = Date.now();
      await p.goto(pathToFileURL(file).href, { waitUntil: "commit" });
      await p.waitForSelector("body[data-ready=yes]", { state: "attached" });
      const elapsed = Date.now() - start;
      const heap = await c.send("Runtime.getHeapUsage");
      (results[file] ??= []).push([
        elapsed,
        Math.round(heap.usedSize / 1048576),
      ]);
      await p.close();
    }
  }
  console.log(results);
} finally {
  await b.close();
}
