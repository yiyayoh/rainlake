import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Sculpting units are millimetres. All coordinates are local to each head.
const V = T.Vector3,
  C = T.Color,
  pi = Math.PI;
const ball = new T.SphereGeometry(1, 26, 18);
const materials = new Map();
export function mesh(parent, geometry, color) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({
        color: color === "paint" ? 0xffffff : color,
        vertexColors: color === "paint",
        roughness: 0.73,
        side: T.DoubleSide,
      }),
    );
  const m = new T.Mesh(geometry, materials.get(color));
  parent.add(m);
  return m;
}
export function oval(parent, c, x, y, z, w, h, d) {
  let m = mesh(parent, ball, c);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function arc(parent, c, r, pts, end = 0.07) {
  const path = new T.CatmullRomCurve3(pts.map((v) => new V(...v)));
  const g = new T.TubeGeometry(path, 18, 1, 8, false),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const t = Math.floor(i / 9) / 18,
      p = path.getPointAt(t);
    let width = r * (end + (1 - end) * Math.sin(t * pi) ** 0.65);
    const q = new V()
      .fromBufferAttribute(a, i)
      .sub(p)
      .multiplyScalar(width)
      .add(p);
    a.setXYZ(i, q.x, q.y, q.z);
  }
  return mesh(parent, g, c);
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function batch(g) {
  const buckets = new Map();
  for (let m of [...g.children]) {
    if (!m.isMesh || m.userData.dynamic) continue;
    m.updateMatrix();
    let a = buckets.get(m.material) || [];
    a.push(m.geometry.clone().applyMatrix4(m.matrix));
    buckets.set(m.material, a);
    g.remove(m);
  }
  for (let [m, list] of buckets) g.add(new T.Mesh(mergeGeometries(list), m));
}
function grid(parent, cols, rows, fn) {
  const pos = [],
    colors = [],
    indices = [];
  for (let j = 0; j <= rows; j++)
    for (let k = 0; k <= cols; k++) {
      const i = j * (cols + 1) + k;
      let [x, y, z, c] = fn(k / cols, j / rows);
      pos.push(x, y, z);
      colors.push(c.r, c.g, c.b);
      if (j && k)
        indices.push(i - cols - 2, i - cols - 1, i, i - cols - 2, i, i - 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return mesh(parent, g, "paint");
}
export const bell = (x, y) => Math.exp(-x * x - y * y);
// Each model supplies its own contours, front relief and feature placement.
export function sculpt({ rings, relief, skin, eye, brow, mouth, phase, ear }) {
  const root = new T.Group(),
    face = group(root);
  face.scale.setScalar(0.001);
  const [ex, ey, w, h, tilt, iris] = eye;
  const [my, mw, smile] = mouth;
  const spline = new T.CatmullRomCurve3(
    rings.map((v) => new V(...v)),
    false,
    "catmullrom",
    0.44,
  );
  const profile = (y) => {
    let k = 1;
    while (k < rings.length - 1 && rings[k][0] < y) k++;
    let t = (y - rings[k - 1][0]) / (rings[k][0] - rings[k - 1][0]);
    return spline.getPoint(
      (k - 1 + T.MathUtils.clamp(t, 0, 1)) / (rings.length - 1),
    );
  };
  const nose = (x, y) => relief(Math.abs(x), y);
  function zAt(x, y) {
    const { y: r, z: d } = profile(y);
    return d * Math.pow(Math.max(0.001, 1 - (x / r) ** 2), 0.37) + nose(x, y);
  }
  const base = new C(skin),
    cheek = new C(0xf08872),
    shadow = new C(0xa0604d);
  grid(face, 112, 92, (u, v) => {
    let { x: y, y: r, z: d } = spline.getPoint(v);
    let a = 2 * pi * (u - 0.5),
      x = r * Math.sin(a),
      f = Math.cos(a);
    let z = f > 0 ? d * f ** 0.74 + f ** 0.3 * nose(x, y) : f * d * 1.17;
    let c = base.clone().lerp(shadow, 0.16 * bell(0, y / 30));
    if (f > 0)
      c.lerp(
        cheek,
        0.48 * bell((Math.abs(x) - ex - 10) / 26, (y - ey + 22) / 15) +
          0.35 * bell(x / 14, (y - my - 22) / 11),
      ).lerp(shadow, 0.19 * bell((Math.abs(x) - ex) / 24, (y - ey - 6) / 11));
    return [x, y, z, c];
  });
  const eyes = [];
  for (let side of [-1, 1]) {
    const [x0, y0] = ear;
    oval(face, skin, side * x0, y0, 0, 12, 24, 15);
    oval(face, 0xd88869, side * (x0 + 8), y0 + 1, 5, 5, 14, 9);
    const lids = group(face, side * ex, ey, zAt(side * ex, ey));
    const white = new C(0xfff1df),
      pupil = new C(0x201619),
      brown = new C(0x65412b);
    // Convex almond aperture with vertex-coloured iris and wet highlights
    grid(lids, 64, 28, (u, v) => {
      const x = (u * 2 - 1) * w,
        t = x / w;
      const y = h * Math.sin(u * pi) ** 0.76 * (v * 2 - 1) + side * t * tilt;
      const r = Math.hypot(x, y + 0.4) / iris;
      const z =
        zAt(side * ex + x, ey + y) -
        lids.position.z +
        1.2 +
        2.4 * (1 - t * t) * Math.sin(v * pi);
      let c = pupil
        .clone()
        .lerp(
          brown,
          T.MathUtils.smoothstep(r, 0.47, 0.64) *
            (1 - T.MathUtils.smoothstep(r, 0.81, 1)) *
            (0.63 - y * 0.035),
        )
        .lerp(white, T.MathUtils.smoothstep(r, 0.94, 1.06));
      c.multiplyScalar(1 - 0.28 * v * v);
      return [x, y, z, c];
    });
    for (let upper of [true, false]) {
      let path = [];
      for (let j = 0; j <= 10; j++) {
        const u = j / 10,
          t = 2 * u - 1,
          x = w * t,
          y = (upper ? 1 : -1) * h * Math.sin(u * pi) ** 0.76 + side * t * tilt;
        path.push([x, y, zAt(side * ex + x, ey + y) - lids.position.z + 1.6]);
      }
      arc(lids, upper ? 0x342324 : 0xbb715a, upper ? 1.75 : 0.64, path, 0.24);
    }
    oval(
      lids,
      0xfff9dc,
      -2.6,
      2.35,
      4.48,
      1.95,
      1.95,
      1.18,
    ).material.emissive.setHex(0xaba595);
    const brows = group(face);
    arc(
      brows,
      0x503328,
      brow[2],
      brow[0].map((offset, k) => {
        const x = side * (ex + offset),
          y = ey + brow[1][k];
        return [x, y, zAt(x, y) + 1.9];
      }),
      0.14,
    );
    batch(brows);
    batch(lids);
    eyes.push([lids, brows]);
  }
  const lips = group(face, 0, my, zAt(0, my));
  for (const [delta, c, r] of [
    [-2, 0xd17c6d, 2.4],
    [0, 0x803c31, 1.35],
  ]) {
    const path = [];
    for (let j = -6; j <= 6; j++) {
      let t = j / 6,
        x = t * mw,
        y = delta + smile * t * t;
      path.push([x, y, zAt(x, my + y) - lips.position.z + 1.6]);
    }
    arc(lips, c, r, path);
  }
  batch(lips);
  root.userData.animate = (t) => {
    const p = (t + phase) % (8.7 + phase * 0.37);
    const blink =
      Math.exp(-(((p - 1.9) / 0.079) ** 2)) +
      Math.exp(-(((p - 5.58) / 0.089) ** 2));
    const joy = 0.5 + 0.5 * Math.sin(t * 0.96 + phase);
    for (const [eye, brow] of eyes) {
      eye.scale.y = (1 - 0.97 * blink) * (1 - 0.09 * joy);
      brow.position.y = 1.7 * Math.sin(t * 1.2 + phase) - blink;
    }
    lips.scale.set(0.94 + 0.075 * joy, 0.69 + 0.5 * joy, 1);
  };
  return { root, face, zAt };
}
// Hairline height is defined separately around each skull.
export function crown(face, c, w, d, top, center, hairline) {
  const shade = new C(c);
  grid(face, 112, 32, (u, v) => {
    const a = 2 * pi * (u - 0.5),
      lower = hairline(a);
    const start = Math.asin(
      T.MathUtils.clamp((lower - center) / (top - center), -0.999, 0.999),
    );
    const angle = start + (pi / 2 - start) * v;
    const f = (1 + 0.008 * Math.sin(55 * a + v * 5)) * Math.cos(angle);
    return [
      Math.sin(a) * w * f,
      center + (top - center) * Math.sin(angle),
      Math.cos(a) * d * f - 8,
      shade
        .clone()
        .multiplyScalar(
          1 + 0.15 * Math.sin(a * 83 + v * 4) + 0.08 * Math.sin(a * 35),
        ),
    ];
  });
}
