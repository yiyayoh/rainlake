import { horizon } from "./landscape.js";
import { mother } from "./cast/mother.js";
import { daughter } from "./cast/daughter.js";
import { son } from "./cast/son.js";
import { finish } from "./surfaces.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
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
const skin = 0xe4af89,
  trim = 0x222b30,
  boots = 0x322b27;
export function makeHiker(scene, x, z, i) {
  const child = i === 2,
    p = new T.Group(),
    body = new T.Group(),
    face = [mother, daughter, son][i]();
  p.position.set(x, 0, z);
  p.scale.setScalar([1, 0.94, 0.698][i]);
  scene.add(p);
  p.add(body);
  body.add(face);
  const fabric = [0xb7502a, 0x547c8d, 0xe39a18][i],
    dark = [0x78301f, 0x2e495a, 0x976119][i];
  face.position.set(0, i === 1 ? 1.465 : 1.443, 0.021);
  face.scale.setScalar([1.14, 1.2, 1.43][i]);
  oval(body, skin, 0, 1.416, 0.004, 0.054, 0.127, 0.052);
  const sections = child
    ? [
        [0.691, 0.219, 0.155],
        [0.715, 0.222, 0.164],
        [0.758, 0.213, 0.153],
        [0.84, 0.2, 0.146],
        [1.06, 0.184, 0.137],
        [1.22, 0.177, 0.122],
        [1.3, 0.158, 0.11],
        [1.34, 0.118, 0.098],
        [1.36, 0.077, 0.078],
      ]
    : i === 1
      ? [
          [0.772, 0.179, 0.133],
          [0.8, 0.188, 0.14],
          [0.839, 0.192, 0.136],
          [0.94, 0.163, 0.123],
          [1.01, 0.145, 0.107],
          [1.05, 0.152, 0.115],
          [1.16, 0.174, 0.128],
          [1.24, 0.177, 0.118],
          [1.308, 0.169, 0.108],
          [1.346, 0.123, 0.085],
          [1.36, 0.056, 0.06],
        ]
      : [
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
  if (child) {
    shell(body, dark, [
      [0.68, 0.221, 0.157],
      [0.695, 0.228, 0.161],
      [0.71, 0.226, 0.165],
    ]);
    for (let j = 0; j < 5; j++)
      oval(
        body,
        0x614125,
        -0.024,
        0.72 + j * 0.124,
        0.151,
        0.013,
        0.013,
        0.008,
      );
    for (let s of [-1, 1])
      line(
        body,
        0xffdc7b,
        0.012,
        [s * 0.007, 1.17, 0.144],
        [s * 0.109, 1.18, 0.106],
        [s * 0.164, 1.19, 0.061],
      );
  } else if (i === 1) {
    shell(body, trim, [
      [0.76, 0.18, 0.128],
      [0.78, 0.187, 0.137],
      [0.806, 0.19, 0.142],
    ]);
    for (let s of [-1, 1]) {
      line(
        body,
        0x42372f,
        0.021,
        [s * 0.124, 0.974, 0.078],
        [s * 0.134, 1.154, 0.095],
        [s * 0.143, 1.312, 0.095],
        [s * 0.152, 1.348, -0.02],
        [s * 0.11, 1.25, -0.14],
      );
      oval(body, 0xb99966, s * 0.129, 1.145, 0.114, 0.016, 0.023, 0.008);
    }
    oval(body, 0x594536, 0, 1.031, -0.163, 0.167, 0.251, 0.091);
    oval(body, 0x967456, 0, 0.985, -0.214, 0.145, 0.121, 0.064);
  } else
    shell(body, dark, [
      [0.71, 0.2, 0.136],
      [0.726, 0.208, 0.143],
      [0.739, 0.211, 0.145],
    ]);
  if (i !== 1) oval(body, dark, 0, 1.276, -0.096, 0.194, 0.092, 0.099);
  shell(
    body,
    fabric,
    [
      [1.29, 0.124, 0.107],
      [1.337, i === 1 ? 0.119 : 0.149, 0.128],
      [1.37, i === 1 ? 0.108 : 0.139, 0.118],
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

  combine(body);
  p.userData.idle = activity(p, body, face, i, fabric, dark);
  p.userData.idle(0);
  return p;
}
const down = new V(0, -1, 0);
function place(m, a, b) {
  const dir = b.clone().sub(a);
  m.position.copy(a);
  m.scale.y = dir.length();
  m.quaternion.setFromUnitVectors(down, dir.normalize());
}
function bone(p, c, w) {
  const q = new T.Group();
  p.add(q);
  const rows = [
    [0, 0.76],
    [0.06, 0.94],
    [0.17, 1.03],
    [0.42, 0.98],
    [0.63, 0.95],
    [0.72, 0.99],
    [0.79, 0.9],
    [0.87, 0.99],
    [1, 0.83],
  ].reverse();
  shell(
    q,
    c,
    rows.map(([y, r]) => [-y, w * r, w * r]),
    0.004,
    24,
  );
  return q;
}
// Find the elbow or knee on the intersection circle of the two bone spheres.
function bend(a, b, pole, u, v) {
  const ab = b.clone().sub(a),
    d = ab.length();
  ab.normalize();
  const along = (d * d + u * u - v * v) / (2 * d);
  const axis = pole.addScaledVector(ab, -pole.dot(ab)).normalize();
  return a
    .clone()
    .addScaledVector(ab, along)
    .addScaledVector(axis, Math.sqrt(Math.max(0.0001, u * u - along * along)));
}
function limb(p, s, fabric, dark, i) {
  const upper = bone(p, fabric, 0.077),
    lower = bone(p, fabric, 0.066);
  const shoulder = oval(p, fabric, 0, 0, 0, 0.079, 0.074, 0.082),
    elbow = oval(p, fabric, 0, 0, 0, 0.065, 0.067, 0.067);
  const wrist = oval(p, dark, 0, 0, 0, 0.053, 0.04, 0.055);
  const hand = new T.Group();
  p.add(hand);
  oval(hand, skin, 0, 0, 0, 0.034, 0.049, 0.034);
  for (let f = 0; f < 4; f++) {
    const y = 0.022 - f * 0.014;
    line(
      hand,
      skin,
      0.009,
      [0, y, 0.019],
      [-s * 0.016, y, 0.032],
      [-s * 0.035, y, 0.026],
      [-s * 0.038, y, 0.014],
    );
    oval(hand, skin, -s * 0.038, y, 0.013, 0.009, 0.009, 0.01);
  }
  oval(hand, skin, -s * 0.027, 0.024, -0.012, 0.018, 0.03, 0.021).rotation.x =
    0.52;
  combine(hand);
  const pants = [0x403835, 0x2e3a4a, 0x24434c][i];
  const thigh = bone(p, pants, [0.09, 0.082, 0.096][i]),
    shin = bone(p, pants, [0.072, 0.064, 0.077][i]),
    knee = oval(p, pants, 0, 0, 0, 0.077, 0.074, 0.076);
  const ankle = new V(
    s * (i === 2 ? 0.134 : 0.118),
    0.148,
    s * (i === 0 ? 0.105 : 0.075),
  );
  const boot = new T.Group();
  p.add(boot);
  boot.position.copy(ankle);
  boot.position.y = 0;
  boot.rotation.y = s * 0.18;
  oval(boot, i === 2 ? 0x355445 : boots, 0, 0.087, 0.037, 0.071, 0.072, 0.146);
  oval(boot, trim, 0, 0.036, 0.036, 0.077, 0.036, 0.151);
  if (i === 2) {
    shell(boot, 0x355445, [
      [0.076, 0.072, 0.096],
      [0.134, 0.083, 0.091],
      [0.167, 0.084, 0.083],
    ]);
  } else
    shell(boot, boots, [
      [0.068, 0.074, 0.097],
      [0.14, 0.071, 0.083],
      [0.192, 0.069, 0.077],
      [0.205, 0.055, 0.06],
    ]);
  if (i !== 2)
    for (let k = 0; k < 4; k++)
      line(
        boot,
        0xbe9f7b,
        0.003,
        [-0.032, 0.176 - 0.012 * k, 0.066 + k * 0.011],
        [0, 0.178 - 0.012 * k, 0.085 + k * 0.011],
        [0.032, 0.176 - 0.012 * k, 0.066 + k * 0.011],
      );
  combine(boot);
  return (body, grip) => {
    const hip = new V(s * 0.079, i === 1 ? 0.828 : 0.779, 0).applyMatrix4(
      body.matrix,
    );
    const joint = bend(hip, ankle, new V(s * 0.28, 0, 1), 0.335, 0.34);
    place(
      thigh,
      hip.clone().lerp(joint, i === 1 ? 0.12 : i === 2 ? 0.275 : 0.2),
      joint,
    );
    place(shin, joint, ankle);
    knee.position.copy(joint);
    const a = new V(s * 0.178, 1.252, 0).applyMatrix4(body.matrix);
    const e = bend(a, grip, new V(s * 0.61, -1, -0.47), 0.292, 0.323);
    const w = grip.clone().lerp(e, 0.19);
    place(upper, a, e);
    place(lower, e, w);
    elbow.position.copy(e);
    shoulder.position.copy(a);
    wrist.position.copy(w);
    wrist.quaternion.copy(lower.quaternion);
    hand.position.copy(grip);
    hand.rotation.set(i === 1 ? -0.21 : -0.08, s * 0.28, s * 0.12);
  };
}
function propBox(p, c, x, y, z, w, h, d) {
  const m = piece(p, new T.BoxGeometry(w, h, d), c, x, y, z);
  return m;
}
function activity(p, body, face, i, fabric, dark) {
  const left = limb(p, -1, fabric, dark, i),
    right = limb(p, 1, fabric, dark, i);
  const tool = new T.Group();
  p.add(tool);
  let steam = [];
  if (i === 0) {
    // Enamel soup pot with rim, handles and soup.
    const pot = new T.Group();
    p.add(pot);
    pot.position.set(-0.059, 0.913, 0.611);
    const enamel = new T.MeshStandardMaterial({
      color: 0x386560,
      roughness: 0.31,
      side: T.DoubleSide,
    });
    shell(pot, enamel, [
      [0, 0.108, 0.108],
      [0.019, 0.143, 0.143],
      [0.157, 0.143, 0.143],
      [0.168, 0.149, 0.149],
      [0.17, 0.138, 0.138],
    ]);
    piece(
      pot,
      new T.TorusGeometry(0.146, 0.005, 6, 48),
      0xe0d6b9,
      0,
      0.168,
      0,
    ).rotation.x = Math.PI / 2;
    piece(
      pot,
      new T.CylinderGeometry(0.14, 0.135, 0.008, 40),
      0x985129,
      0,
      0.13,
      0,
    );
    for (let k = 0; k < 15; k++)
      oval(
        pot,
        k % 2 ? 0xeed590 : 0x78864c,
        0.1 * Math.cos(k * 7),
        0.134,
        0.095 * Math.sin(k * 5),
        0.013,
        0.005,
        0.008,
      );
    for (let s of [-1, 1])
      line(
        pot,
        trim,
        0.012,
        [s * 0.134, 0.121, -0.045],
        [s * 0.201, 0.121, -0.045],
        [s * 0.201, 0.121, 0.045],
        [s * 0.134, 0.121, 0.045],
      );
    piece(
      tool,
      new T.CylinderGeometry(0.01, 0.007, 0.33, 12),
      0x6b452d,
      0,
      -0.09,
      0,
    );
    oval(tool, 0x8d5730, 0, -0.231, 0, 0.037, 0.046, 0.018);
    combine(tool);
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    let ctx = cv.getContext("2d"),
      grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "white");
    grad.addColorStop(1, "#ffffff00");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const map = new T.CanvasTexture(cv);
    for (let k = 0; k < 13; k++) {
      let m = new T.Sprite(
        new T.SpriteMaterial({ map, transparent: true, depthWrite: false }),
      );
      pot.add(m);
      steam.push(m);
    }
  } else if (i === 1) {
    // Phone with screen towards its owner.
    propBox(tool, 0x273138, 0, 0, 0, 0.195, 0.103, 0.014);
    propBox(
      tool,
      new T.MeshBasicMaterial({ map: horizon, color: 0xaccbce }),
      0,
      0,
      -0.008,
      0.178,
      0.086,
      0.002,
    );
    oval(
      tool,
      new T.MeshBasicMaterial({ color: 0xefefef }),
      -0.068,
      0,
      -0.011,
      0.008,
      0.008,
      0.001,
    );
    for (let k = 0; k < 2; k++)
      oval(tool, 0x090e10, 0.07 - k * 0.027, 0.028, 0.01, 0.011, 0.011, 0.005);
  } else {
    // Small maple leaf with a stem held between two hands.
    line(tool, 0x6b4123, 0.003, [0, -0.035, 0], [0, 0.045, 0], [0.01, 0.13, 0]);
    for (let j = -2; j <= 2; j++) {
      let leaf = oval(
        tool,
        j % 2 ? 0xed8a2b : 0xd25a1d,
        Math.sin(j * 0.55) * 0.043,
        0.065 + Math.cos(j * 0.55) * 0.05,
        0,
        0.023,
        0.065,
        0.006,
      );
      leaf.rotation.z = -j * 0.55;
    }
    combine(tool);
  }
  const sin = Math.sin,
    cos = Math.cos;
  return (t) => {
    const pulse = (period, start, len) => {
      const v = (t + period - start) % period;
      return v < len ? Math.sin((Math.PI * v) / len) ** 2 : 0;
    };
    const glance = pulse(9 + i, 3 + i, 3.4),
      breath = 0.006 * sin(t * 1.74 + i * 4);
    const shift = sin(t * 0.91 + i * 1.7),
      hip = new V(0.022 * shift, (i === 2 ? 0.826 : 0.791) + breath, 0);
    let a, b;
    if (i === 0) {
      p.rotation.y = 0.81;
      body.rotation.set(
        0.176 - 0.105 * glance,
        0.08 * shift,
        -0.035 + 0.024 * shift,
      );
      face.rotation.set(
        0.43 - 0.45 * glance + 0.042 * sin(t * 2),
        -0.18 - 0.73 * glance + 0.1 * shift,
        0.06 * shift,
      );
      const phase = 2.7 * t + 0.5 * sin(t * 1.8);
      const lift = pulse(7, 1, 1.7);
      tool.position.set(
        -0.115 + 0.064 * cos(phase),
        1.242 + 0.045 * lift + 0.013 * sin(phase),
        0.518 + 0.056 * sin(phase),
      );
      tool.rotation.set(
        -0.36 - 0.18 * lift,
        0.25 * sin(phase),
        0.26 + 0.19 * cos(phase),
      );
      a = tool.position;
      b = new V(0.145, 1.046, 0.58);
      steam.forEach((m, k) => {
        let v = (k * 0.371 + t * 0.46) % 1;
        m.position.set(
          0.063 * sin(15 * k + v * 4) - 0.071 * v,
          0.164 + 0.43 * v,
          0.065 * cos(k * 7),
        );
        m.scale.setScalar(0.09 + 0.15 * v);
        m.material.opacity = 0.085 * sin(Math.PI * v);
      });
    } else if (i === 1) {
      const raise = T.MathUtils.smoothstep(
        0.5 - 0.5 * cos(t * 0.84 + 0.1),
        0.12,
        0.86,
      );
      p.rotation.y = -1.99;
      hip.x = 0.036 + 0.014 * shift;
      body.rotation.set(0.088 - 0.088 * raise, -0.22 * shift, 0.04);
      face.rotation.set(
        0.325 - 0.31 * raise + 0.029 * sin(2 * t),
        -0.17 * shift + 0.29 * glance,
        -0.077 + 0.062 * shift,
      );
      tool.position.set(
        -0.07 * shift,
        1.17 + 0.305 * raise + breath,
        0.425 + 0.098 * raise,
      );
      tool.rotation.set(0.58 * (1 - raise), -0.19 * shift, 0.053 * shift);
      tool.updateMatrix();
      a = new V(-0.098, -0.009, 0).applyMatrix4(tool.matrix);
      b = new V(0.098, -0.016, 0).applyMatrix4(tool.matrix);
    } else {
      const dip = p.position.z < 3 ? pulse(8.6, 6.4, 5.5) : 0;
      p.rotation.y = p.position.z < 3 ? -1.34 : 1.33;
      hip.y -= 0.301 * dip;
      hip.z = -0.144 * dip;
      body.rotation.set(0.083 + 0.37 * dip, 0.17 * shift, -0.06 * shift);
      face.rotation.set(
        0.29 - 0.18 * dip - 0.37 * glance,
        0.21 * shift,
        0.13 * sin(t * 1.71),
      );
      tool.position.set(
        0.068 * shift,
        1.13 - 0.565 * dip + 0.046 * sin(t * 2.04),
        0.372 + 0.15 * dip,
      );
      tool.rotation.set(0.3 * sin(2 * t), t * 1.9, 0.24 * shift);
      a = tool.position;
      b = tool.position
        .clone()
        .add(new V(0.069 + 0.091 * dip, -0.036 - 0.075 * dip, -0.029));
    }
    face.position.z = 0.021 + 0.026 * face.rotation.x;
    body.position
      .copy(hip)
      .sub(new V(0, 0.79, 0).applyQuaternion(body.quaternion));
    body.updateMatrix();
    left(body, a);
    right(body, b);
    face.userData.animate(t);
  };
}
