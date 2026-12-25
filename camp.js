import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { finish } from "./surfaces.js";
export function dressCamp(scene) {
  const parts = new Map();
  function add(g, c, x, y, z, rx = 0, ry = 0, rz = 0) {
    g.rotateX(rx);
    g.rotateY(ry);
    g.rotateZ(rz);
    g.translate(x, y, z);
    if (!parts.has(c)) parts.set(c, []);
    parts.get(c).push(g.index ? g.toNonIndexed() : g);
  }
  const bar = (c, r, ...points) =>
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        16,
        r,
        6,
      ),
      c,
      0,
      0,
      0,
    );
  const cylinder = (c, x, y, z, r, h) =>
    add(new T.CylinderGeometry(r, r, h, 28), c, x, y, z);
  const ink = 0x222c2e,
    brass = 0xb58c52,
    ivory = 0xe8dbb6;
  // Enamel cups, tea and a fluted flask on a slatted serving tray
  for (let j = 0; j < 6; j++)
    add(
      new T.BoxGeometry(0.048, 0.02, 0.44),
      0x835238,
      -0.797 + j * 0.052,
      0.921,
      6.53,
    );
  for (let k = 0; k < 2; k++) {
    let x = -0.67,
      z = 6.43 + 0.2 * k;
    cylinder(k ? 0x384e4d : ivory, x, 0.99, z, 0.069, 0.119);
    cylinder(0x472611, x, 1.051, z, 0.064, 0.003);
    add(
      new T.TorusGeometry(0.067, 0.004, 6, 32),
      brass,
      x,
      1.052,
      z,
      Math.PI / 2,
    );
    bar(
      ink,
      0.009,
      [x + 0.066, 1.032, z],
      [x + 0.115, 1.02, z],
      [x + 0.112, 0.964, z],
      [x + 0.064, 0.95, z],
    );
  }
  for (let [y, r, h, c] of [
    [0.929, 0.077, 0.036, ink],
    [1.086, 0.074, 0.285, 0x455c50],
    [1.231, 0.071, 0.016, brass],
    [1.255, 0.064, 0.044, ink],
    [1.307, 0.063, 0.065, 0xd4b585],
  ])
    cylinder(c, -1.995, y, 6.84, r, h);
  for (let j = 0; j < 6; j++)
    cylinder(0x304139, -1.995, 1 + j * 0.018, 6.84, 0.075, 0.005);
  // Folded stool, canvas seats and cross-braces
  for (let [x, z] of [
    [-0.15, 7.59],
    [-1.72, 7.63],
    [3.62, 6.78],
  ]) {
    for (let s of [-1, 1]) {
      for (let d of [-1, 1])
        bar(
          ink,
          0.017,
          [x + s * 0.24, 0.014, z + d * 0.22],
          [x + s * 0.245, 0.22, z],
          [x + s * 0.23, 0.449, z - d * 0.219],
        );
      bar(
        brass,
        0.015,
        [x - 0.253, 0.445, z + s * 0.213],
        [x, 0.443, z + s * 0.213],
        [x + 0.253, 0.445, z + s * 0.213],
      );
    }
    const g = new T.PlaneGeometry(0.462, 0.441, 12, 12),
      attr = g.attributes.position;
    for (let i = 0; i < attr.count; i++)
      attr.setZ(i, -0.043 * Math.cos(attr.getY(i) * 7.1));
    add(g, 0x977247, x, 0.45, z, -Math.PI / 2);
  }
  // Dock hardware and mooring rope
  for (let s of [1, 3]) {
    for (let j = 0; j < 4; j++) {
      let z = 1 - j * 2;
      for (let k = 0; k < 4; k++)
        add(
          new T.TorusGeometry(0.09, 0.012, 6, 22),
          0xaa8459,
          s,
          0.339 + k * 0.025,
          z,
          Math.PI / 2,
        );
      cylinder(0x483328, s, 0.518, z, 0.081, 0.013);
      if (j < 3)
        bar(
          0x98784e,
          0.018,
          [s, 0.38, z],
          [s, 0.24, z - 0.95],
          [s, 0.38, z - 2],
        );
    }
    for (let j = 0; j < 20; j++)
      cylinder(ink, s === 1 ? 1.17 : 2.83, 0.149, 1 - j * 0.36, 0.016, 0.01);
  }
  // Loose grass, reeds and fallen copper leaves
  let seed = 71;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 540; j++) {
    const x = rand() * 23 - 11,
      z = rand() * 14;
    if (z < 1.3 && Math.abs(x - 2) < 1.35) continue;
    const g = new T.CircleGeometry(1, 7);
    g.scale(0.019 + rand() * 0.012, 0.04 + rand() * 0.047, 1);
    add(
      g,
      [0x936035, 0x785437, 0x81502b, 0x57422b][j % 4],
      x,
      -0.003 + rand() * 0.004,
      z,
      -Math.PI / 2,
      rand() * 6,
    );
  }
  for (let j = 0; j < 133; j++) {
    const x = (j % 2 ? 1 : -1) * (5.5 + rand() * 8),
      z = -rand() * 1.4,
      h = 0.25 + rand() * 0.68;
    const lean = (rand() - 0.5) * 0.45;
    bar(
      0x6e7136,
      0.006,
      [x, -0.26, z],
      [x + 0.23 * lean, h * 0.5, z],
      [x + lean, h, z + 0.04],
    );
    if (j % 3 === 0)
      add(
        new T.CylinderGeometry(0.017, 0.024, 0.16, 8),
        0x64412c,
        x + lean,
        h,
        z + 0.04,
        0,
        0,
        -lean,
      );
  }
  for (const [c, list] of parts) {
    const m = new T.MeshStandardMaterial({
      color: c,
      roughness: 0.65,
      side: T.DoubleSide,
    });
    if (c === 0x977247) finish(m, "cloth");
    if (c === 0x835238) finish(m, "wood");
    const model = new T.Mesh(mergeGeometries(list), m);
    scene.add(model);
  }
}
