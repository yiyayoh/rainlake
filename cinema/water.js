/* World-space curves, physical lake surface, and deep-water optical refraction. */
const tau = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Pre-seeded deterministic wave phases so water ripples flow coherently frame to frame.
const waveSeeds = Array.from({ length: 64 }, (_, i) => ({
  u: ((i * 0.61803398875) % 1),
  p: (i + 0.35) / 64,
  spd: 0.42 + ((i * 19) % 11) * 0.055,
  len: 0.65 + ((i * 7) % 9) * 0.11,
  ph: i * 1.91,
}));

function clipPolys(g, polys) {
  g.beginPath();
  for (const poly of polys) {
    for (let i = 0; i < poly.length; i++) {
      const px = poly[i][0] * 1672;
      const py = poly[i][1] * 940;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
  }
  g.clip();
}

/**
 * Physical lake surface layer: perspective capillary swells, Fresnel sky/dusk/lightning
 * reflections, deep-water optical absorption & slow subsurface pressure drift,
 * wave-sliced lantern reflections, shallow-water caustics, and waterline scale mist.
 */
export function drawLakeSurface(g, t, water, state) {
  if (!water?.polys?.length) return;
  const {
    phase = 0,
    storm = 0,
    gust = 0,
    flash = 0,
    disturbed = false,
  } = state || {};
  const horizonY = (water.horizonY ?? 0.42) * 940;
  const nearY = (water.nearY ?? 0.98) * 940;
  const spanY = Math.max(40, nearY - horizonY);
  const night = clamp(phase / 3, 0, 1);
  const duskPeak = clamp(1 - Math.abs(phase - 1), 0, 1);
  const wind = 0.55 + gust * 1.65 + storm * 0.55;

  g.save();
  clipPolys(g, water.polys);

  // 1. Deep-water optical absorption & grazing-angle Fresnel horizon reflection
  if (water.deep) {
    const abyssA = clamp(
      0.08 + night * 0.24 + storm * 0.05 + (disturbed ? 0.06 : 0),
      0,
      0.42,
    );
    g.save();
    g.globalCompositeOperation = "multiply";
    const depthGrad = g.createLinearGradient(0, horizonY, 0, nearY);
    depthGrad.addColorStop(0, "rgba(18,46,56," + (abyssA * 0.32).toFixed(3) + ")");
    depthGrad.addColorStop(0.32, "rgba(6,24,34," + (abyssA * 0.78).toFixed(3) + ")");
    depthGrad.addColorStop(1, "rgba(2,12,20," + abyssA.toFixed(3) + ")");
    g.fillStyle = depthGrad;
    g.fillRect(0, horizonY, 1672, spanY);
    g.restore();
  }

  // Grazing Fresnel reflection band near the far waterline (feathered top & bottom, zero hard edge)
  const fresnelA = clamp(
    (0.055 * (1 - night * 0.72) + duskPeak * 0.05 + flash * 0.24),
    0,
    0.36,
  );
  if (fresnelA > 0.005) {
    g.save();
    g.globalCompositeOperation = "screen";
    const bandH = spanY * 0.54;
    const fg = g.createLinearGradient(0, horizonY, 0, horizonY + bandH);
    const col =
      flash > 0.1
        ? "210,236,255,"
        : duskPeak > 0.25
          ? "212,170,136,"
          : "168,206,216,";
    fg.addColorStop(0, "rgba(" + col + "0)");
    fg.addColorStop(0.14, "rgba(" + col + fresnelA.toFixed(3) + ")");
    fg.addColorStop(0.55, "rgba(" + col + (fresnelA * 0.32).toFixed(3) + ")");
    fg.addColorStop(1, "rgba(" + col + "0)");
    g.fillStyle = fg;
    g.fillRect(0, horizonY, 1672, bandH);
    g.restore();
  }

  // 2. Subsurface slow pressure swells & deep turbidity drift (scale oppression, zero hard edges)
  if (water.deep) {
    g.save();
    g.globalCompositeOperation = "multiply";
    const turbStrength = clamp(
      (0.11 + night * 0.14 + storm * 0.04 + (disturbed ? 0.07 : 0)) *
        (1 - flash * 0.4),
      0.06,
      0.34,
    );
    for (let i = 0; i < 4; i++) {
      const f = ((t * (0.018 + i * 0.004) + i * 0.27) % 1);
      const px = -260 + f * 2190;
      const depthFrac = 0.24 + (i % 3) * 0.24;
      const py = horizonY + spanY * depthFrac + Math.sin(t * 0.22 + i * 2.1) * 14;
      const rx = 240 + depthFrac * 260;
      const ry = 22 + depthFrac * 44;
      g.save();
      g.translate(px, py);
      g.scale(1, ry / rx);
      const grad = g.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      const a = turbStrength * Math.sin(f * Math.PI);
      grad.addColorStop(0, "rgba(1,10,16," + a.toFixed(3) + ")");
      grad.addColorStop(0.55, "rgba(3,16,22," + (a * 0.45).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(3,16,22,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, rx, 0, tau);
      g.fill();
      g.restore();
    }
    g.restore();
  }

  // 3. Perspective-projected capillary waves & rolling wind swells
  const waveCount = water.deep ? 52 : water.shallow ? 38 : 26;
  const crestCol =
    flash > 0.1
      ? "218,242,255,"
      : duskPeak > 0.35
        ? "228,196,164,"
        : "194,224,232,";
  const crestBase = clamp(
    (0.085 + storm * 0.04 + gust * 0.035 + flash * 0.16) * (1 - night * 0.45),
    0.03,
    0.34,
  );
  const troughBase = clamp(0.11 + night * 0.08 + storm * 0.04, 0.06, 0.26);

  for (let i = 0; i < waveCount; i++) {
    const s = waveSeeds[i];
    const z = s.p ** 1.72; // perspective foreshortening: dense far, wide near
    const y = horizonY + 4 + z * (spanY - 8);
    const drift = (s.u + t * (0.011 + 0.016 * z) * s.spd * wind) % 1;
    const x = drift * 1820 - 74;
    const halfW = (20 + z * 118) * s.len * (1 + gust * 0.22);
    const heave = Math.sin(t * (1.2 + s.spd) + s.ph) * (0.8 + z * 3.1);
    const fade = Math.sin(drift * Math.PI) * (0.35 + 0.65 * z);
    if (fade < 0.03) continue;

    // Dark refractive wave trough
    g.strokeStyle = "rgba(2,14,19," + (troughBase * fade).toFixed(3) + ")";
    g.lineWidth = 0.8 + z * 2.2;
    g.beginPath();
    g.moveTo(x - halfW, y + 1.4 + z * 1.4);
    g.quadraticCurveTo(x, y + heave + 1.8 + z * 1.6, x + halfW, y + 1.4 + z * 1.4);
    g.stroke();

    // Cool Fresnel glint on the upper wave crest
    g.strokeStyle = "rgba(" + crestCol + (crestBase * fade).toFixed(3) + ")";
    g.lineWidth = 0.65 + z * 1.25;
    g.beginPath();
    g.moveTo(x - halfW * 0.88, y);
    g.quadraticCurveTo(x, y + heave, x + halfW * 0.88, y);
    g.stroke();
  }

  // 4. Wave-sliced lantern & shore light reflections on the water surface
  if (water.reflections?.length) {
    g.save();
    g.globalCompositeOperation = "screen";
    const nightBoost = 0.78 + night * 0.68;
    for (const ref of water.reflections) {
      const rx = ref.x * 1672;
      const y0 = ref.y0 * 940;
      const y1 = ref.y1 * 940;
      const slices = 30;
      for (let i = 0; i < slices; i++) {
        const v = i / slices;
        const y = y0 + v * (y1 - y0);
        const sway =
          Math.sin(t * (1.9 + storm * 0.7) + i * 0.72) *
          (2.5 + v * (7 + gust * 9));
        const half =
          (ref.width * 0.35 + v * ref.width) *
          (0.65 + 0.45 * Math.sin(t * 2.6 + i * 1.4));
        const flicker = 0.75 + 0.25 * Math.sin(t * 6.4 + i * 0.3);
        const a = clamp(
          0.16 *
            (ref.power ?? 0.7) *
            (1 - v * 0.72) *
            nightBoost *
            flicker,
          0,
          0.42,
        );
        g.fillStyle = "rgba(" + ref.color + "," + a.toFixed(3) + ")";
        g.fillRect(rx + sway - half, y, half * 2, 1.4 + v * 1.1);
      }
    }
    g.restore();
  }

  // 5. Shallow-water refractive caustics & gentle paper boat wave rings
  if (water.shallow) {
    g.save();
    g.globalCompositeOperation = "screen";
    const causticA = clamp(
      (0.055 * (1 - night * 0.65) + flash * 0.14) * (1 - storm * 0.12),
      0.012,
      0.18,
    );
    for (let i = 0; i < 16; i++) {
      const u = 0.52 + ((i * 0.29 + Math.sin(t * 0.28 + i) * 0.03) % 0.46);
      const v = 0.66 + ((i * 0.17 + Math.cos(t * 0.34 + i * 1.3) * 0.025) % 0.3);
      const cx = u * 1672;
      const cy = v * 940;
      const rad = 18 + (i % 4) * 11 + Math.sin(t * 1.4 + i) * 4;
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 2.1);
      g.strokeStyle =
        "rgba(202,232,235," + (causticA * (0.45 + 0.55 * pulse)).toFixed(3) + ")";
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(
        cx,
        cy,
        rad,
        rad * 0.26,
        Math.sin(t * 0.3 + i) * 0.18,
        0,
        tau,
      );
      g.stroke();
    }
    if (water.boat) {
      const bx = water.boat[0] * 1672;
      const by = water.boat[1] * 940;
      for (let i = 0; i < 3; i++) {
        const p = (t * (0.28 + storm * 0.08) + i / 3) % 1;
        const rx = 28 + p * 126;
        const ry = rx * 0.23;
        const a =
          (0.19 + flash * 0.16) *
          (1 - night * 0.45) *
          Math.sin(p * Math.PI) *
          (1 - p * 0.45);
        g.strokeStyle = "rgba(214,238,242," + a.toFixed(3) + ")";
        g.lineWidth = 1.15;
        g.beginPath();
        g.ellipse(bx, by + 4, rx, ry, 0, 0, tau);
        g.stroke();
      }
    }
    g.restore();
  }

  // 6. Soft atmospheric waterline mist along the far shore (feathered top & bottom, never a hard line)
  const mistA = clamp(
    (0.065 + storm * 0.028 + flash * 0.09) * (1 - night * 0.72),
    0.01,
    0.18,
  );
  if (mistA > 0.012) {
    g.save();
    g.globalCompositeOperation = "screen";
    const mh = Math.min(86, spanY * 0.26);
    const mg = g.createLinearGradient(0, horizonY, 0, horizonY + mh);
    mg.addColorStop(0, "rgba(196,220,226,0)");
    mg.addColorStop(0.22, "rgba(196,220,226," + mistA.toFixed(3) + ")");
    mg.addColorStop(0.6, "rgba(184,212,220," + (mistA * 0.34).toFixed(3) + ")");
    mg.addColorStop(1, "rgba(184,212,220,0)");
    g.fillStyle = mg;
    g.fillRect(0, horizonY, 1672, mh);
    g.restore();
  }

  g.restore();
}

export function swell(t) {
  const f = (t % 14) / 14;
  return {
    u: 0.725 + 0.235 * f,
    v: 0.549 + 0.015 * Math.sin(f * tau),
    strength: clamp(Math.min(f, 1 - f) * 8),
  };
}

export function wake(g, t, env = null) {
  const { u, v, strength } = swell(t);
  const flash = env?.flash ?? 0;
  const storm = env?.storm ?? 0;
  const night = clamp((env?.phase ?? 0) / 3, 0, 1);

  g.save();
  g.beginPath();
  g.rect(1198, 432, 455, 225);
  g.clip();
  g.translate(1672 * u, 940 * v);
  g.scale(1, 0.27);

  // Broad dark refractive displacement basin beneath the surface disturbance
  g.save();
  g.globalCompositeOperation = "multiply";
  const basin = g.createRadialGradient(-72, 0, 12, -72, 0, 210);
  basin.addColorStop(0, "rgba(0,10,14," + (0.68 * strength).toFixed(3) + ")");
  basin.addColorStop(0.55, "rgba(2,18,22," + (0.34 * strength).toFixed(3) + ")");
  basin.addColorStop(1, "rgba(2,18,22,0)");
  g.fillStyle = basin;
  g.fillRect(-282, -210, 420, 420);
  g.restore();

  // Concentric surface-tension wake rings with Fresnel highlight
  for (let i = 0; i < 6; i++) {
    const k = t * (0.35 + storm * 0.04) + i * 0.17,
      p = k % 1;
    const alpha =
      (0.42 + flash * 0.26) *
      (1 - night * 0.28) *
      strength *
      Math.sin(Math.PI * p);
    g.strokeStyle = "rgba(204,227,222," + alpha.toFixed(3) + ")";
    g.lineWidth = 1.45 + (1 - p) * 0.5;
    g.beginPath();
    g.ellipse(-64 * p, 0, 17 + p * 116, 6 + 72 * p, 0.04, 0, tau);
    g.stroke();
  }

  for (let i = 0; i < 3; i++) {
    const x = -83 * i,
      y = Math.sin(t * 1.3 - i) * 20;
    const grad = g.createRadialGradient(x, y, 2, x, y, 66);
    grad.addColorStop(0, "rgba(0,12,14," + 0.76 * strength + ")");
    grad.addColorStop(0.65, "rgba(2,16,19," + 0.34 * strength + ")");
    grad.addColorStop(1, "rgba(0,12,14,0)");
    g.fillStyle = grad;
    g.fillRect(x - 66, y - 66, 132, 132);
    for (let j = 0; j < 8; j++) {
      const h = Math.sin(t * 1.8 - i * 0.83 - j * 0.28);
      const gl = (0.34 + flash * 0.22) * strength * Math.max(0, h);
      g.strokeStyle = "rgba(176,204,192," + gl.toFixed(3) + ")";
      g.beginPath();
      g.moveTo(x - j * 7, y + 7);
      g.lineTo(x - j * 7 - 6, y - 12 * h);
      g.stroke();
    }
  }
  g.restore();
}

// The line of the spine follows the water, with delayed lateral motion towards the tail.
export function below(g, t, [tx, ty, stage], view, env = null) {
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

  // Deep-water abyssal column gradient (scale oppression from aerial altitude)
  g.save();
  g.globalCompositeOperation = "multiply";
  const abyss = g.createRadialGradient(
    head - 220,
    ty * 900,
    40,
    head - 220,
    ty * 900,
    540,
  );
  abyss.addColorStop(0, "rgba(0,14,19," + (amp * 0.42).toFixed(3) + ")");
  abyss.addColorStop(0.55, "rgba(2,20,26," + (amp * 0.2).toFixed(3) + ")");
  abyss.addColorStop(1, "rgba(2,20,26,0)");
  g.fillStyle = abyss;
  g.fillRect(115, 76, 1360, 740);
  g.restore();

  const curve = new Path2D();
  for (let i = 0; i <= 148; i++) curve.lineTo(...at(i));
  g.lineCap = "round";
  g.lineJoin = "round";
  for (let j = 0; j < 8; j++) {
    g.strokeStyle = "rgba(0,13,16," + amp * 0.17 + ")";
    g.lineWidth = 86 - j * 9.5;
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
    g.save();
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
    g.restore();
  }

  // Subtle top-layer refractive wave-shear streaks across the submerged water column
  const storm = env?.storm ?? 0;
  g.save();
  g.globalCompositeOperation = "screen";
  g.globalAlpha = clamp(0.12 + storm * 0.04, 0.08, 0.24);
  for (let i = 0; i < 18; i++) {
    const ry = 110 + ((i * 41 + t * 14) % 690);
    const rx = 200 + ((i * 197 + t * 28) % 1160);
    const w = 95 + (i % 4) * 48;
    g.strokeStyle = "rgba(176,222,226,0.22)";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(rx - w, ry);
    g.quadraticCurveTo(rx, ry + Math.sin(t * 1.1 + i) * 7, rx + w, ry);
    g.stroke();
  }
  g.restore();

  g.restore();
}
