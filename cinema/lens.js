import inside from "./inside.png";
import cabin from "./cabin.png";
import trail from "./trail.png";
import shallow from "./shallow.png";
import tea from "./tea.png";
import { below, wake } from "./water.js";
import home from "./home.png";
import shore from "./shore.png";
import dock from "./dock.png";
import car from "./car.png";
import tent from "./tent.png";
import aerial from "./aerial.png";
import pilot from "./pilot.png";
import bank from "./bank.png";
import supper from "./supper.png";

const urls = {
  inside,
  cabin,
  trail,
  shallow,
  tea,
  home,
  shore,
  dock,
  car,
  tent,
  aerial,
  pilot,
  bank,
  supper,
};
const scenes = {
  inside: {
    focus: [0.5, 0.5],
    portraitFocus: [0.398, 0.55],
    light: [0.355, 0.7],
    pond: [0.725, 0.48, 0.79, 0.65],
  },
  cabin: {
    focus: [0.5, 0.5],
    portraitFocus: [0.6, 0.48],
    farLight: [0.9, 0.47],
  },
  trail: {
    focus: [0.5, 0.5],
    portraitFocus: [0.36, 0.54],
    mist: [0.21, 0.28, 0.82, 0.55],
  },
  shallow: {
    focus: [0.5, 0.5],
    portraitFocus: [0.42, 0.48],
    pond: [0.81, 0.46, 0.99, 0.91],
    farLight: [0.654, 0.397],
  },
  tea: {
    focus: [0.5, 0.5],
    portraitFocus: [0.34, 0.47],
    light: [0.875, 0.59],
    steam: [0.53, 0.806],
    shelter: 0.7,
  },
  home: {
    focus: [0.34, 0.5],
    portraitFocus: [0.321, 0.49],
    light: [0.623, 0.705],
    steam: [0.307, 0.724],
    pond: [0.6, 0.36, 0.77, 0.46],
    pondLeft: [0.365, 0.37, 0.455, 0.45],
    mist: [0.38, 0.27, 0.99, 0.43],
    shelter: 0.44,
  },
  tent: {
    focus: [0.52, 0.54],
    portraitFocus: [0.5, 0.54],
    light: [0.205, 0.562],
    pond: [0.84, 0.25, 0.99, 0.38],
    mist: [0.68, 0.14, 0.99, 0.33],
    shelter: 0.65,
  },
  dock: {
    focus: [0.5, 0.5],
    portraitFocus: [0.5, 0.52],
    light: [0.277, 0.675],
    farLight: [0.558, 0.445],
    pond: [0.76, 0.52, 0.99, 0.95],
    pondLeft: [0.08, 0.51, 0.18, 0.79],
    mist: [0.15, 0.25, 0.95, 0.46],
  },
  shore: {
    focus: [0.61, 0.47],
    portraitFocus: [0.55, 0.49],
    mist: [0.1, 0.08, 0.9, 0.26],
  },
  bank: {
    focus: [0.71, 0.52],
    portraitFocus: [0.7, 0.54],
    pond: [0.26, 0.48, 0.66, 0.68],
    mist: [0.24, 0.2, 0.95, 0.42],
  },
  pilot: {
    focus: [0.38, 0.42],
    portraitFocus: [0.44, 0.48],
    light: [0.635, 0.83],
    pond: [0.84, 0.42, 0.99, 0.95],
    mist: [0.44, 0.14, 0.96, 0.36],
  },
  supper: {
    focus: [0.46, 0.53],
    portraitFocus: [0.46, 0.53],
    light: [0.473, 0.63],
    steam: [0.414, 0.59],
    pond: [0.87, 0.61, 0.99, 0.95],
    mist: [0.62, 0.18, 0.99, 0.42],
    shelter: 0.59,
  },
  car: {
    focus: [0.605, 0.59],
    portraitFocus: [0.58, 0.58],
    light: [0.64, 0.57],
  },
  aerial: { focus: [0.5, 0.5], portraitFocus: [0.5, 0.5] },
};

const clamp = (x, a, b) => Math.min(b, Math.max(x, a));
const images = {};
const pending = {};

function load(name) {
  if (pending[name]) return pending[name];
  const img = (images[name] = new Image());
  img.decoding = "async";
  img.src = urls[name];
  pending[name] = img.decode().catch(() => {
    if (img.complete && img.naturalWidth) return;
    throw new Error("decode failed: " + name);
  });
  return pending[name];
}

export const preload = load("home").then(() => {
  const rest = Object.keys(urls).filter((k) => k !== "home");
  const warm = (idx) => {
    if (idx >= rest.length) return;
    load(rest[idx])
      .catch(() => {})
      .finally(() => {
        const next = () => warm(idx + 1);
        if (typeof requestIdleCallback === "function")
          requestIdleCallback(next, { timeout: 600 });
        else setTimeout(next, 40);
      });
  };
  warm(0);
});

export function ensureScene(name) {
  return load(name);
}

function softSpot() {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d"),
    r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  r.addColorStop(0, "#fffffff0");
  r.addColorStop(0.45, "#ffffff65");
  r.addColorStop(1, "#ffffff00");
  g.fillStyle = r;
  g.fillRect(0, 0, 96, 96);
  return c;
}

export class Camera {
  constructor(canvas) {
    this.c = canvas;
    this.g = canvas.getContext("2d", { alpha: false });
    this.exposure = 0;
    this.spot = softSpot();
    this.splashes = [];
    this.key = "home";
    this.fx = 0.5;
    this.fy = 0.5;
    this.zoom = 1;
    this.beam = [0.5, 0.5];
    this.fade = 0;
    this.rain = Array.from({ length: 460 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    this.nearRain = Array.from({ length: 72 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    this.resize();
  }
  resize() {
    const scale = Math.min(
      1.6,
      devicePixelRatio || 1,
      2250 / Math.max(innerWidth, innerHeight),
    );
    if (
      this.w === Math.round(innerWidth * scale) &&
      this.h === Math.round(innerHeight * scale)
    )
      return;
    if (
      this.w &&
      this.w < this.h !== innerWidth < innerHeight &&
      this.zoom === 1.065
    ) {
      const sc = scenes[this.key];
      [this.fx, this.fy] =
        innerWidth < innerHeight ? sc.portraitFocus : sc.focus;
    }
    this.w = this.c.width = Math.round(innerWidth * scale);
    this.h = this.c.height = Math.round(innerHeight * scale);
    this.g.imageSmoothingEnabled = true;
    this.g.imageSmoothingQuality = "high";
    this.layout();
  }
  layout() {
    const im = images[this.key],
      ratio = im?.naturalWidth / im?.naturalHeight || 16 / 9;
    this.iw = Math.max(this.w, this.h * ratio) * this.zoom;
    this.ih = this.iw / ratio;
    this.ox = clamp(this.w / 2 - this.iw * this.fx, this.w - this.iw, 0);
    this.oy = clamp(this.h / 2 - this.ih * this.fy, this.h - this.ih, 0);
  }
  set(key, animate = true) {
    ensureScene(key).then(() => {
      if (this.key === key) this.layout();
    });
    if (this.key !== key && animate) {
      this.prev = document.createElement("canvas");
      this.prev.width = this.w;
      this.prev.height = this.h;
      this.prev.getContext("2d").drawImage(this.c, 0, 0);
      this.fade = performance.now();
    }
    this.splashes = [];
    this.key = key;
    const sc = scenes[key];
    const portrait = innerWidth < innerHeight;
    [this.fx, this.fy] =
      portrait && sc.portraitFocus ? sc.portraitFocus : sc.focus;
    this.zoom = 1.065;
    this.beam = [0.5, 0.5];
    this.layout();
  }
  pan(dx, dy) {
    this.fx = clamp(
      (this.w / 2 - this.ox - (dx * this.w) / innerWidth) / this.iw,
      0,
      1,
    );
    this.fy = clamp(
      (this.h / 2 - this.oy - (dy * this.h) / innerHeight) / this.ih,
      0,
      1,
    );
    this.layout();
  }
  screen(x, y) {
    return [(x * this.iw + this.ox) / this.w, (y * this.ih + this.oy) / this.h];
  }
  local(u, v) {
    return [(u * this.w - this.ox) / this.iw, (v * this.h - this.oy) / this.ih];
  }

  meter(u, v) {
    const img = images[this.key];
    if (!img?.naturalWidth) return;
    const [x, y] = this.local(u, v);
    const probe = document.createElement("canvas");
    probe.width = probe.height = 10;
    const ctx = probe.getContext("2d");
    ctx.drawImage(
      img,
      clamp(x - 0.032, 0, 0.936) * img.naturalWidth,
      clamp(y - 0.032, 0, 0.936) * img.naturalHeight,
      0.064 * img.naturalWidth,
      0.064 * img.naturalHeight,
      0,
      0,
      10,
      10,
    );
    const d = ctx.getImageData(0, 0, 10, 10).data;
    let yAvg = 0;
    for (let i = 0; i < d.length; i += 4)
      yAvg += (0.213 * d[i] + 0.715 * d[i + 1] + 0.072 * d[i + 2]) / 100;
    this.exposure =
      Math.round(
        clamp(Math.log2(92 / Math.max(1, yAvg)) * 0.65, -0.8, 0.8) * 10,
      ) / 10;
  }
  touchWater(u, v) {
    if (this.key !== "dock") return;
    if (v < 0.465 || v > 0.95 || u < 0.07 || u > 0.98) return;
    if (u < 0.735 && (u > 0.18 || v > 0.79)) return;
    this.splashes.push({
      x: u * 1672,
      y: v * 940,
      start: performance.now() / 1000,
    });
    if (this.splashes.length > 6) this.splashes.shift();
  }

  wipe(x, y) {
    if (y < 0.65)
      this.clearSpot = [x * 1672, y * 940, performance.now() / 1000];
  }
  windshield(g, t) {
    g.save();
    g.beginPath();
    g.moveTo(45, 30);
    g.lineTo(920, 75);
    g.lineTo(940, 242);
    g.lineTo(1370, 250);
    g.lineTo(1420, 115);
    g.lineTo(1660, 110);
    g.lineTo(1590, 640);
    g.lineTo(135, 620);
    g.closePath();
    g.clip();
    if (this.clearSpot) {
      const [x, y, start] = this.clearSpot;
      if (t - start > 9) this.clearSpot = null;
      else {
        g.beginPath();
        g.rect(0, 0, 1672, 940);
        g.moveTo(x + 180, y);
        g.ellipse(x, y, 180, 102, -0.18, 0, Math.PI * 2);
        g.clip("evenodd");
      }
    }
    g.fillStyle = "#cfdde21c";
    g.fillRect(0, 0, 1672, 700);
    for (const [u, v, r] of this.rain.slice(0, 44)) {
      const phase = (v + t * (0.052 + 0.055 * r)) % 1,
        x = 1672 * u + 4 * Math.sin(phase * 21 + v),
        y = phase * 680;
      g.strokeStyle = "#cbe1e659";
      g.lineWidth = 1 + r;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 3, y - 19, x - 2, y - 60 * r);
      g.stroke();
      g.fillStyle = "#0b191d8a";
      g.beginPath();
      g.ellipse(x, y, 1.9 + r, 3 + 3 * r, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#f5ffffc4";
      g.fillRect(x - 1, y + 1, 1.7, 2);
    }
    g.restore();
  }
  drawDock(g, t) {
    g.save();
    g.globalCompositeOperation = "screen";
    // Reflected light is broken by the joints of the wet boards.
    for (let i = 0; i < 58; i++) {
      const v = i / 58,
        x = 931 + 2 * Math.sin(i * 37 + t),
        y = 496 + v * 246;
      const l = (4 + v * 18) * (1 + 0.5 * Math.sin(i * 11.5 + t * 1.8));
      g.globalAlpha =
        (0.13 + 0.09 * Math.sin(t * 7.8) + 0.05 * Math.cos(t * 13.7 + i)) *
        (1 - v * 0.76);
      g.fillStyle = "#ffa650";
      g.fillRect(x - l, y, 2 * l, 1.6);
    }
    g.globalAlpha = 1;
    for (const [x, y, period] of [
      [337, 162, 3.9],
      [512, 205, 5.8],
      [193, 282, 4.5],
      [427, 151, 6.2],
      [560, 193, 3.3],
    ]) {
      const k = (t + x * 0.021) % period;
      const top = y + Math.max(0, k - 0.8) ** 2 * 1130;
      if (top > 940) continue;
      const len = k < 0.8 ? 3 + k * 4 : 7 + (k - 0.8) * 31;
      g.fillStyle = "#c4e2e97a";
      g.beginPath();
      g.ellipse(x, top, 1.45, len / 2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffffae";
      g.fillRect(x - 1, top + len / 2 - 1, 1.8, 1.5);
    }
    this.splashes = this.splashes.filter((s) => t - s.start < 1.8);
    for (const { x, y, start } of this.splashes) {
      for (let n = 0; n < 4; n++) {
        const age = (t - start - n * 0.12) / 1.4;
        if (age <= 0 || age >= 1) continue;
        const rx = (9 + age ** 0.72 * 78) * (y / 940);
        g.strokeStyle = "rgba(194,228,245," + 0.55 * (1 - age) ** 2 + ")";
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.restore();
  }
  drawRipples(g, t, rect, count, offset) {
    const [a, b, c, d] = rect;
    for (let j = 0; j < count; j++) {
      const [u, v, r] = this.rain[(j + offset) % this.rain.length],
        s = (t * (0.68 + r * 0.92) + j * 0.37) % 1;
      const cx = 1672 * (a + u * (c - a)),
        cy = 940 * (b + v * (d - b)),
        rx = s * (5.5 + v * 21),
        ry = s * (0.85 + v * 3.8),
        alpha = 0.27 * (1 - s) * Math.min(1, s * 5);
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.strokeStyle = "rgba(206,234,240," + alpha.toFixed(3) + ")";
      g.lineWidth = 0.85;
      g.stroke();
      if (s > 0.28 && s < 0.82) {
        g.beginPath();
        g.ellipse(cx, cy, rx * 0.54, ry * 0.54, 0, 0, Math.PI * 2);
        g.strokeStyle = "rgba(218,240,245," + (alpha * 0.45).toFixed(3) + ")";
        g.stroke();
      }
    }
  }
  drawLanternGlow(g, t, pos, radius, intensity = 1) {
    const x = pos[0] * 1672,
      y = pos[1] * 940;
    const flicker =
      0.21 + 0.042 * Math.sin(t * 7.8) + 0.028 * Math.cos(t * 13.7);
    g.globalCompositeOperation = "screen";
    const glow = g.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(
      0,
      "rgba(255,186,92," + (flicker * intensity).toFixed(3) + ")",
    );
    glow.addColorStop(
      0.42,
      "rgba(255,156,64," + (flicker * 0.42 * intensity).toFixed(3) + ")",
    );
    glow.addColorStop(1, "#ffb45500");
    g.fillStyle = glow;
    g.fillRect(x - radius - 1, y - radius - 1, radius * 2 + 2, radius * 2 + 2);
  }
  draw(t, lit, dusk, drone) {
    const { g, w, h, iw, ih, ox, oy, key } = this,
      im = images[key];
    if (!im?.naturalWidth) return;
    g.drawImage(im, ox, oy, iw, ih);
    const { light, farLight, steam, pond, pondLeft, mist, shelter } =
      scenes[key];
    const dt = Math.max(0, Math.min(0.1, t - (this.gradeTime ?? t)));
    this.gradeTime = t;
    this.twilight =
      (this.twilight ?? 0) +
      (dusk - (this.twilight ?? 0)) * (1 - Math.exp(-dt * 1.45));
    dusk = this.twilight;
    if (dusk > 0.001) {
      const grade = g.createLinearGradient(0, 0, 0, h);
      grade.addColorStop(0, "rgba(7,20,45," + dusk * 1.25 + ")");
      grade.addColorStop(
        1,
        "rgba(0,11,23," + dusk * (key === "inside" ? 0.48 : 0.94) + ")",
      );
      g.fillStyle = grade;
      g.fillRect(0, 0, w, h);
    }
    if (drone) {
      below(g, this.lakeTime, drone, this);
      this.sonar(t, drone);
    } else {
      g.save();
      g.translate(ox, oy);
      g.scale(iw / 1672, ih / 940);
      if (key === "cabin") {
        this.windshield(g, t);
        if (this.doodle) {
          g.save();
          g.translate(885, 400);
          g.rotate(-0.11);
          const sketch = new Path2D(
            this.doodle === "heart"
              ? "M0 66 Q-107 -4 -59 -38 Q-28 -60 0 -24 Q31 -71 62 -39 Q105 -2 0 66"
              : "M-105 40 L-45 -18 L-18 0 L29 -60 L100 40 M13 -39 l15 8 12 -12",
          );
          g.lineJoin = g.lineCap = "round";
          g.strokeStyle = "#e4f2f354";
          g.lineWidth = 12;
          g.stroke(sketch);
          g.strokeStyle = "#081b2463";
          g.lineWidth = 9;
          g.stroke(sketch);
          g.restore();
        }
      }
      if (mist) {
        const [mx1, my1, mx2, my2] = mist;
        g.globalCompositeOperation = "screen";
        for (let j = 0; j < 7; j++) {
          const p = (t * 0.018 + j * 0.147) % 1;
          const cx = 1672 * (mx1 + p * (mx2 - mx1));
          const cy =
            940 * (my1 + ((j * 0.37) % 1) * (my2 - my1)) +
            Math.sin(t * 0.35 + j * 1.9) * 14;
          const rw = 210 + (j % 3) * 75;
          const rh = 44 + (j % 2) * 18;
          g.globalAlpha = 0.036 * Math.sin(p * Math.PI);
          g.drawImage(this.spot, cx - rw, cy - rh, rw * 2, rh * 2);
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = "source-over";
      }
      if (key === "dock") {
        if (this.disturbed) wake(g, this.lakeTime);
        this.drawDock(g, t);
      }
      if (pond) this.drawRipples(g, t, pond, key === "home" ? 23 : 72, 0);
      if (pondLeft) this.drawRipples(g, t, pondLeft, 28, 120);
      if (steam) {
        g.globalCompositeOperation = "screen";
        for (let j = 0; j < 22; j++) {
          const s = (j * 0.077 + t * 0.31) % 1;
          const radius = 15 + s * 58;
          g.globalAlpha = 0.058 * Math.sin(s * Math.PI);
          g.drawImage(
            this.spot,
            steam[0] * 1672 +
              Math.sin(j * 43 + s * 4) * 47 +
              Math.sin(3 * s + t) * 23 -
              radius,
            steam[1] * 940 - 149 * s - radius,
            2 * radius,
            2 * radius,
          );
        }
        g.globalAlpha = 1;
      }
      if (light) this.drawLanternGlow(g, t, light, 132, 1);
      if (farLight) this.drawLanternGlow(g, t, farLight, 54, 0.72);
      g.restore();

      g.save();
      const covered = (x, y, near) => {
        const a = (x * w - ox) / iw,
          b = (y * h - oy) / ih;
        if (key === "inside")
          return (
            b > 0.69 ||
            a < 0.31 ||
            a > 0.8 ||
            b < 0.42 - 1.45 * (0.8 - a) ||
            b < 0.4 - 1.4 * (a - 0.31)
          );
        if (key === "shallow" && a < 0.6) return true;
        if (key === "tea" && b > 0.52) return true;
        if (key === "car" || key === "cabin") return true;
        if (key === "home" && (b > 0.55 || (b < 0.23 && a < 0.55))) return true;
        if (key === "supper" && b > 0.64) return true;
        if (key === "tent" && b > 0.51) return true;
        if (key === "shore" && near && a > 0.17 && a < 0.88) return true;
        return shelter && a < shelter + (near ? 0.04 : 0);
      };
      g.strokeStyle = "#dfecf425";
      g.lineWidth = 0.8;
      g.beginPath();
      for (const [u, v, r] of this.rain) {
        let y = (v + t * (0.52 + 0.58 * r)) % 1,
          x = (u + 1 - y * 0.034) % 1;
        if (covered(x, y, false)) continue;
        g.moveTo(w * x, h * y);
        g.lineTo(w * x + 1.4, h * y - h * (0.006 + 0.016 * r));
      }
      g.stroke();

      g.strokeStyle = "#e6f2f818";
      g.lineWidth = 1.45;
      g.beginPath();
      for (const [u, v, r] of this.nearRain) {
        let y = (v + t * (0.98 + 0.72 * r)) % 1,
          x = (u + 1 - y * 0.045) % 1;
        if (covered(x, y, true)) continue;
        g.moveTo(w * x, h * y);
        g.lineTo(w * x + 2.3, h * y - h * (0.014 + 0.024 * r));
      }
      g.stroke();
      g.restore();

      if (lit) {
        let [u, v] = this.beam;
        const r = g.createRadialGradient(
          u * w,
          v * h,
          0,
          u * w,
          v * h,
          Math.min(w, h) * 0.47,
        );
        r.addColorStop(0, "#fff2bb52");
        r.addColorStop(0.42, "#fffdcb17");
        r.addColorStop(0.7, "#00121c50");
        r.addColorStop(1, "#020912a8");
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      }
    }
    if (this.exposure) {
      g.save();
      if (this.exposure > 0) {
        g.globalCompositeOperation = "screen";
        g.globalAlpha = 2 ** this.exposure - 1;
        g.drawImage(this.c, 0, 0);
      } else {
        g.globalAlpha = 1 - 2 ** this.exposure;
        g.fillStyle = "#000";
        g.fillRect(0, 0, w, h);
      }
      g.restore();
    }
    if (this.prev) {
      const p = clamp((performance.now() - this.fade) / 420, 0, 1);
      const opacity = (1 - p) * (1 - p);
      if (opacity > 0.01) {
        g.globalAlpha = opacity;
        g.drawImage(this.prev, 0, 0, w, h);
        g.globalAlpha = 1;
      } else this.prev = null;
    }
  }
  sonar(t, [tx, ty, stage]) {
    const { g, iw, ih, ox, oy, w, h } = this;
    g.save();
    g.translate(ox, oy);
    g.scale(iw / 1600, ih / 900);
    g.strokeStyle = "#a9fff859";
    g.lineWidth = 1.3;
    if (stage !== 9) {
      g.fillStyle = "#00283288";
      g.fillRect(0, 0, 1600, 900);
      for (let row = 0; row < 7; row++)
        for (let col = 0; col < 10; col++) {
          if (col === 5 || row === 4) continue;
          let x = 385 + col * 83,
            y = 198 + row * 63;
          g.save();
          g.translate(x, y);
          g.rotate(-0.14);
          g.globalAlpha = 0.33 + 0.32 * Math.cos(t * 2 + row * 0.36);
          g.strokeRect(-31, -18, 62, 36);
          g.beginPath();
          g.moveTo(-31, -18);
          g.lineTo(-22, 0);
          g.lineTo(22, 0);
          g.lineTo(31, -18);
          g.moveTo(-31, 18);
          g.lineTo(-22, 0);
          g.moveTo(31, 18);
          g.lineTo(22, 0);
          g.stroke();
          g.restore();
        }
    }
    g.translate(tx * 1600, ty * 900);
    for (let j = 0; j < 4; j++) {
      let k = (t * 0.42 + j * 0.25) % 1;
      g.strokeStyle = "rgba(173,255,231," + (1 - k) + ")";
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(0, 0, 130 * k, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
    const [a, b] = this.screen(tx, ty);
    let dx = (a - 0.5) * w,
      dy = (b - 0.5) * h;
    const scale = Math.max(
      1,
      Math.abs(dx) / (0.38 * w),
      Math.abs(dy) / (0.27 * h),
    );
    if (Math.hypot(dx, dy) > 0.04 * Math.min(w, h)) {
      g.save();
      g.translate(w / 2 + dx / scale, h / 2 + dy / scale);
      g.rotate(Math.atan2(dy, dx));
      g.fillStyle = "#fcedb8";
      g.beginPath();
      g.moveTo(11, 0);
      g.lineTo(-8, -8);
      g.lineTo(-4, 0);
      g.lineTo(-8, 8);
      g.fill();
      g.restore();
    }
  }
}
