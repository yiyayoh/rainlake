import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 850 },
    offline: true,
  });
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 150));
  });
  await p.addInitScript(() => {
    let cb,
      t = 0;
    window.requestAnimationFrame = (f) => (cb = f);
    window.tick = (n) => {
      while (n--) cb((t += 50));
    };
  });
  await p.goto(pathToFileURL(process.cwd() + "/play.html").href);
  await p.waitForSelector("body[data-ready=yes]", {
    timeout: 5000,
    state: "attached",
  });
  const tick = (n = 1) => p.evaluate((n) => tick(n), n);
  const shot = async (id) => {
    await tick(3);
    await p.screenshot({ path: "shots/" + id + ".jpg", quality: 95 });
  };
  const walk = async (k, n) => {
    await p.keyboard.down(k);
    await tick(n);
    await p.keyboard.up(k);
    await tick();
  };
  const drag = async (dx, dy) => {
    await p.mouse.move(670, 410);
    await p.mouse.down();
    await p.mouse.move(670 + dx, 410 + dy);
    await p.mouse.up();
    await tick();
  };
  await p.click("#start");
  await p.click("#opts button");
  await tick(6);
  await walk("d", 6);
  await drag(-32, -19);
  await shot("wide");
  await drag(32, 19);
  await walk("a", 6);
  await drag(245, 0);
  await shot("car");
  await drag(-245, 0);
  await walk("a", 15);
  await walk("w", 24);
  await drag(29, 23);
  await shot("jacket");
  await walk("s", 24);
  await drag(-29, -23);
  await walk("d", 37);
  await walk("w", 42);
  await drag(25, 80);
  await shot("cap");
  await drag(-25, -80);
  await walk("a", 27);
  await walk("w", 6);
  await drag(119, 8);
  await shot("shore");
} finally {
  await b.close();
}
