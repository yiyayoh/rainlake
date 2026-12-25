import { finish } from "./surfaces.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import portraits from "./assets/faces.png";
const faces = new T.TextureLoader().load(portraits);
faces.colorSpace = T.SRGBColorSpace;
const V = T.Vector3,
  tau = 2 * Math.PI;
const mats = new Map();
function mat(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.73 }));
  if ([0xb7502a, 0x547c8d, 0xe39a18, 0xcb8921, 0xe1a428, 0x303a43].includes(c))
    finish(mats.get(c), "cloth", 0.003);
  return mats.get(c);
}
const faceMat = new T.MeshStandardMaterial({ map: faces, roughness: 0.86 });
const sphere = new T.SphereGeometry(1, 20, 14);
function piece(p, g, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(g, mat(c));
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
function oval(p, c, x, y, z, w, h, d) {
  const m = piece(p, sphere, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function line(p, c, r, ...points) {
  return piece(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((a) => new V(...a))),
      12,
      r,
      6,
      false,
    ),
    c,
  );
}
// Elliptical sections from the hem upwards. Optional local offsets sculpt a continuous shell.
function shell(p, c, rows, detail = 0, n = 32, sculpt) {
  const xyz = [],
    uv = [],
    ix = [];
  rows.forEach(([y, w, d, x = 0, z = 0], i) => {
    for (let j = 0; j <= n; j++) {
      let a = (j * tau) / n,
        k = i * (n + 1) + j;
      let fold =
        detail *
        (0.48 * Math.sin(a * 9 + 3 * y) +
          0.29 * Math.sin(a * 17 - 5 * y) +
          0.5 * Math.sin(y * 69 + a * 3));
      let q = [
        x + (w + fold) * Math.sin(a),
        y,
        z + (d + fold) * Math.cos(a),
        j / n,
        i / (rows.length - 1),
      ];
      if (sculpt) sculpt(q, a, i);
      xyz.push(...q.slice(0, 3));
      uv.push(q[3], q[4]);
      if (i && j) ix.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
    }
  });
  let g = new T.BufferGeometry();
  g.setIndex(ix);
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const norm = g.attributes.normal;
  for (let i = 0; i < rows.length; i++) {
    let j = i * (n + 1),
      v = new V()
        .fromBufferAttribute(norm, j)
        .add(new V().fromBufferAttribute(norm, j + n))
        .normalize();
    for (const k of [j, j + n]) norm.setXYZ(k, v.x, v.y, v.z);
  }
  return piece(p, g, c);
}
function combine(group) {
  let bins = new Map();
  for (let m of [...group.children]) {
    if (!m.isMesh) continue;
    m.updateMatrix();
    let g = m.geometry.clone().applyMatrix4(m.matrix);
    if (!bins.has(m.material)) bins.set(m.material, []);
    bins.get(m.material).push(g);
    group.remove(m);
  }
  for (let [c, gs] of bins) piece(group, mergeGeometries(gs), c);
}
const hair = 0x201a1c,
  skin = 0xc49172,
  trim = 0x222b30,
  boots = 0x322b27;
function head(i) {
  let p = new T.Group(),
    cx = [370, 1090, 1819][i];
  // Chin, jaw, cheeks, temples and crown. Atlas coordinates are measured in source pixels.
  let profile = [
    [716, 0.02, 0.02, 0.054],
    [690, 0.043, 0.042, 0.034],
    [630, 0.061, 0.062, 0.018],
    [545, 0.072, 0.076, 0.009],
    [455, 0.079, 0.085, 0.005],
    [360, 0.08, 0.089, 0],
    [260, 0.082, 0.091, -0.005],
    [145, 0.081, 0.09, -0.01],
    [54, 0.072, 0.082, -0.013],
    [0, 0.055, 0.064, -0.014],
    [-48, 0.001, 0.001, -0.015],
  ];
  let rows = [];
  for (let k = 1; k < profile.length; k++) {
    let prev = profile[k - 1],
      next = profile[k];
    for (let l = 0; l < 6; l++) {
      let [v, w, d, z] = prev.map((f, b) =>
        T.MathUtils.lerp(f, next[b], l / 6),
      );
      rows.push([(716 - v) * 0.000302, w, d, 0, z]);
    }
  }
  const gauss = (x, y) => Math.exp(-x * x - y * y);
  shell(p, faceMat, rows, 0, 64, (q, a) => {
    const x = q[0],
      v = 716 - q[1] / 0.000302,
      f = Math.cos(a),
      u = Math.abs(x);
    if (f > 0) {
      q[2] +=
        Math.sqrt(f) *
        (0.019 * gauss(x / 0.013, (v - 469) / 53) +
          0.012 * gauss(x / 0.011, (v - 392) / 94) +
          0.007 * gauss(x / 0.035, (v - 582) / 55) -
          0.006 * gauss((u - 0.031) / 0.02, (v - 351) / 37) +
          0.006 * gauss((u - 0.043) / 0.024, (v - 438) / 59));
    }
    q[3] = (cx + x * 3060) / 2172;
    q[4] = 1 - Math.max(2, v) / 724;
    if (f < -0.03) {
      q[3] = (cx + 20) / 2172;
      q[4] = 0.96;
    }
  });
  oval(p, hair, 0, 0.13, -0.046, 0.087, 0.111, 0.078);
  oval(p, hair, 0, 0.207, -0.024, 0.081, 0.043, 0.094);
  for (let s of [-1, 1]) {
    oval(p, skin, s * 0.08, 0.088, -0.001, 0.012, 0.028, 0.018);
    oval(p, hair, s * 0.075, 0.148, -0.009, 0.014, 0.057, 0.056);
    if (i !== 2) {
      for (let j = 0; j < 8; j++)
        line(
          p,
          j % 2 ? hair : 0x2c2120,
          0.0025,
          [s * 0.034, 0.223, 0.055],
          [s * (0.069 + j * 0.001), 0.174, 0.05],
          [s * (0.08 + j * 0.001), 0.099, 0.027 - j * 0.006],
          [s * 0.074, i === 1 ? -0.09 : 0.048, -0.063],
        );
    }
  }
  if (i !== 2)
    for (let j = 0; j < 21; j++) {
      let a = (j - 10) / 10,
        s = j % 2 ? -1 : 1;
      line(
        p,
        j % 3 ? hair : 0x332526,
        0.0014,
        [a * 0.042, 0.226, 0.055],
        [s * (0.068 + 0.009 * a), 0.189, 0.052],
        [s * (0.084 + a * 0.004), 0.123, 0.03 + a * 0.018],
        [
          s * (0.076 + 0.006 * a),
          i === 0 ? 0.074 + 0.018 * a : -0.067 + 0.02 * a,
          -0.005 + a * 0.033,
        ],
      );
    }
  if (i === 0) oval(p, hair, 0, 0.116, -0.124, 0.062, 0.057, 0.06);
  if (i === 1) oval(p, hair, 0, 0.036, -0.089, 0.101, 0.154, 0.062);
  if (i === 2) {
    oval(p, 0xcb8921, 0, 0.194, -0.012, 0.103, 0.081, 0.121);
    oval(p, 0xe1a428, 0, 0.161, 0.047, 0.117, 0.009, 0.119).rotation.x = 0.06;
    oval(p, 0x614727, 0, 0.265, -0.013, 0.012, 0.009, 0.012);
  }
  combine(p);
  return p;
}
export function makeHiker(scene, x, z, i) {
  const child = i === 2,
    p = new T.Group(),
    body = new T.Group(),
    face = head(i);
  p.position.set(x, 0, z);
  p.scale.setScalar([1, 0.94, 0.698][i]);
  scene.add(p);
  p.add(body);
  body.add(face);
  const fabric = [0xb7502a, 0x547c8d, 0xe39a18][i],
    dark = [0x78301f, 0x2e495a, 0x976119][i];
  face.position.set(0, 1.437, 0.031);
  face.scale.setScalar(child ? 1.25 : 1.04);
  oval(body, skin, 0, 1.416, 0.004, 0.062, 0.102, 0.058);
  const sections = [
    [0.724, 0.205, 0.141],
    [0.745, 0.209, 0.142],
    [0.78, 0.2, 0.137],
    [0.85, 0.2, 0.14],
    [0.95, 0.18, 0.125],
    [1.005, 0.168, 0.115],
    [1.026, 0.163, 0.116],
    [1.05, 0.174, 0.124],
    [1.12, 0.18, 0.13],
    [1.18, 0.192, 0.14],
    [1.235, 0.19, 0.13],
    [1.3, 0.195, 0.11],
    [1.332, 0.172, 0.097],
    [1.36, 0.106, 0.084],
    [1.37, 0.055, 0.063],
  ];
  const folds = [];
  for (let k = 1; k < sections.length; k++)
    for (let j = 0; j < 5; j++)
      folds.push(
        sections[k].map((v, b) =>
          T.MathUtils.lerp(sections[k - 1][b], v, j / 5),
        ),
      );
  shell(body, fabric, folds, 0.009, 48);
  shell(body, dark, [
    [0.71, 0.2, 0.136],
    [0.726, 0.208, 0.143],
    [0.739, 0.211, 0.145],
  ]);
  oval(body, dark, 0, 1.276, -0.096, 0.203, 0.131, 0.109);
  shell(
    body,
    fabric,
    [
      [1.29, 0.124, 0.107],
      [1.337, 0.149, 0.128],
      [1.37, 0.139, 0.118],
      [1.42, 0.119, 0.105],
      [1.421, 0.093, 0.08],
      [1.36, 0.069, 0.073],
    ],
    0.006,
  );
  line(
    body,
    trim,
    0.005,
    ...sections.map(([y, w, d]) => [0, y, d + 0.007]),
    [0, 1.36, 0.128],
    [0, 1.406, 0.115],
  );
  line(
    body,
    0xe9c791,
    0.003,
    [-0.012, 1.364, 0.135],
    [0, 1.31, 0.14],
    [0.012, 1.364, 0.135],
  );
  for (let s of [-1, 1]) {
    let leg = [
      0.75, 0.68, 0.58, 0.51, 0.452, 0.428, 0.391, 0.37, 0.317, 0.251, 0.2,
      0.16, 0.132,
    ].reverse();
    shell(
      p,
      0x303a43,
      leg.map((y) => [
        y,
        0.052 + 0.043 * y,
        0.062 + 0.049 * y,
        s * (0.114 - 0.032 * y),
        0.018 * Math.sin(y * 4) + s * 0.033,
      ]),
      0.006,
    );
    let foot = s * 0.115,
      z0 = s * 0.033;
    oval(p, boots, foot, 0.087, z0 + 0.037, 0.071, 0.072, 0.146);
    oval(p, trim, foot, 0.036, z0 + 0.036, 0.077, 0.036, 0.151);
    shell(p, boots, [
      [0.068, 0.074, 0.097, foot, z0],
      [0.14, 0.071, 0.083, foot, z0],
      [0.192, 0.069, 0.077, foot, z0],
      [0.205, 0.055, 0.06, foot, z0],
    ]);
    for (let k = 0; k < 4; k++)
      line(
        p,
        0xbe9f7b,
        0.003,
        [foot - 0.032, 0.176 - 0.012 * k, z0 + 0.066 + k * 0.011],
        [foot, 0.178 - 0.012 * k, z0 + 0.085 + k * 0.011],
        [foot + 0.032, 0.176 - 0.012 * k, z0 + 0.066 + k * 0.011],
      );
    let sleeve = [
      [0.797, 0.051, 0.05, 0.252, 0.101],
      [0.826, 0.055, 0.056, 0.255, 0.093],
      [0.845, 0.067, 0.064, 0.256, 0.084],
      [0.89, 0.063, 0.065, 0.255, 0.062],
      [0.961, 0.075, 0.071, 0.252, 0.033],
      [1.01, 0.068, 0.068, 0.248, 0.008],
      [1.045, 0.077, 0.078, 0.241, 0],
      [1.07, 0.073, 0.076, 0.239, -0.005],
      [1.2, 0.078, 0.085, 0.207, -0.001],
      [1.27, 0.081, 0.088, 0.181, 0],
      [1.312, 0.072, 0.069, 0.167, 0],
      [1.334, 0.02, 0.04, 0.144, 0],
    ];
    shell(
      body,
      fabric,
      sleeve.map(([y, w, d, x, z]) => [y, w, d, s * x, z]),
      0.005,
    );
    shell(body, dark, [
      [0.79, 0.051, 0.054, s * 0.252, 0.104],
      [0.814, 0.056, 0.057, s * 0.254, 0.097],
      [0.821, 0.054, 0.056, s * 0.254, 0.096],
    ]);
    oval(body, skin, s * 0.251, 0.761, 0.108, 0.033, 0.067, 0.042);
    for (let f = 0; f < 4; f++)
      oval(
        body,
        skin,
        s * 0.249,
        0.712,
        0.079 + f * 0.018,
        0.013,
        0.041 - Math.abs(f - 1) * 0.005,
        0.012,
      );
    oval(body, skin, s * 0.226, 0.754, 0.144, 0.014, 0.037, 0.016).rotation.x =
      -0.3;
    line(
      body,
      dark,
      0.008,
      [s * 0.078, 0.848, 0.139],
      [s * 0.112, 0.91, 0.113],
      [s * 0.143, 0.984, 0.086],
    );
    line(
      body,
      0xd4cdb5,
      0.003,
      [s * 0.089, 1.347, 0.107],
      [s * 0.091, 1.24, 0.128],
      [s * 0.079, 1.194, 0.143],
    );
    oval(body, trim, s * 0.079, 1.194, 0.143, 0.007, 0.013, 0.007);
    line(
      body,
      dark,
      0.003,
      [s * 0.08, 1.32, 0.109],
      [s * 0.184, 1.25, 0.095],
      [s * 0.232, 1.167, 0.091],
    );
  }
  combine(p);
  combine(body);
  p.userData.idle = (t, distance) => {
    body.position.y = 0.003 * Math.sin(2.1 * t + i);
    face.rotation.set(
      -Math.min(child ? 0.31 : 0.11, 0.12 / Math.max(0.4, distance)),
      0.045 * Math.sin(1.3 * t + i),
      0.021 * Math.sin(t + i),
    );
  };
  return p;
}
