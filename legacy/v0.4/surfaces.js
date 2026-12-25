import * as T from "three";
// Deterministic fine ripstop, soil speckle, and long weathered wood fibres.
function surface(kind) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d"),
    img = ctx.createImageData(512, 512);
  let seed = 54;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const k = (y * 512 + x) * 4,
        a = x * 0.01227185,
        b = y * 0.01227185;
      let h = 216 + random() * 38;
      if (kind === "wood") {
        const wave =
          b * 21 +
          Math.sin(a * 3 + Math.cos(b * 2)) * 0.9 +
          Math.sin(b * 12) +
          0.4 * Math.sin(11 * a + b);
        h -=
          Math.pow(Math.cos(wave), 12) * 60 +
          Math.sin(b * 113 + Math.sin(a * 6)) * 16 +
          random() * 31;
      } else if (kind === "cloth") {
        h -=
          (x % 11 === 0 || y % 11 === 0 ? 27 : 0) +
          14 * Math.sin(9 * a + Math.sin(b * 7)) +
          12 * Math.sin(a * 4 + b * 3 + Math.cos(a * 6));
      } else {
        h -=
          random() * 44 +
          Math.sin(a * 5 + Math.sin(b * 11)) * 26 +
          Math.sin(b * 6 + Math.sin(a * 9)) * 20;
      }
      img.data.set([h, h, h, 255], k);
    }
  ctx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}
const maps = {
  wood: surface("wood"),
  cloth: surface("cloth"),
  stone: surface("stone"),
};
export function finish(m, kind, scale = 0.004) {
  m.map = m.bumpMap = maps[kind];
  m.bumpScale = scale;
  m.roughness = kind === "cloth" ? 0.55 : 0.74;
  return m;
}
export function grass() {
  let pos = [];
  for (let i = 0; i < 10; i++) {
    let a = i * 2.4,
      x = Math.cos(a),
      z = Math.sin(a),
      r = 0.5 + (i % 4) * 0.28,
      h = 0.45 + 0.55 * Math.abs(Math.cos(a * 4));
    pos.push(
      0.27 * x - 0.12 * z,
      0,
      0.27 * z + 0.12 * x,
      0.27 * x + 0.12 * z,
      0,
      0.27 * z - 0.12 * x,
      r * x,
      h,
      r * z,
    );
  }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
export function rainFly(scene, x, z, c, s) {
  const g = new T.PlaneGeometry(1, 1, 48, 52),
    attr = g.attributes.position;
  function sample(u, v) {
    let sag = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
    return new T.Vector3(
      x + s * (1.82 * u - 0.118 * sag + 0.017 * Math.sin(44 * v + u * 4) * sag),
      2.32 - 2.31 * u - 0.11 * sag + 0.025 * Math.sin(24 * u) * sag,
      z + (v - 0.5) * 3.76,
    );
  }
  for (let i = 0; i < attr.count; i++) {
    let p = sample(attr.getX(i) + 0.5, attr.getY(i) + 0.5);
    attr.setXYZ(i, p.x, p.y, p.z);
  }
  g.computeVertexNormals();
  scene.add(
    new T.Mesh(
      g,
      finish(
        new T.MeshStandardMaterial({ color: c, side: T.DoubleSide }),
        "cloth",
        0.016,
      ),
    ),
  );
  for (let v of [0.015, 0.29, 0.71, 0.985]) {
    let pts = Array.from({ length: 20 }, (_, k) => sample(k / 19, v));
    scene.add(
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.012, 6),
        new T.MeshStandardMaterial({ color: 0x563823 }),
      ),
    );
    if (v > 0.1 && v < 0.9) {
      const from = sample(0.56, v),
        end = new T.Vector3(x + 2.06 * s, 0.025, from.z + 0.25);
      scene.add(
        new T.Mesh(
          new T.TubeGeometry(new T.LineCurve3(from, end), 2, 0.006, 5),
          new T.MeshStandardMaterial({ color: 0xcfb48d }),
        ),
      );
    }
  }
}
