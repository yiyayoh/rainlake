import * as T from "three";
import ridge from "./assets/ridge.png";
import earth from "./assets/soil.png";
const loader = new T.TextureLoader();
export const horizon = loader.load(ridge);
horizon.colorSpace = T.SRGBColorSpace;
horizon.wrapS = T.MirroredRepeatWrapping;
function gradient(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const b = c.getContext("2d"),
    g = b.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [at, color] of stops) g.addColorStop(at, color);
  b.fillStyle = g;
  b.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}
export const contact = gradient([
  [0, "#ffffff"],
  [0.55, "#ffffffc0"],
  [1, "#ffffff00"],
]);
const flare = gradient([
  [0, "#fffadb"],
  [0.12, "#ffb854aa"],
  [0.38, "#ff993441"],
  [1, "#ff822200"],
]);
export function halo(scene, x, y, z, r, opacity = 0.5) {
  let m = new T.Sprite(
    new T.SpriteMaterial({
      map: flare,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  m.position.set(x, y, z);
  m.scale.setScalar(r);
  scene.add(m);
  return m;
}
export function environment(scene, ground) {
  let soil = loader.load(earth);
  soil.colorSpace = T.SRGBColorSpace;
  soil.wrapS = soil.wrapT = T.MirroredRepeatWrapping;
  soil.repeat.set(22, 10);
  soil.anisotropy = 8;
  ground.material = new T.MeshStandardMaterial({
    map: soil,
    roughness: 0.76,
    bumpMap: soil,
    bumpScale: 0.012,
  });
  let mat = new T.MeshBasicMaterial({
    map: horizon,
    side: T.BackSide,
    fog: false,
  });
  let g = new T.CylinderGeometry(86, 86, 83, 128, 32, true);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1.5 - 2 * uv.getX(i));
  for (let j = 0; j <= 128; j++) {
    g.attributes.position.setY(j, 148);
    g.attributes.position.setX(j, g.attributes.position.getX(j) * 0.01);
    g.attributes.position.setZ(j, g.attributes.position.getZ(j) * 0.01);
  }
  let sky = new T.Mesh(g, mat);
  sky.position.y = 30.5;
  scene.add(sky);
  return mat;
}
export function torch(scene, x, y, z) {
  function turn(points, c) {
    let m = new T.Mesh(
      new T.LatheGeometry(
        points.map(([a, b]) => new T.Vector2(a, b)),
        24,
      ),
      c.isMaterial
        ? c
        : new T.MeshStandardMaterial({
            color: c,
            metalness: 0.45,
            roughness: 0.43,
            side: T.DoubleSide,
          }),
    );
    m.position.set(x, y, z);
    scene.add(m);
  }
  const iron = 0x272524;
  turn(
    [
      [0.01, 0],
      [0.108, 0],
      [0.11, 0.036],
      [0.078, 0.069],
      [0.076, 0.09],
      [0.01, 0.09],
    ],
    iron,
  );
  turn(
    [
      [0.063, 0.075],
      [0.087, 0.14],
      [0.074, 0.275],
      [0.056, 0.32],
    ],
    new T.MeshBasicMaterial({ color: 0xffdf9c, side: T.DoubleSide }),
  );
  turn(
    [
      [0.103, 0.288],
      [0.108, 0.302],
      [0.062, 0.324],
      [0.055, 0.36],
      [0.036, 0.381],
      [0, 0.381],
    ],
    iron,
  );
  for (let a = 0; a < 6; a++) {
    let m = new T.Mesh(
      new T.CylinderGeometry(0.005, 0.005, 0.235, 6),
      new T.MeshStandardMaterial({ color: iron }),
    );
    m.position.set(
      x + 0.09 * Math.cos(a * 1.047),
      y + 0.187,
      z + 0.09 * Math.sin(a * 1.047),
    );
    scene.add(m);
  }
  let ring = new T.Mesh(
    new T.TorusGeometry(0.103, 0.006, 6, 22, Math.PI),
    new T.MeshStandardMaterial({ color: iron }),
  );
  ring.position.set(x, y + 0.309, z);
  scene.add(ring);
  halo(scene, x, y + 0.19, z, 1.25, 0.62);
}
export function hearth(scene) {
  const m = new T.Group();
  m.position.set(2.4, 0, 6);
  scene.add(m);
  for (let i = 0; i < 8; i++) {
    let a = i * 0.785,
      log = new T.Mesh(
        new T.CylinderGeometry(0.065, 0.11, 0.82, 10),
        new T.MeshStandardMaterial({ color: 0x34221a }),
      );
    log.position.set(0.29 * Math.sin(a), 0.217, 0.29 * Math.cos(a));
    log.rotation.set(-1.03, a, 0, "YXZ");
    m.add(log);
  }
  const texture = gradient([
    [0, "#fffbe4"],
    [0.24, "#ffbe56e0"],
    [0.56, "#ff5b159a"],
    [1, "#ee290000"],
  ]);
  const sparks = [];
  for (let i = 0; i < 57; i++) {
    let f = new T.Sprite(
      new T.SpriteMaterial({
        map: texture,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    m.add(f);
    sparks.push(f);
  }
  halo(scene, 2.4, 0.54, 6, 3, 0.35);
  return (t) =>
    sparks.forEach((f, i) => {
      const a = i * 71.47,
        v = (i * 0.618 + t * (1 + 0.38 * Math.sin(a))) % 1,
        r = (0.18 + 0.14 * Math.sin(i * 5)) * (1 - v * 0.83);
      f.position.set(
        Math.sin(a) * r + 0.066 * Math.sin(a + t * 6) * v,
        0.25 + v * (i < 43 ? 0.65 : 1.35),
        Math.cos(a) * r,
      );
      f.scale.set(
        i < 43 ? 0.26 * (1 - v) : 0.023,
        i < 43 ? 0.52 * (1 - v) : 0.05,
        1,
      );
      f.material.opacity = (1 - v) * 0.89;
    });
}
export function trees(scene, trees) {
  let c = document.createElement("canvas");
  c.width = 256;
  c.height = 768;
  let b = c.getContext("2d"),
    seed = 44;
  function rand() {
    seed = (16807 * seed) % 2147483647;
    return seed / 2147483647;
  }
  b.fillStyle = "#31271d";
  b.fillRect(123, 69, 10, 700);
  for (let i = 0; i < 165; i++) {
    let y = 654 - i * 3.9,
      w = (0.34 + rand() * 0.66) * 122 * (y / 670) ** 0.8,
      s = i % 2 ? 1 : -1;
    b.strokeStyle = ["#182d26", "#273e31", "#344d3c", "#162f29"][i % 4];
    b.lineWidth = 2;
    b.beginPath();
    b.moveTo(128, y);
    for (let k = 0; k < 42; k++) {
      let u = k / 42,
        x = 128 + w * s * u,
        v = y + Math.sin(u * 2.9) * w * 0.25 - u * 9;
      b.lineTo(x, v);
      b.lineTo(x + s * rand() * 22 * (1 - u), v + rand() * 46 * (1 - u) + 4);
      b.moveTo(x, v);
    }
    b.stroke();
  }
  let map = new T.CanvasTexture(c),
    g = new T.PlaneGeometry(1, 1);
  const inst = new T.InstancedMesh(
      g,
      new T.MeshBasicMaterial({ map, alphaTest: 0.38, side: T.DoubleSide }),
      trees.length * 3,
    ),
    dummy = new T.Object3D();
  map.colorSpace = T.SRGBColorSpace;
  trees.forEach(([x, y, z, h], j) => {
    for (let a = 0; a < 3; a++) {
      dummy.position.set(x, y + h * 0.49, z);
      dummy.rotation.y = j + (a * Math.PI) / 3;
      dummy.scale.set(h * 0.44, h, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(j * 3 + a, dummy.matrix);
      inst.setColorAt(j * 3 + a, new T.Color().setScalar(0.39 + 0.6 * rand()));
    }
  });
  scene.add(inst);
}
