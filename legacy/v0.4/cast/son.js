import { sculpt, bell, crown, oval, arc, batch } from "./sculpt.js";
export function son() {
  const { root, face, zAt } = sculpt({
    rings: [
      [0, 2, 24],
      [6, 36, 60],
      [20, 63, 76],
      [43, 84, 90],
      [69, 96, 98],
      [98, 99, 96],
      [133, 98, 100],
      [163, 94, 94],
      [188, 82, 84],
      [212, 53, 55],
      [227, 2, 1],
    ],
    relief: (x, y) =>
      11 * bell(x / 14, (y - 58) / 10) +
      4 * bell(x / 10, (y - 69) / 22) +
      5 * bell((x - 50) / 22, (y - 63) / 18) -
      3 * bell((x - 39) / 25, (y - 93) / 13) +
      3 * bell(x / 27, (y - 33) / 11),
    skin: 0xf2b48a,
    eye: [39, 94, 19, 11, -0.7, 11.6],
    ear: [96, 77],
    brow: [[-17, -8, 2, 10, 19], [24, 25, 25, 23, 19], 2.6],
    mouth: [32, 19, 6.8],
    phase: 4.5,
  });
  crown(
    face,
    0x332323,
    106,
    115,
    231,
    128,
    (a) => 69 + 78 * Math.max(0, Math.cos(a)),
  );
  for (let j = -6; j <= 6; j++) {
    let x = j * 12;
    arc(face, j % 2 ? 0x2b2120 : 0x392725, 9, [
      [x * 0.9, 193, 49],
      [x, 160, 99 - x * x * 0.0046],
      [x - 6, 138 + 9 * Math.cos(j * 4), 105 - x * x * 0.0048],
      [x - 13, 128 + 8 * Math.cos(j * 3), 99 - x * x * 0.0046],
    ]);
  }
  for (let s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      let x = s * (41 + j * 6),
        y = 65 + 4 * Math.cos(j * 2);
      oval(face, 0xc48161, x, y, zAt(x, y), 1.5, 1.4, 1.3);
    }
  // Rounded sou'wester with a contrasting stitched band.
  oval(face, 0xd9891d, 0, 187, -7, 115, 83, 127);
  oval(face, 0xefad36, 0, 157, 7, 143, 13, 159).rotation.x = -0.065;
  oval(face, 0xac641e, 0, 169, -7, 117, 14, 130);
  oval(face, 0xe7a338, 0, 177, -7, 116, 12, 129);
  for (let s of [-1, 1])
    arc(face, 0xffcc72, 1.6, [
      [s * 107, 183, 24],
      [s * 86, 239, 15],
      [s * 42, 263, 8],
      [0, 270, 0],
    ]);
  batch(face);
  return root;
}
