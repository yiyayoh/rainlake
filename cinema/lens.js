import home from "./home.png";
import shore from "./shore.png";
import dock from "./dock.png";
import car from "./car.png";
import tent from "./tent.png";
import aerial from "./aerial.png";
import pilot from "./pilot.png";
import bank from "./bank.png";
import supper from "./supper.png";

const urls = { home, shore, dock, car, tent, aerial, pilot, bank, supper };
const scenes = {
  home: {
    focus: [0.34, 0.5],
    light: [0.623, 0.705],
    steam: [0.307, 0.724],
    pond: [0.42, 0.37, 0.74, 0.49],
  },
  tent: {
    focus: [0.52, 0.54],
    light: [0.205, 0.562],
    pond: [0.84, 0.25, 0.99, 0.38],
  },
  dock: {
    focus: [0.5, 0.5],
    light: [0.276, 0.66],
    pond: [0.79, 0.53, 0.99, 0.95],
  },
  shore: { focus: [0.61, 0.47] },
  bank: { focus: [0.71, 0.52], pond: [0.3, 0.49, 0.65, 0.66] },
  pilot: {
    focus: [0.38, 0.42],
    light: [0.635, 0.83],
    pond: [0.84, 0.42, 0.99, 0.95],
  },
  supper: {
    focus: [0.46, 0.53],
    light: [0.473, 0.63],
    steam: [0.414, 0.59],
    pond: [0.89, 0.61, 0.99, 0.95],
  },
  car: { focus: [0.605, 0.59], light: [0.64, 0.57] },
  aerial: { focus: [0.5, 0.5] },
};
const clamp = (x, a, b) => Math.min(b, Math.max(x, a));
const images = {};
function load(name) {
  const img = (images[name] = new Image());
  img.src = urls[name];
  return img.decode();
}
export const preload = Promise.all(Object.keys(urls).map(load));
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
    this.spot = softSpot();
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
    this.resize();
  }
  resize() {
    const scale = Math.min(
      1.6,
      devicePixelRatio,
      2250 / Math.max(innerWidth, innerHeight),
    );
    this.w = this.c.width = Math.round(innerWidth * scale);
    this.h = this.c.height = Math.round(innerHeight * scale);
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
    if (this.key !== key && animate) {
      this.prev = document.createElement("canvas");
      this.prev.width = this.w;
      this.prev.height = this.h;
      this.prev.getContext("2d").drawImage(this.c, 0, 0);
      this.fade = performance.now();
    }
    this.key = key;
    [this.fx, this.fy] = scenes[key].focus;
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
  draw(t, lit, dusk, drone) {
    const { g, w, h, iw, ih, ox, oy, key } = this,
      im = images[key];
    if (!im?.naturalWidth) return;
    g.drawImage(im, ox, oy, iw, ih);
    const { light, steam, pond } = scenes[key];
    if (dusk) {
      g.fillStyle = "rgba(1,14,27," + dusk + ")";
      g.fillRect(0, 0, w, h);
    }
    if (drone) {
      this.sonar(t, drone);
    } else {
      g.save();
      g.translate(ox, oy);
      g.scale(iw / 1672, ih / 940);
      if (pond) {
        const [a, b, c, d] = pond;
        for (let j = 0; j < 75; j++) {
          const [u, v, r] = this.rain[j],
            s = (t * (0.7 + r) + j * 0.37) % 1;
          g.beginPath();
          g.ellipse(
            1672 * (a + u * (c - a)),
            940 * (b + v * (d - b)),
            s * (6 + v * 22),
            s * (0.9 + v * 4),
            0,
            0,
            Math.PI * 2,
          );
          g.strokeStyle = "rgba(206,234,240," + 0.29 * (1 - s) + ")";
          g.stroke();
        }
      }
      if (steam) {
        g.globalCompositeOperation = "screen";
        for (let j = 0; j < 22; j++) {
          const s = (j * 0.077 + t * 0.31) % 1;
          const radius = 15 + s * 58;
          g.globalAlpha = 0.06 * Math.sin(s * Math.PI);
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
      if (light) {
        const x = light[0] * 1672,
          y = light[1] * 940;
        g.globalCompositeOperation = "screen";
        const glow = g.createRadialGradient(x, y, 0, x, y, 118);
        glow.addColorStop(
          0,
          "rgba(255,174,73," +
            (0.23 + 0.05 * Math.sin(t * 9) + 0.035 * Math.cos(t * 15)) +
            ")",
        );
        glow.addColorStop(1, "#ffb45500");
        g.fillStyle = glow;
        g.fillRect(x - 119, y - 119, 238, 238);
      }
      g.restore();
      g.save();
      g.strokeStyle = "#dfecf427";
      g.lineWidth = 0.85;
      g.beginPath();
      for (const [u, v, r] of this.rain) {
        let y = (v + t * (0.55 + 0.62 * r)) % 1,
          x = (u + 1 - y * 0.032) % 1;
        if (
          (key === "home" && x < 0.44) ||
          (key === "supper" && x < 0.59) ||
          (key === "tent" && x < 0.65)
        )
          continue;
        g.moveTo(w * x, h * y);
        g.lineTo(w * x + 1.5, h * y - h * (0.006 + 0.017 * r));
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
    if (this.prev) {
      let opacity = 1 - (performance.now() - this.fade) / 420;
      if (opacity > 0) {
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
