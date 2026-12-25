import { sculpt, bell, crown, oval, arc, batch, group } from "./sculpt.js";
export function daughter() {
  const { root, face } = sculpt({
    rings: [
      [0, 1, 18],
      [6, 28, 56],
      [22, 52, 76],
      [48, 75, 84],
      [72, 86, 89],
      [92, 90, 92],
      [110, 91, 92],
      [140, 90, 96],
      [176, 86, 89],
      [201, 72, 73],
      [222, 46, 54],
      [234, 1, 1],
    ],
    relief: (x, y) =>
      13 * bell(x / 11, (y - 66) / 10) +
      7 * bell(x / 10, (y - 81) / 22) +
      3.7 * bell((x - 40) / 21, (y - 76) / 15) -
      3 * bell((x - 36) / 24, (y - 102) / 13) +
      4 * bell(x / 31, (y - 40) / 14),
    skin: 0xf7c8a6,
    eye: [36, 103, 18.6, 9.7, 1, 9.9],
    ear: [87, 82],
    brow: [[-18, -9, 4, 12, 22], [23, 24, 24, 22, 19], 2.65],
    mouth: [38, 19, 5.4],
    phase: 2.6,
  });
  crown(
    face,
    0x201d24,
    104,
    117,
    248,
    129,
    (a) => 66 + 103 * Math.max(0, Math.cos(a)) ** 1.8,
  );
  // Layered fringe and a loose braid.
  for (let k = 0; k < 21; k++) {
    const u = k / 20;
    arc(face, k % 2 ? 0x29232a : 0x231f28, 7.8, [
      [21, 240 - 17 * u, 31 + 27 * u],
      [8, 213 - 33 * u, 84 + 13 * u],
      [-45, 174 - 42 * u, 88 - 4 * u],
      [-83, 132 - 34 * u, 52],
      [-87, 52 - 36 * u, 29],
    ]);
  }
  for (let s of [-1, 1]) {
    for (let k = 0; k < 17; k++) {
      let v = k / 16;
      arc(face, k % 2 ? 0x252128 : 0x282329, 7.2, [
        [29 * s, 217 + 24 * v, 68 - 48 * v],
        [81 * s, 177 + 16 * v, 66 - 78 * v],
        [96 * s, 111, 39 - 94 * v],
        [93 * s, 54, 21 - 92 * v],
        [76 * s, -23, -59],
        [32 * s, -58, -121],
      ]);
    }
    arc(face, 0x342932, 2.5, [
      [s * 84, 143, 56],
      [s * 84, 91, 41],
      [s * 77, 35, 44],
      [s * 83, 3, 29],
    ]);
  }
  oval(face, 0x231d25, 0, 66, -76, 95, 109, 57);
  for (let y of [141, 153])
    arc(
      face,
      0xb79e73,
      2.2,
      [
        [69, y, 85],
        [85, y + 1, 68],
        [98, y + 2, 42],
      ],
      0.84,
    );
  const braid = group(face, 0, 6, -111);
  oval(braid, 0x998048, 0, 0, 0, 39, 14, 29);
  for (let k = 0; k < 8; k++) {
    const s = k % 2 ? 1 : -1;
    oval(
      braid,
      k % 2 ? 0x27202a : 0x302732,
      s * 8,
      -21 - k * 19,
      -10 - k * 7,
      31 - k * 1.35,
      29,
      24,
    ).rotation.z = s * 0.63;
  }
  oval(braid, 0xc7a761, 0, -170, -66, 18, 10, 18);
  arc(
    braid,
    0x231e27,
    14,
    [
      [0, -170, -66],
      [4, -191, -75],
      [2, -211, -73],
    ],
    0.19,
  );
  const idle = root.userData.animate;
  root.userData.animate = (t) => {
    idle(t);
    braid.rotation.z = 0.092 * Math.sin(1.7 * t) + 0.03 * Math.sin(3.8 * t);
    braid.rotation.x = 0.04 * Math.sin(2 * t);
  };
  batch(braid);
  batch(face);
  return root;
}
