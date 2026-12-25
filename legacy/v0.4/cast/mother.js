import { sculpt, bell, crown, oval, arc, batch, group } from "./sculpt.js";
export function mother() {
  const { root, face } = sculpt({
    rings: [
      [0, 3, 19],
      [5, 29, 57],
      [17, 51, 74],
      [35, 68, 81],
      [61, 81, 88],
      [93, 88, 91],
      [120, 88, 92],
      [148, 86, 93],
      [174, 82, 84],
      [201, 68, 70],
      [220, 43, 47],
      [230, 1, 1],
    ],
    relief: (x, y) =>
      15 * bell(x / 12, (y - 67) / 12) +
      9 * bell(x / 9, (y - 88) / 28) +
      4 * bell((x - 11) / 6, (y - 65) / 6) +
      4 * bell((x - 42) / 24, (y - 81) / 17) -
      4.2 * bell((x - 34) / 25, (y - 108) / 14) +
      5 * bell(x / 28, (y - 42) / 13),
    skin: 0xf2be98,
    eye: [35, 107, 18, 8.3, 0.8, 8.5],
    ear: [86, 85],
    brow: [[-19, -10, 5, 14, 23], [22, 23, 24, 22, 18], 2.9],
    mouth: [39, 23, 6],
    phase: 0.7,
  });
  crown(
    face,
    0x302223,
    99,
    113,
    246,
    132,
    (a) => 36 + 137 * Math.max(0, Math.cos(a)) ** 0.82 + 6 * Math.sin(3 * a),
  );
  // Side part sweeps into a low twist secured by a wooden pin.
  for (const s of [-1, 1]) {
    for (let n = 0; n < 24; n++) {
      const v = n / 23;
      arc(
        face,
        [0x342729, 0x372827, 0x2f2324][n % 3],
        5.7,
        [
          [-21, 175 + 55 * v, 93 - 47 * v],
          [s * 56, 174 + 48 * v, 77 - 55 * v],
          [s * (93 + 3 * v), 133 + 54 * v, 36 - 53 * v],
          [s * 91, 108 + 35 * v, -37 - 12 * v],
          [s * 44, 89 + 26 * v, -108],
          [0, 98, -123],
        ],
        0.24,
      );
    }
    for (let k = 0; k < 4; k++)
      arc(face, 0x38282a, 1.6, [
        [s * 64, 169, 70],
        [s * (85 + k), 134, 47],
        [s * (88 + k), 99, 31],
        [s * 80, 67 + k * 3, 32],
      ]);
    oval(face, 0xe8b364, s * 94, 65, 5, 4, 5, 4);
  }
  oval(face, 0x302123, 0, 103, -123, 56, 45, 48);
  for (let n = 0; n < 14; n++) {
    let a = n * 0.45;
    arc(
      face,
      0x3c2926,
      6,
      Array.from({ length: 9 }, (_, k) => [
        54 * Math.sin(k * 0.57 + a),
        103 + 44 * Math.cos(k * 0.57 + a),
        -122 - 48 * Math.sin(k * 0.393),
      ]),
    );
  }
  arc(
    face,
    0x995332,
    4,
    [
      [-76, 72, -124],
      [0, 108, -135],
      [85, 149, -131],
    ],
    0.54,
  );
  oval(face, 0x699481, 84, 149, -131, 8, 8, 8);
  batch(face);
  return root;
}
