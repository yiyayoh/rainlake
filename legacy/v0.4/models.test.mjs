import assert from "node:assert/strict";
import { mother } from "./cast/mother.js";
import { daughter } from "./cast/daughter.js";
import { son } from "./cast/son.js";
import { createHash } from "node:crypto";
const distinct = new Set();
for (const make of [mother, daughter, son]) {
  const avatar = make(),
    eyes = [],
    mouths = [];
  let count = 0;
  avatar.traverse((m) => {
    if (!m.isMesh) return;
    assert(!m.material.map);
    for (const a of Object.values(m.geometry.attributes))
      assert(a.array.every(Number.isFinite));
    count += m.geometry.attributes.position.count;
    if (
      m.geometry.attributes.position.count >= (112 + 1) * (92 + 1) &&
      m.geometry.attributes.color
    )
      distinct.add(
        createHash("sha256")
          .update(
            m.geometry.attributes.position.array.subarray(0, 113 * 93 * 3),
          )
          .digest("hex"),
      );
  });
  for (let n = 0; n < 240; n++) {
    avatar.userData.animate(n / 20);
    let scales = [];
    avatar.traverse((o) => {
      if (o.isGroup) scales.push(o.scale.y);
    });
    eyes.push(Math.min(...scales.filter((y) => y > 0.01)));
    mouths.push(Math.max(...scales));
  }
  assert(Math.min(...eyes) < 0.12 && Math.max(...eyes) > 0.7);
  assert(Math.max(...mouths) - Math.min(...mouths) > 0.12);
  console.log(make.name, count, "vertices; expression OK");
}
assert.equal(distinct.size, 3);
