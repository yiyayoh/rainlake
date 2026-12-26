import { build } from "esbuild";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
const sources = JSON.parse(fs.readFileSync("cinema/web/sources.json", "utf8"));
const js = (
  await build({
    entryPoints: ["game.js"],
    bundle: true,
    minify: true,
    write: false,
    format: "iife",
    plugins: [
      {
        name: "scene-encoding",
        setup(api) {
          api.onLoad({ filter: /\.png$/ }, ({ path: file }) => {
            const name = path.basename(file);
            const encoded = file.replace(/([^\\/]+)\.png$/, "web/$1.webp");
            if (
              fs.existsSync(encoded) &&
              sources[name] ===
                createHash("sha256").update(fs.readFileSync(file)).digest("hex")
            )
              return {
                contents:
                  "export default " +
                  JSON.stringify(
                    "data:image/webp;base64," +
                      fs.readFileSync(encoded).toString("base64"),
                  ),
                loader: "js",
              };
            console.warn(
              "PNG fallback (run npm run encode for updated assets):",
              name,
            );
            return { contents: fs.readFileSync(file), loader: "dataurl" };
          });
        },
      },
    ],
  })
).outputFiles[0].text;
const entry = '<script type="module" src="game.js"></script>';
const html = fs.readFileSync("index.html", "utf8");
if (!html.includes(entry) || !html.includes("assets/lake.mp4"))
  throw Error("Missing build entry");
const out =
  html
    .replace(entry, () => "<script>" + js + "</script>")
    .replace(
      "assets/lake.mp4",
      () =>
        "data:video/mp4;base64," +
        fs.readFileSync("assets/lake.mp4").toString("base64"),
    ) +
  "<!--" +
  fs.readFileSync("THREE-LICENSE.txt", "utf8") +
  "-->";
fs.mkdirSync("docs", { recursive: true });
for (const name of ["play.html", "docs/index.html"])
  fs.writeFileSync(name, out);
