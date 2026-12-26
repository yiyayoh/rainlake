import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const base = "cinema/web/";
fs.mkdirSync(base, { recursive: true });
const manifest = {};
for (const name of fs
  .readdirSync("cinema")
  .filter((n) => n.endsWith(".png"))
  .sort()) {
  const original = "cinema/" + name;
  const output = base + name.replace(".png", ".webp");
  execFileSync("cwebp", [
    "-q",
    "94",
    "-m",
    "6",
    "-sharp_yuv",
    "-quiet",
    original,
    "-o",
    output,
  ]);
  manifest[name] = createHash("sha256")
    .update(fs.readFileSync(original))
    .digest("hex");
}
fs.writeFileSync(
  base + "sources.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
