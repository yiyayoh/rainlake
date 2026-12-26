/* World-space curves, in the same coordinates as the rain layer. */
const tau = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
export function swell(t) {
  const f = (t % 14) / 14;
  return {
    u: 0.725 + 0.235 * f,
    v: 0.549 + 0.015 * Math.sin(f * tau),
    strength: clamp(Math.min(f, 1 - f) * 8),
  };
}
export function wake(g, t) {
  const { u, v, strength } = swell(t);
  g.save();
  g.beginPath();
  g.rect(1198, 432, 455, 225);
  g.clip();
  g.translate(1672 * u, 940 * v);
  g.scale(1, 0.27);
  for (let i = 0; i < 5; i++) {
    const k = t * 0.35 + i * 0.2,
      p = k % 1;
    g.strokeStyle =
      "rgba(204,227,222," + 0.45 * strength * Math.sin(Math.PI * p) + ")";
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(-60 * p, 0, 17 + p * 107, 6 + 68 * p, 0.04, 0, tau);
    g.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const x = -83 * i,
      y = Math.sin(t * 1.3 - i) * 20;
    const grad = g.createRadialGradient(x, y, 2, x, y, 60);
    grad.addColorStop(0, "rgba(0,12,14," + 0.74 * strength + ")");
    grad.addColorStop(1, "rgba(0,12,14,0)");
    g.fillStyle = grad;
    g.fillRect(x - 60, y - 60, 120, 120);
    for (let j = 0; j < 8; j++) {
      const h = Math.sin(t * 1.8 - i * 0.83 - j * 0.28);
      g.strokeStyle =
        "rgba(164,189,173," + 0.35 * strength * Math.max(0, h) + ")";
      g.beginPath();
      g.moveTo(x - j * 7, y + 7);
      g.lineTo(x - j * 7 - 6, y - 12 * h);
      g.stroke();
    }
  }
  g.restore();
}
// The line of the spine follows the water, with delayed lateral motion towards the tail.
export function below(g, t, [tx, ty, stage], view) {
  const pass = (t % 17) / 17,
    early = stage === 9;
  const amp =
    (early ? 0.35 : stage === 10 ? 0.57 : 0.8) *
    clamp(Math.min(pass, 1 - pass) * 9);
  const head = tx * 1600 + (pass - 0.32) * 850;
  const at = (i) => [
    head - i * 6,
    ty * 900 +
      Math.sin(i * 0.064 - t * 0.71) * 42 +
      Math.sin(i * 0.024 - t * 0.25) * 26,
  ];
  g.save();
  g.translate(view.ox, view.oy);
  g.scale(view.iw / 1600, view.ih / 900);
  g.beginPath();
  g.rect(115, 76, 1360, 740);
  g.clip();
  const curve = new Path2D();
  for (let i = 0; i <= 148; i++) curve.lineTo(...at(i));
  g.lineCap = "round";
  g.lineJoin = "round";
  for (let j = 0; j < 8; j++) {
    g.strokeStyle = "rgba(0,13,16," + amp * 0.17 + ")";
    g.lineWidth = 80 - j * 9;
    g.stroke(curve);
  }
  g.globalAlpha = amp;
  for (let i = 1; i < 131; i++) {
    const [x, y] = at(i),
      [a, b] = at(i - 1),
      depth = 0.55 + 0.38 * Math.sin(t * 0.7 - i * 0.14),
      size = Math.min(1, (131 - i) / 45);
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(b - y, a - x));
    g.scale(size, size);
    g.fillStyle = "rgba(4,19,18," + depth + ")";
    g.beginPath();
    g.moveTo(3, -7);
    g.lineTo(-9, -17 - 8 * depth);
    g.lineTo(-5, -4);
    g.fill();
    if (!early) {
      for (let row = -2; row <= 2; row++) {
        g.strokeStyle =
          "rgba(143,164,133," + depth * (row === 0 ? 0.46 : 0.18) + ")";
        g.lineWidth = 0.75;
        g.beginPath();
        g.arc((row % 2) * 3, row * 4, 4, 2, 4.3);
        g.stroke();
      }
    }
    g.restore();
  }
  if (!early) {
    const [x, y] = at(0),
      [a, b] = at(1);
    g.translate(x, y);
    g.rotate(Math.atan2(y - b, x - a));
    g.globalAlpha = amp * 0.8;
    g.fillStyle = "#031315";
    g.strokeStyle = "#071817";
    g.beginPath();
    g.ellipse(7, 0, 29, 18, 0, 0, tau);
    g.ellipse(29, 0, 19, 10, 0, 0, tau);
    g.fill();
    for (const sign of [-1, 1]) {
      g.save();
      g.scale(1, sign);
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(11, 10);
      g.bezierCurveTo(-16, 17, -16, 36, -49, 34);
      g.stroke();
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-12, 23);
      g.lineTo(-32, 19);
      g.moveTo(-25, 31);
      g.lineTo(-37, 46);
      g.stroke();
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(38, 7);
      g.bezierCurveTo(51, 49, 4, 27, -30, 51 + 6 * Math.sin(t));
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}
