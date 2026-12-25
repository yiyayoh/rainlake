import { build } from "esbuild";
import fs from "node:fs";
const js = (
  await build({
    entryPoints: ["game.js"],
    bundle: true,
    loader: { ".png": "dataurl" },
    minify: true,
    write: false,
    format: "iife",
  })
).outputFiles[0].text;
let page = fs
  .readFileSync("index.html", "utf8")
  .replace(
    '<script type="module" src="game.js"></script>',
    () => "<script>" + js + "</script>",
  );
for (const [file, type] of [["lake.mp4", "video/mp4"]])
  page = page.replace(
    "assets/" + file,
    "data:" +
      type +
      ";base64," +
      fs.readFileSync("assets/" + file).toString("base64"),
  );
const out = page + "<!--" + fs.readFileSync("THREE-LICENSE.txt", "utf8") + "-->";
fs.writeFileSync("play.html", out);
fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/index.html", out);
