import inside from "./inside.png";
import cabin from "./cabin.png";
import trail from "./trail.png";
import shallow from "./shallow.png";
import tea from "./tea.png";
import { below, wake, drawLakeSurface } from "./water.js";
import home from "./home.png";
import shore from "./shore.png";
import dock from "./dock.png";
import car from "./car.png";
import tent from "./tent.png";
import aerial from "./aerial.png";
import pilot from "./pilot.png";
import bank from "./bank.png";
import supper from "./supper.png";
import oldpier from "./oldpier.png";
import road from "./road.png";
import steps from "./steps.png";
import woods from "./woods.png";
import dock_back from "./dock_back.png";
import dock_night from "./dock_night.png";
import oldpier_back from "./oldpier_back.png";
import road_back from "./road_back.png";
import road_night from "./road_night.png";
import woods_back from "./woods_back.png";
import overlook from "./overlook.png";
import pavilion from "./pavilion.png";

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
  oldpier,
  road,
  steps,
  woods,
  dock_back,
  dock_night,
  oldpier_back,
  road_back,
  road_night,
  woods_back,
  overlook,
  pavilion,
};
const scenes = {
  inside: {
    focus: [0.5, 0.5],
    portraitFocus: [0.398, 0.55],
    light: [0.355, 0.7],
    pond: [0.725, 0.48, 0.79, 0.65],
    indoor: true,
    wetZones: [[0.68, 0.5, 0.82, 0.72, "ground"]],
  },
  cabin: {
    focus: [0.5, 0.5],
    portraitFocus: [0.6, 0.48],
    farLight: [0.9, 0.47],
    indoor: true,
    cabinGlow: [0.46, 0.82],
    wetZones: [[0.14, 0.34, 0.86, 0.62, "glass"]],
  },
  trail: {
    focus: [0.5, 0.5],
    portraitFocus: [0.36, 0.54],
    mist: [0.21, 0.28, 0.82, 0.55],
    lakeside: true,
    skyBand: [0.0, 0.34],
    wetZones: [[0.2, 0.62, 0.84, 0.96, "ground"]],
  },
  shallow: {
    focus: [0.5, 0.5],
    portraitFocus: [0.42, 0.48],
    pond: [0.81, 0.46, 0.99, 0.91],
    farLight: [0.654, 0.397],
    lakeside: true,
    skyBand: [0.0, 0.3],
    water: {
      horizonY: 0.39,
      nearY: 0.98,
      shallow: true,
      boat: [0.652, 0.758],
      polys: [
        [
          [0.55, 0.39],
          [1.0, 0.39],
          [1.0, 0.99],
          [0.45, 0.99],
          [0.49, 0.86],
          [0.56, 0.72],
          [0.6, 0.56],
          [0.56, 0.44],
        ],
      ],
      reflections: [
        {
          x: 0.654,
          y0: 0.435,
          y1: 0.59,
          color: "255,190,104",
          width: 11,
          power: 0.78,
        },
      ],
    },
    wetZones: [
      [0.45, 0.62, 0.98, 0.96, "ground"],
      [0.12, 0.68, 0.55, 0.95, "fabric"],
    ],
  },
  tea: {
    focus: [0.5, 0.5],
    portraitFocus: [0.34, 0.47],
    light: [0.875, 0.59],
    steam: [0.53, 0.806],
    shelter: 0.7,
    skyBand: [0.0, 0.36],
    drips: [
      [1260, 140, 3.8],
      [1480, 165, 4.9],
    ],
    wetZones: [[0.72, 0.56, 0.98, 0.92, "ground"]],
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
    skyBand: [0.0, 0.34],
    water: {
      horizonY: 0.352,
      nearY: 0.52,
      polys: [
        [
          [0.58, 0.352],
          [1.0, 0.352],
          [1.0, 0.48],
          [0.76, 0.52],
          [0.58, 0.49],
        ],
        [
          [0.39, 0.352],
          [0.465, 0.352],
          [0.465, 0.48],
          [0.39, 0.48],
        ],
      ],
    },
    drips: [
      [755, 196, 4.2],
      [845, 212, 5.4],
      [920, 224, 3.6],
    ],
    wetZones: [
      [0.48, 0.66, 0.96, 0.95, "ground"],
      [0.08, 0.36, 0.38, 0.62, "fabric"],
    ],
  },
  tent: {
    focus: [0.52, 0.54],
    portraitFocus: [0.5, 0.54],
    light: [0.205, 0.562],
    pond: [0.84, 0.25, 0.99, 0.38],
    mist: [0.68, 0.14, 0.99, 0.33],
    shelter: 0.65,
    skyBand: [0.0, 0.28],
    water: {
      horizonY: 0.225,
      nearY: 0.43,
      polys: [
        [
          [0.74, 0.225],
          [1.0, 0.225],
          [1.0, 0.43],
          [0.82, 0.4],
          [0.75, 0.32],
        ],
      ],
    },
    drips: [
      [1090, 210, 4.1],
      [1220, 235, 5.3],
    ],
    wetZones: [
      [0.08, 0.62, 0.92, 0.95, "ground"],
      [0.14, 0.24, 0.66, 0.58, "fabric"],
    ],
  },
  dock: {
    focus: [0.5, 0.5],
    portraitFocus: [0.5, 0.52],
    nightKey: "dock_night",
    light: [0.277, 0.675],
    farLight: [0.558, 0.445],
    pond: [0.76, 0.52, 0.99, 0.95],
    pondLeft: [0.08, 0.51, 0.18, 0.79],
    mist: [0.15, 0.25, 0.95, 0.46],
    lakeside: true,
    skyBand: [0.0, 0.36],
    water: {
      horizonY: 0.425,
      nearY: 0.99,
      deep: true,
      polys: [
        [
          [0.0, 0.425],
          [1.0, 0.425],
          [1.0, 0.99],
          [0.78, 0.99],
          [0.575, 0.51],
          [0.435, 0.51],
          [0.21, 0.99],
          [0.0, 0.99],
        ],
      ],
      reflections: [
        {
          x: 0.59,
          y0: 0.46,
          y1: 0.64,
          color: "255,182,92",
          width: 15,
          power: 0.64,
        },
      ],
    },
    wetZones: [[0.18, 0.56, 0.76, 0.96, "wood"]],
  },
  shore: {
    focus: [0.61, 0.47],
    portraitFocus: [0.55, 0.49],
    mist: [0.1, 0.08, 0.9, 0.26],
    lakeside: true,
    skyBand: [0.0, 0.24],
    water: {
      horizonY: 0.255,
      nearY: 0.62,
      polys: [
        [
          [0.0, 0.255],
          [0.27, 0.255],
          [0.22, 0.39],
          [0.0, 0.42],
        ],
        [
          [0.77, 0.255],
          [1.0, 0.255],
          [1.0, 0.62],
          [0.85, 0.58],
          [0.79, 0.4],
        ],
      ],
    },
    wetZones: [
      [0.06, 0.62, 0.94, 0.96, "ground"],
      [0.44, 0.42, 0.72, 0.72, "fabric"],
    ],
  },
  bank: {
    focus: [0.71, 0.52],
    portraitFocus: [0.7, 0.54],
    pond: [0.26, 0.48, 0.66, 0.68],
    mist: [0.24, 0.2, 0.95, 0.42],
    lakeside: true,
    skyBand: [0.0, 0.32],
    water: {
      horizonY: 0.445,
      nearY: 0.85,
      deep: true,
      polys: [
        [
          [0.18, 0.445],
          [1.0, 0.445],
          [1.0, 0.85],
          [0.75, 0.79],
          [0.745, 0.485],
          [0.675, 0.485],
          [0.675, 0.72],
          [0.42, 0.66],
          [0.22, 0.58],
        ],
      ],
    },
    wetZones: [[0.1, 0.66, 0.92, 0.96, "ground"]],
  },
  pilot: {
    focus: [0.38, 0.42],
    portraitFocus: [0.44, 0.48],
    light: [0.635, 0.83],
    pond: [0.84, 0.42, 0.99, 0.95],
    mist: [0.44, 0.14, 0.96, 0.36],
    lakeside: true,
    skyBand: [0.0, 0.28],
    water: {
      horizonY: 0.38,
      nearY: 0.98,
      deep: true,
      polys: [
        [
          [0.835, 0.38],
          [1.0, 0.38],
          [1.0, 0.99],
          [0.835, 0.99],
        ],
        [
          [0.46, 0.38],
          [0.835, 0.38],
          [0.835, 0.5],
          [0.61, 0.5],
          [0.46, 0.47],
        ],
      ],
      reflections: [
        {
          x: 0.845,
          y0: 0.72,
          y1: 0.94,
          color: "255,188,98",
          width: 20,
          power: 0.4,
        },
      ],
    },
    wetZones: [[0.14, 0.66, 0.88, 0.96, "ground"]],
  },
  supper: {
    focus: [0.46, 0.53],
    portraitFocus: [0.46, 0.53],
    light: [0.473, 0.63],
    steam: [0.414, 0.59],
    pond: [0.87, 0.61, 0.99, 0.95],
    mist: [0.62, 0.18, 0.99, 0.42],
    shelter: 0.59,
    skyBand: [0.0, 0.32],
    water: {
      horizonY: 0.44,
      nearY: 0.98,
      polys: [
        [
          [0.76, 0.44],
          [1.0, 0.44],
          [1.0, 0.99],
          [0.68, 0.99],
          [0.81, 0.75],
          [0.87, 0.6],
          [0.76, 0.54],
        ],
      ],
    },
    drips: [
      [990, 178, 3.7],
      [1110, 198, 4.9],
    ],
    wetZones: [
      [0.52, 0.68, 0.96, 0.96, "ground"],
      [0.06, 0.35, 0.34, 0.64, "fabric"],
    ],
  },
  car: {
    focus: [0.605, 0.59],
    portraitFocus: [0.58, 0.58],
    light: [0.64, 0.57],
    roadGlow: [0.1, 0.58, 420],
    skyBand: [0.0, 0.34],
    wetZones: [
      [0.04, 0.66, 0.92, 0.96, "ground"],
      [0.5, 0.42, 0.96, 0.72, "metal"],
    ],
  },
  oldpier: {
    focus: [0.5, 0.52],
    portraitFocus: [0.47, 0.52],
    pond: [0.6, 0.44, 0.99, 0.95],
    pondLeft: [0.02, 0.44, 0.36, 0.95],
    mist: [0.08, 0.14, 0.94, 0.42],
    lakeside: true,
    skyBand: [0.0, 0.34],
    water: {
      horizonY: 0.415,
      nearY: 0.99,
      deep: true,
      polys: [
        [
          [0.0, 0.415],
          [1.0, 0.415],
          [1.0, 0.99],
          [0.89, 0.99],
          [0.575, 0.505],
          [0.435, 0.505],
          [0.11, 0.99],
          [0.0, 0.99],
        ],
      ],
    },
    wetZones: [[0.14, 0.52, 0.86, 0.96, "wood"]],
  },
  road: {
    focus: [0.5, 0.52],
    portraitFocus: [0.48, 0.52],
    nightKey: "road_night",
    farLight: [0.415, 0.39],
    pond: [0.02, 0.54, 0.34, 0.74],
    mist: [0.06, 0.14, 0.56, 0.44],
    lakeside: true,
    skyBand: [0.0, 0.36],
    water: {
      horizonY: 0.53,
      nearY: 0.76,
      deep: true,
      polys: [
        [
          [0.0, 0.53],
          [0.35, 0.53],
          [0.33, 0.64],
          [0.0, 0.76],
        ],
      ],
    },
    wetZones: [[0.12, 0.56, 0.84, 0.98, "ground"]],
  },
  steps: {
    focus: [0.5, 0.54],
    portraitFocus: [0.48, 0.54],
    mist: [0.44, 0.08, 0.78, 0.32],
    skyBand: [0.0, 0.26],
    water: {
      horizonY: 0.27,
      nearY: 0.38,
      polys: [
        [
          [0.59, 0.27],
          [0.68, 0.27],
          [0.66, 0.38],
          [0.6, 0.38],
        ],
      ],
    },
    drips: [
      [340, 145, 4.3],
      [1180, 165, 5.1],
      [1420, 190, 3.8],
    ],
    wetZones: [[0.18, 0.56, 0.82, 0.98, "ground"]],
  },
  woods: {
    focus: [0.5, 0.52],
    portraitFocus: [0.5, 0.52],
    mist: [0.22, 0.12, 0.82, 0.54],
    skyBand: [0.0, 0.24],
    drips: [
      [420, 130, 4.4],
      [980, 155, 5.3],
      [1310, 175, 3.9],
    ],
    wetZones: [[0.26, 0.58, 0.74, 0.98, "ground"]],
  },
  dock_back: {
    focus: [0.54, 0.52],
    portraitFocus: [0.56, 0.52],
    light: [0.68, 0.56],
    farLight: [0.41, 0.64],
    pond: [0.02, 0.48, 0.38, 0.96],
    mist: [0.04, 0.18, 0.52, 0.44],
    lakeside: true,
    skyBand: [0.0, 0.34],
    water: {
      horizonY: 0.46,
      nearY: 0.96,
      deep: true,
      polys: [
        [
          [0.0, 0.46],
          [0.36, 0.46],
          [0.38, 0.96],
          [0.0, 0.96],
        ],
      ],
    },
    wetZones: [[0.38, 0.62, 0.88, 0.96, "wood"]],
  },
  oldpier_back: {
    focus: [0.5, 0.52],
    portraitFocus: [0.5, 0.52],
    pond: [0.02, 0.44, 0.28, 0.95],
    pondLeft: [0.76, 0.56, 0.98, 0.95],
    mist: [0.06, 0.12, 0.72, 0.38],
    lakeside: true,
    skyBand: [0.0, 0.32],
    water: {
      horizonY: 0.42,
      nearY: 0.96,
      deep: true,
      polys: [
        [
          [0.0, 0.42],
          [0.24, 0.42],
          [0.28, 0.96],
          [0.0, 0.96],
        ],
        [
          [0.74, 0.58],
          [1.0, 0.58],
          [1.0, 0.96],
          [0.78, 0.96],
        ],
      ],
    },
    wetZones: [[0.26, 0.54, 0.76, 0.96, "wood"]],
  },
  road_back: {
    focus: [0.5, 0.52],
    portraitFocus: [0.52, 0.52],
    farLight: [0.51, 0.42],
    pond: [0.64, 0.52, 0.98, 0.74],
    mist: [0.46, 0.14, 0.96, 0.44],
    lakeside: true,
    skyBand: [0.0, 0.34],
    water: {
      horizonY: 0.51,
      nearY: 0.78,
      deep: true,
      polys: [
        [
          [0.64, 0.51],
          [1.0, 0.51],
          [1.0, 0.78],
          [0.72, 0.68],
          [0.64, 0.58],
        ],
      ],
    },
    wetZones: [[0.18, 0.54, 0.84, 0.98, "ground"]],
  },
  woods_back: {
    focus: [0.5, 0.52],
    portraitFocus: [0.5, 0.52],
    mist: [0.24, 0.14, 0.78, 0.5],
    skyBand: [0.0, 0.28],
    drips: [
      [380, 140, 4.1],
      [960, 160, 5.0],
      [1340, 175, 3.8],
    ],
    wetZones: [[0.26, 0.58, 0.74, 0.98, "ground"]],
  },
  overlook: {
    focus: [0.52, 0.48],
    portraitFocus: [0.54, 0.48],
    farLight: [0.462, 0.556],
    pond: [0.48, 0.34, 0.99, 0.72],
    mist: [0.08, 0.16, 0.96, 0.44],
    lakeside: true,
    skyBand: [0.0, 0.32],
    water: {
      horizonY: 0.34,
      nearY: 0.74,
      deep: true,
      polys: [
        [
          [0.44, 0.34],
          [1.0, 0.34],
          [1.0, 0.74],
          [0.82, 0.74],
          [0.52, 0.59],
          [0.44, 0.48],
        ],
      ],
    },
    wetZones: [[0.06, 0.62, 0.88, 0.98, "ground"]],
  },
  pavilion: {
    focus: [0.52, 0.5],
    portraitFocus: [0.54, 0.5],
    pond: [0.46, 0.48, 0.82, 0.62],
    mist: [0.44, 0.24, 0.94, 0.46],
    shelter: 0.38,
    skyBand: [0.22, 0.44],
    water: {
      horizonY: 0.47,
      nearY: 0.63,
      polys: [
        [
          [0.44, 0.47],
          [0.84, 0.47],
          [0.84, 0.63],
          [0.44, 0.63],
        ],
      ],
    },
    drips: [
      [540, 260, 3.6],
      [790, 245, 4.4],
      [1040, 228, 3.9],
      [1290, 212, 4.8],
    ],
    wetZones: [[0.18, 0.68, 0.86, 0.98, "ground"]],
  },
  dock_night: { focus: [0.5, 0.5], portraitFocus: [0.5, 0.52] },
  road_night: { focus: [0.5, 0.52], portraitFocus: [0.48, 0.52] },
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
    this.beamTarget = [0.5, 0.5];
    this.focusGoal = null;
    this.fade = 0;
    this.walkDir = 0;
    this.phase = 0;
    this.storm = 0;
    this.wetness = 0.32;
    this.gust = 0;
    this.flash = 0;
    this.phoneGlow = 0;
    this.flashSeq = null;
    this.nextLightning = 0;
    this.onThunder = null;
    this.rain = Array.from({ length: 640 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    this.nearRain = Array.from({ length: 128 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    this.resize();
  }
  triggerLightning(strength = 0.85, t = performance.now() / 1000) {
    const s = clamp(strength, 0.35, 1);
    this.flashSeq = { start: t, strength: s };
    if (this.onThunder) {
      const delay = 1.15 + (1 - s) * 1.4 + Math.random() * 0.9;
      this.onThunder(delay, s);
    }
  }
  updateLightning(t, drone) {
    if (drone) {
      this.flash = 0;
      return;
    }
    if (this.storm > 0.72) {
      if (!this.nextLightning)
        this.nextLightning = t + (this.storm > 1.45 ? 9 : 18) + Math.random() * 10;
      else if (t >= this.nextLightning) {
        const s =
          this.storm > 1.45
            ? 0.68 + Math.random() * 0.32
            : 0.42 + Math.random() * 0.28;
        this.triggerLightning(s, t);
        this.nextLightning =
          t + (this.storm > 1.45 ? 14 + Math.random() * 14 : 26 + Math.random() * 18);
      }
    } else {
      this.nextLightning = 0;
    }
    if (!this.flashSeq) {
      this.flash = 0;
      return;
    }
    const age = t - this.flashSeq.start;
    if (age < 0 || age > 0.52) {
      this.flash = 0;
      this.flashSeq = null;
      return;
    }
    // Natural double-pulse sheet lightning envelope (non-strobing, soft decay)
    const p1 = Math.exp(-((age - 0.045) ** 2) / 0.0014);
    const p2 = 0.72 * Math.exp(-((age - 0.165) ** 2) / 0.0045);
    const tail = 0.34 * Math.exp(-Math.max(0, age - 0.17) * 8.5);
    this.flash = clamp((Math.max(p1, p2) + tail) * this.flashSeq.strength, 0, 1);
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
  set(key, animate = true, walkDir = 0) {
    ensureScene(key).then(() => {
      if (this.key === key) this.layout();
    });
    if (this.key !== key && animate) {
      this.prev = document.createElement("canvas");
      this.prev.width = this.w;
      this.prev.height = this.h;
      this.prev.getContext("2d").drawImage(this.c, 0, 0);
      this.fade = performance.now();
      this.walkDir = walkDir;
    } else {
      this.walkDir = 0;
    }
    this.splashes = [];
    this.key = key;
    const sc = scenes[key];
    const portrait = innerWidth < innerHeight;
    [this.fx, this.fy] =
      portrait && sc.portraitFocus ? sc.portraitFocus : sc.focus;
    this.zoom = 1.065;
    this.focusGoal = null;
    this.beam = [0.5, 0.5];
    this.beamTarget = [0.5, 0.5];
    if (sc.nightKey) ensureScene(sc.nightKey).catch(() => {});
    this.layout();
  }
  aimBeam(u, v, instant = false) {
    const nu = clamp(u, 0, 1);
    const nv = clamp(v, 0, 1);
    this.beamTarget = [nu, nv];
    if (instant) this.beam = [nu, nv];
  }
  resetView() {
    const sc = scenes[this.key];
    if (!sc) return;
    const portrait = innerWidth < innerHeight;
    const [fx, fy] =
      portrait && sc.portraitFocus ? sc.portraitFocus : sc.focus;
    this.focusGoal = { fx, fy, zoom: 1.065 };
  }
  focusOn(fx, fy, zoom = 1.22) {
    this.focusGoal = { fx: clamp(fx, 0, 1), fy: clamp(fy, 0, 1), zoom: clamp(zoom, 1, 3) };
  }
  clearFocus() {
    this.focusGoal = null;
  }
  pan(dx, dy) {
    this.focusGoal = null;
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
  pointInPoly(u, v, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0],
        yi = poly[i][1];
      const xj = poly[j][0],
        yj = poly[j][1];
      const hit =
        yi > v !== yj > v && u < ((xj - xi) * (v - yi)) / (yj - yi + 1e-9) + xi;
      if (hit) inside = !inside;
    }
    return inside;
  }
  touchWater(u, v) {
    const sc = scenes[this.key];
    let hit = false;
    if (this.key === "dock") {
      hit =
        v >= 0.44 &&
        v <= 0.96 &&
        u >= 0.03 &&
        u <= 0.99 &&
        !(u < 0.76 && u > 0.2 && v > 0.51);
    } else if (
      sc?.water?.polys?.length &&
      [
        "shallow",
        "bank",
        "pilot",
        "supper",
        "oldpier",
        "road",
        "dock_back",
        "oldpier_back",
        "road_back",
      ].includes(this.key)
    ) {
      hit = sc.water.polys.some((poly) => this.pointInPoly(u, v, poly));
    }
    if (!hit) return null;
    const hY = sc?.water?.horizonY ?? 0.42;
    const nY = sc?.water?.nearY ?? 0.98;
    const depth = clamp((v - hY) / Math.max(0.05, nY - hY), 0.12, 1);
    this.splashes.push({
      x: u * 1672,
      y: v * 940,
      depth,
      start: performance.now() / 1000,
    });
    if (this.splashes.length > 8) this.splashes.shift();
    return { u, v, depth, shallow: Boolean(sc?.water?.shallow) };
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
    // Soft-feathered condensation layer with natural gradual re-fogging after wipe
    const fw = 418,
      fh = 175;
    if (!this.fogBuf) {
      this.fogBuf = document.createElement("canvas");
      this.fogBuf.width = fw;
      this.fogBuf.height = fh;
    }
    const fg = this.fogBuf.getContext("2d");
    fg.clearRect(0, 0, fw, fh);
    const mistAlpha = clamp(0.095 + this.wetness * 0.085, 0.08, 0.22);
    fg.globalCompositeOperation = "source-over";
    fg.fillStyle = "rgba(207,221,226," + mistAlpha.toFixed(3) + ")";
    fg.fillRect(0, 0, fw, fh);
    let clearInfo = null;
    if (this.clearSpot) {
      const [x, y, start] = this.clearSpot;
      const age = t - start;
      if (age > 10.5) this.clearSpot = null;
      else {
        const raw = 1 - clamp((age - 1.8) / 8.7, 0, 1);
        const smooth = raw * raw * (3 - 2 * raw);
        clearInfo = { x, y, smooth };
        const rx = (145 + smooth * 65) * (fw / 1672);
        const ry = (84 + smooth * 36) * (fh / 700);
        const cx = x * (fw / 1672);
        const cy = y * (fh / 700);
        fg.save();
        fg.globalCompositeOperation = "destination-out";
        fg.translate(cx, cy);
        fg.rotate(-0.18);
        fg.scale(1, ry / Math.max(1, rx));
        const cg = fg.createRadialGradient(0, 0, rx * 0.18, 0, 0, rx);
        cg.addColorStop(0, "rgba(0,0,0," + (0.94 * smooth).toFixed(3) + ")");
        cg.addColorStop(0.58, "rgba(0,0,0," + (0.62 * smooth).toFixed(3) + ")");
        cg.addColorStop(1, "rgba(0,0,0,0)");
        fg.fillStyle = cg;
        fg.beginPath();
        fg.arc(0, 0, rx, 0, Math.PI * 2);
        fg.fill();
        fg.restore();
      }
    }
    g.drawImage(this.fogBuf, 0, 0, 1672, 700);
    const dropCount = Math.round(38 + this.storm * 34);
    const speedScale = 1 + this.storm * 0.55;
    for (const [u, v, r] of this.rain.slice(0, dropCount)) {
      const phase = (v + t * (0.052 + 0.055 * r) * speedScale) % 1,
        x =
          1672 * u +
          (4 + this.gust * 8) * Math.sin(phase * 21 + v) -
          phase * this.gust * 26,
        y = phase * 680;
      const inClear =
        clearInfo &&
        ((x - clearInfo.x) / 170) ** 2 + ((y - clearInfo.y) / 96) ** 2 < 1
          ? 1 - clearInfo.smooth * 0.45
          : 1;
      g.save();
      g.globalAlpha = inClear;
      g.strokeStyle = "#cbe1e659";
      g.lineWidth = 1 + r * (1 + this.storm * 0.25);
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
      g.restore();
    }
    g.restore();
  }
  drawDrips(g, t, points) {
    const rate = 1 + this.storm * 0.78;
    for (const [x, y, period] of points) {
      const p = period / rate;
      const k = (t + x * 0.021) % p;
      const top = y + Math.max(0, k - 0.55) ** 2 * 1130;
      if (top > 940) continue;
      const len = k < 0.55 ? 3 + k * 5 : 7 + (k - 0.55) * 32;
      g.fillStyle = "#c4e2e97a";
      g.beginPath();
      g.ellipse(x, top, 1.45, len / 2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffffae";
      g.fillRect(x - 1, top + len / 2 - 1, 1.8, 1.5);
    }
  }
  drawDock(g, t) {
    g.save();
    g.globalCompositeOperation = "screen";
    const nightBoost = 1 + this.phase * 0.36;
    const wetBoost = 0.8 + this.wetness * 0.45;
    // Reflected light is broken by the joints of the wet boards.
    for (let i = 0; i < 58; i++) {
      const v = i / 58,
        x = 931 + (2 + this.gust * 2.5) * Math.sin(i * 37 + t * (1 + this.storm * 0.4)),
        y = 496 + v * 246;
      const l = (4 + v * 18) * (1 + 0.5 * Math.sin(i * 11.5 + t * 1.8));
      g.globalAlpha = clamp(
        (0.13 + 0.09 * Math.sin(t * 7.8) + 0.05 * Math.cos(t * 13.7 + i)) *
          (1 - v * 0.76) *
          nightBoost *
          wetBoost,
        0,
        0.72,
      );
      g.fillStyle = "#ffa650";
      g.fillRect(x - l, y, 2 * l, 1.6);
    }
    g.globalAlpha = 1;
    this.drawDrips(g, t, [
      [337, 162, 3.9],
      [512, 205, 5.8],
      [193, 282, 4.5],
      [427, 151, 6.2],
      [560, 193, 3.3],
    ]);
    g.restore();
  }
  drawWaterSplashes(g, t) {
    if (!this.splashes.length) return;
    this.splashes = this.splashes.filter((s) => t - s.start < 2.1);
    if (!this.splashes.length) return;
    g.save();
    g.globalCompositeOperation = "screen";
    const flashBoost = 1 + this.flash * 0.45;
    for (const { x, y, depth = 0.65, start } of this.splashes) {
      const p0 = (t - start) / 0.36;
      if (p0 > 0 && p0 < 1) {
        // Fine physical crown droplets right after water impact
        const lift = Math.sin(p0 * Math.PI) * (9 + depth * 12);
        const dropA = 0.45 * (1 - p0) * flashBoost;
        g.fillStyle = "rgba(214,238,248," + clamp(dropA, 0, 0.75).toFixed(3) + ")";
        for (let d = -2; d <= 2; d++) {
          const dx = d * (4.5 + p0 * 9) * (0.65 + depth * 0.4);
          const dy = -lift * (1 - Math.abs(d) * 0.18);
          g.beginPath();
          g.arc(x + dx, y + dy, 1.15 + (1 - p0) * 0.9, 0, Math.PI * 2);
          g.fill();
        }
      }
      for (let n = 0; n < 4; n++) {
        const age = (t - start - n * 0.13) / 1.55;
        if (age <= 0 || age >= 1) continue;
        const rx = (8 + age ** 0.72 * (56 + depth * 44)) * (0.6 + 0.4 * (y / 940));
        const alpha = clamp(0.54 * (1 - age) ** 2 * flashBoost, 0, 0.8);
        g.strokeStyle = "rgba(194,228,245," + alpha.toFixed(3) + ")";
        g.lineWidth = 1.45 - n * 0.18;
        g.beginPath();
        g.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.restore();
  }
  drawRipples(g, t, rect, count, offset) {
    const [a, b, c, d] = rect;
    const total = Math.round(count * (0.85 + this.storm * 0.58));
    const spd = 1 + this.storm * 0.42;
    const lightTint = this.flash > 0.08 ? "226,244,255," : "206,234,240,";
    for (let j = 0; j < total; j++) {
      const [u, v, r] = this.rain[(j + offset) % this.rain.length],
        s = (t * (0.68 + r * 0.92) * spd + j * 0.37) % 1;
      const cx = 1672 * (a + u * (c - a)),
        cy = 940 * (b + v * (d - b)),
        rx = s * (5.5 + v * 21) * (1 + this.storm * 0.18),
        ry = s * (0.85 + v * 3.8) * (1 + this.storm * 0.18),
        alpha =
          (0.24 + this.storm * 0.08 + this.flash * 0.24) *
          (1 - s) *
          Math.min(1, s * 5);
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.strokeStyle = "rgba(" + lightTint + alpha.toFixed(3) + ")";
      g.lineWidth = 0.85 + this.storm * 0.2;
      g.stroke();
      if (s > 0.28 && s < 0.82) {
        g.beginPath();
        g.ellipse(cx, cy, rx * 0.54, ry * 0.54, 0, 0, Math.PI * 2);
        g.strokeStyle =
          "rgba(218,240,245," + (alpha * 0.45).toFixed(3) + ")";
        g.stroke();
      }
    }
  }
  drawWetness(g, t, sc) {
    if (!sc.wetZones || this.wetness < 0.18) return;
    const wet = clamp((this.wetness - 0.18) / 0.82, 0, 1);
    const hasWarm = Boolean(sc.light || sc.farLight);
    const nightDim = 1 - clamp(this.phase / 3.8, 0, 0.68);
    g.save();
    g.globalCompositeOperation = "screen";
    for (const [x1, y1, x2, y2, kind] of sc.wetZones) {
      const rx = x1 * 1672,
        ry = y1 * 940,
        rw = (x2 - x1) * 1672,
        rh = (y2 - y1) * 940;
      const cx = rx + rw * 0.5,
        cy = ry + rh * 0.5;
      if (kind === "ground" || kind === "wood" || kind === "metal") {
        // Soft radial damp sheen (zero hard edges)
        const rad = Math.max(rw, rh) * 0.5;
        const a =
          (kind === "wood" ? 0.055 : 0.036) *
          wet *
          (nightDim + this.flash * 0.85);
        if (a > 0.004) {
          g.save();
          g.translate(cx, cy);
          g.scale(rw / (2 * rad), rh / (2 * rad));
          const grad = g.createRadialGradient(0, 0, 0, 0, 0, rad);
          grad.addColorStop(
            0,
            hasWarm && this.phase > 1.2
              ? "rgba(255,200,132," + a.toFixed(3) + ")"
              : "rgba(182,218,232," + a.toFixed(3) + ")",
          );
          grad.addColorStop(0.55, "rgba(164,204,220," + (a * 0.35).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(164,204,220,0)");
          g.fillStyle = grad;
          g.beginPath();
          g.arc(0, 0, rad, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }

        // Wet-surface rain micro-splashes during moderate & heavy rain
        if (this.storm > 0.45 && !sc.indoor) {
          const splashN = Math.round((kind === "wood" ? 16 : 12) * this.storm);
          for (let i = 0; i < splashN; i++) {
            const [u, v, r] = this.rain[(i * 7 + 41) % this.rain.length];
            const s = (t * (1.65 + r * 1.4) + i * 0.29) % 1;
            if (s > 0.42) continue;
            const p = s / 0.42;
            const sx = rx + u * rw;
            const sy = ry + v * rh;
            const lift = Math.sin(p * Math.PI) * (4.5 + r * 5.5);
            const alpha =
              (0.18 + this.flash * 0.32) * (1 - p) * wet * (0.45 + 0.55 * nightDim);
            g.strokeStyle = "rgba(210,236,246," + alpha.toFixed(3) + ")";
            g.lineWidth = 0.9;
            g.beginPath();
            g.moveTo(sx - 2.2 * p, sy);
            g.lineTo(sx - 4.5 * p, sy - lift);
            g.moveTo(sx + 2.2 * p, sy);
            g.lineTo(sx + 4.5 * p, sy - lift);
            g.stroke();
          }
        }
      } else if (kind === "fabric") {
        // Subtle damp specular highlight on wet tent canvas / raincoats
        const rad = Math.min(rw, rh) * 0.48;
        const a = (0.032 * nightDim + this.flash * 0.12) * wet;
        if (a > 0.004) {
          const rim = g.createRadialGradient(cx, cy - rh * 0.1, 4, cx, cy, rad);
          rim.addColorStop(0, "rgba(196,226,238," + a.toFixed(3) + ")");
          rim.addColorStop(1, "rgba(196,226,238,0)");
          g.fillStyle = rim;
          g.beginPath();
          g.arc(cx, cy, rad, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    g.restore();
  }
  drawLanternGlow(g, t, pos, radius, intensity = 1) {
    const x = pos[0] * 1672,
      y = pos[1] * 940;
    const nightScale = 1 + this.phase * 0.46;
    const gustShake = 1 + this.gust * 0.35;
    const flicker =
      0.21 +
      (0.042 * Math.sin(t * 7.8) + 0.028 * Math.cos(t * 13.7)) * gustShake;
    const r = radius * (1 + this.phase * 0.38);
    g.save();
    g.globalCompositeOperation = "screen";
    // Wide warm camp spill at dusk/night
    if (this.phase > 0.35) {
      const spillR = r * 2.15;
      const spill = g.createRadialGradient(x, y, 0, x, y, spillR);
      const sa = clamp(0.16 * (this.phase / 3) * intensity, 0, 0.28);
      spill.addColorStop(0, "rgba(255,172,78," + sa.toFixed(3) + ")");
      spill.addColorStop(0.5, "rgba(232,128,44," + (sa * 0.38).toFixed(3) + ")");
      spill.addColorStop(1, "rgba(232,128,44,0)");
      g.fillStyle = spill;
      g.fillRect(x - spillR, y - spillR, spillR * 2, spillR * 2);
    }
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    const coreA = clamp(flicker * intensity * nightScale, 0, 0.64);
    glow.addColorStop(0, "rgba(255,212,132," + coreA.toFixed(3) + ")");
    glow.addColorStop(0.36, "rgba(255,168,72," + (coreA * 0.56).toFixed(3) + ")");
    glow.addColorStop(1, "#ffb45500");
    g.fillStyle = glow;
    g.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2);
    g.restore();
  }
  drawHeadlights(g, t, sc) {
    const power = clamp(0.14 + this.phase * 0.22, 0.12, 0.78);
    if (sc.roadGlow && this.phase > 0.25) {
      g.save();
      g.globalCompositeOperation = "screen";
      const [gx, gy, rad] = sc.roadGlow;
      const cx = gx * 1672,
        cy = gy * 940;
      const r = rad * (1 + this.phase * 0.22);
      const wash = g.createRadialGradient(cx, cy, 12, cx, cy, r);
      wash.addColorStop(0, "rgba(255,244,214," + (0.24 * power).toFixed(3) + ")");
      wash.addColorStop(0.48, "rgba(214,232,238," + (0.1 * power).toFixed(3) + ")");
      wash.addColorStop(1, "rgba(180,210,224,0)");
      g.fillStyle = wash;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    if (sc.cabinGlow && this.phase > 0.4) {
      g.save();
      g.globalCompositeOperation = "screen";
      const [gx, gy] = sc.cabinGlow;
      const cx = gx * 1672,
        cy = gy * 940,
        r = 310 + this.phase * 60;
      const dash = g.createRadialGradient(cx, cy, 8, cx, cy, r);
      const da = clamp(0.16 * (this.phase / 3), 0, 0.18);
      dash.addColorStop(0, "rgba(255,190,118," + da.toFixed(3) + ")");
      dash.addColorStop(1, "rgba(255,170,90,0)");
      g.fillStyle = dash;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
      // Soft exterior headlight wash visible through windshield
      const wash = g.createRadialGradient(780, 450, 20, 780, 450, 520);
      wash.addColorStop(0, "rgba(212,232,238," + (0.09 * power).toFixed(3) + ")");
      wash.addColorStop(1, "rgba(180,210,224,0)");
      g.fillStyle = wash;
      g.beginPath();
      g.arc(780, 450, 520, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }
  drawGrade(g, w, h, sc, nightBlend = 0) {
    const p = this.phase;
    const damp = 1 - nightBlend * 0.62;
    const stormDark = this.storm * (sc.indoor ? 0.035 : 0.075) * damp;
    const flashLift = this.flash * (sc.indoor ? 0.16 : 0.48);
    const duskPeak = clamp(1 - Math.abs(p - 1), 0, 1);
    const night = clamp((p - 0.6) / 1.4, 0, 1) * damp;
    const deep = clamp((p - 1.8) / 1.2, 0, 1) * damp;

    // 1. Multiply shadow crush for authentic, crisp cinema night tones (preserves detail)
    const multA = clamp(
      (night * (sc.indoor ? 0.26 : 0.54) +
        deep * (sc.indoor ? 0.12 : 0.24) +
        stormDark) *
        (1 - flashLift * 0.72),
      0,
      0.82,
    );
    if (multA > 0.005) {
      g.save();
      g.globalCompositeOperation = "multiply";
      const mg = g.createLinearGradient(0, 0, 0, h);
      mg.addColorStop(0, "rgba(16,38,72," + clamp(multA * 1.12, 0, 0.88).toFixed(3) + ")");
      mg.addColorStop(
        0.55,
        "rgba(14,34,58," + clamp(multA * 0.94, 0, 0.82).toFixed(3) + ")",
      );
      mg.addColorStop(
        1,
        "rgba(10,24,40," +
          clamp(multA * (sc.indoor ? 0.68 : 0.98), 0, 0.84).toFixed(3) +
          ")",
      );
      g.fillStyle = mg;
      g.fillRect(0, 0, w, h);
      g.restore();
    }

    // 2. Restrained deep ink-blue atmospheric veil (keeps contrast crisp, never milky)
    const veilA = clamp(
      (p * (sc.indoor ? 0.055 : 0.105) + deep * (sc.indoor ? 0.035 : 0.08) + stormDark * 0.3) *
        (1 - flashLift * 0.65),
      0,
      0.42,
    );
    if (veilA > 0.005) {
      const vg = g.createLinearGradient(0, 0, 0, h);
      vg.addColorStop(0, "rgba(4,14,34," + clamp(veilA * 1.15, 0, 0.48).toFixed(3) + ")");
      vg.addColorStop(1, "rgba(1,9,18," + clamp(veilA * (sc.indoor ? 0.5 : 0.88), 0, 0.38).toFixed(3) + ")");
      g.fillStyle = vg;
      g.fillRect(0, 0, w, h);
    }

    // 3. Warm amber-copper horizon glow peaking at 黄昏 (phase ~ 1)
    if (duskPeak > 0.02 && !sc.indoor && sc.skyBand) {
      g.save();
      g.globalCompositeOperation = "screen";
      const yTop = sc.skyBand[0] * h;
      const yBot = (sc.skyBand[1] + 0.18) * h;
      const dg = g.createLinearGradient(0, yTop, 0, yBot);
      const da = duskPeak * (0.2 - this.storm * 0.045);
      dg.addColorStop(0, "rgba(196,104,68,0)");
      dg.addColorStop(0.55, "rgba(232,138,76," + clamp(da, 0, 0.22).toFixed(3) + ")");
      dg.addColorStop(1, "rgba(218,124,66,0)");
      g.fillStyle = dg;
      g.fillRect(0, yTop, w, yBot - yTop);
      g.restore();
    }

    // 4. Deep-night lakeside isolation vignette (creeping unease even when nothing happens)
    if (night > 0.05) {
      const vigStrength =
        (night * 0.24 + deep * (sc.lakeside ? 0.36 : 0.22)) *
        (sc.indoor ? 0.42 : 1) *
        (1 - flashLift * 0.6);
      if (vigStrength > 0.01) {
        const rg = g.createRadialGradient(
          w * 0.5,
          h * 0.48,
          Math.min(w, h) * (sc.lakeside ? 0.24 : 0.3),
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.78,
        );
        rg.addColorStop(0, "rgba(0,6,14,0)");
        rg.addColorStop(1, "rgba(1,6,14," + clamp(vigStrength, 0, 0.72).toFixed(3) + ")");
        g.fillStyle = rg;
        g.fillRect(0, 0, w, h);
      }
    }
  }
  drawLightning(g, w, h, sc) {
    if (this.flash <= 0.01) return;
    g.save();
    g.globalCompositeOperation = "screen";
    const strength = this.flash * (sc.indoor ? 0.26 : 0.68);
    const lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, "rgba(212,234,255," + clamp(strength, 0, 0.72).toFixed(3) + ")");
    lg.addColorStop(
      0.45,
      "rgba(182,216,246," + clamp(strength * 0.52, 0, 0.42).toFixed(3) + ")",
    );
    lg.addColorStop(1, "rgba(150,192,226," + clamp(strength * 0.16, 0, 0.18).toFixed(3) + ")");
    g.fillStyle = lg;
    g.fillRect(0, 0, w, h);
    g.restore();
  }
  drawFlashlight(g, w, h, im, ox = this.ox, oy = this.oy) {
    const [u, v] = this.beam;
    const bx = u * w,
      by = v * h;
    const rad = Math.min(w, h) * (0.36 + 0.09 * (1 - clamp(this.phase / 3, 0, 1)));

    // 1. Reveal crisp underlying scene photo inside the soft flashlight cone at night
    if (im?.naturalWidth && this.phase > 0.35) {
      const size = Math.ceil(rad * 2);
      if (!this.beamBuf) this.beamBuf = document.createElement("canvas");
      if (this.beamBuf.width !== size || this.beamBuf.height !== size) {
        this.beamBuf.width = this.beamBuf.height = size;
      }
      const bg = this.beamBuf.getContext("2d");
      bg.clearRect(0, 0, size, size);
      bg.globalCompositeOperation = "source-over";
      bg.drawImage(im, ox - (bx - rad), oy - (by - rad), this.iw, this.ih);
      bg.globalCompositeOperation = "destination-in";
      const mask = bg.createRadialGradient(rad, rad, 0, rad, rad, rad);
      mask.addColorStop(0, "rgba(255,255,255,0.92)");
      mask.addColorStop(0.42, "rgba(255,255,255,0.52)");
      mask.addColorStop(0.78, "rgba(255,255,255,0.12)");
      mask.addColorStop(1, "rgba(255,255,255,0)");
      bg.fillStyle = mask;
      bg.fillRect(0, 0, size, size);
      bg.globalCompositeOperation = "source-over";
      g.save();
      g.globalAlpha = clamp(0.42 + (this.phase / 3) * 0.45, 0.35, 0.88);
      g.drawImage(this.beamBuf, bx - rad, by - rad);
      g.restore();
    }

    // 2. Subtle warm-white tungsten hotspot (no hard geometric wedge)
    g.save();
    g.globalCompositeOperation = "screen";
    const hot = g.createRadialGradient(bx, by, 0, bx, by, rad * 0.95);
    const hotA = clamp(0.18 + this.phase * 0.06, 0.16, 0.36);
    hot.addColorStop(0, "rgba(255,244,202," + hotA.toFixed(3) + ")");
    hot.addColorStop(0.4, "rgba(255,236,184," + (hotA * 0.36).toFixed(3) + ")");
    hot.addColorStop(1, "rgba(255,236,184,0)");
    g.fillStyle = hot;
    g.beginPath();
    g.arc(bx, by, rad * 0.95, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 3. Peripheral darkness ring (adapts to night depth)
    const outer = g.createRadialGradient(bx, by, rad * 0.45, bx, by, Math.max(w, h) * 0.78);
    const edgeA = clamp(0.52 + this.phase * 0.08, 0.5, 0.76);
    outer.addColorStop(0, "rgba(0,12,20,0)");
    outer.addColorStop(0.45, "rgba(0,12,20," + (edgeA * 0.34).toFixed(3) + ")");
    outer.addColorStop(1, "rgba(1,6,12," + edgeA.toFixed(3) + ")");
    g.fillStyle = outer;
    g.fillRect(0, 0, w, h);
  }
  drawPhoneGlow(g, w, h) {
    if (this.phoneGlow <= 0.01) return;
    const nightBoost = 0.28 + clamp(this.phase / 3, 0, 1) * 0.72;
    const strength = this.phoneGlow * nightBoost;
    const portrait = w < h;
    const cx = portrait ? w * 0.5 : w * 0.78;
    const cy = portrait ? h * 0.56 : h * 0.58;
    const rad = Math.min(w, h) * (portrait ? 0.85 : 0.72);
    g.save();
    g.globalCompositeOperation = "screen";
    const glow = g.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
    glow.addColorStop(0, "rgba(176,222,250," + clamp(0.3 * strength, 0, 0.38).toFixed(3) + ")");
    glow.addColorStop(0.42, "rgba(138,196,232," + clamp(0.14 * strength, 0, 0.2).toFixed(3) + ")");
    glow.addColorStop(1, "rgba(110,168,210,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    g.restore();
  }
  draw(t, lit, dusk, drone, env = null) {
    const { g, w, h, key } = this,
      im = images[key];
    if (!im?.naturalWidth) return;
    const sc = scenes[key];
    const { light, farLight, steam, pond, pondLeft, mist, shelter, drips } = sc;
    const dt = Math.max(0, Math.min(0.1, t - (this.gradeTime ?? t)));
    this.gradeTime = t;
    if (this.focusGoal && !drone) {
      const f = 1 - Math.exp(-dt * 5.2);
      this.fx += (this.focusGoal.fx - this.fx) * f;
      this.fy += (this.focusGoal.fy - this.fy) * f;
      this.zoom += (this.focusGoal.zoom - this.zoom) * f;
      if (
        Math.abs(this.focusGoal.fx - this.fx) < 0.0005 &&
        Math.abs(this.focusGoal.fy - this.fy) < 0.0005 &&
        Math.abs(this.focusGoal.zoom - this.zoom) < 0.002
      ) {
        this.fx = this.focusGoal.fx;
        this.fy = this.focusGoal.fy;
        this.zoom = this.focusGoal.zoom;
        this.focusGoal = null;
      }
      this.layout();
    }
    const { iw, ih, ox, oy } = this;
    // Smooth flashlight beam damping for organic handheld motion
    const bf = 1 - Math.exp(-dt * 14);
    this.beam[0] += (this.beamTarget[0] - this.beam[0]) * bf;
    this.beam[1] += (this.beamTarget[1] - this.beam[1]) * bf;
    // Ultra-subtle cinema handheld breathing drift (strictly disabled in viewfinder/drone/steady)
    let bxDrift = 0,
      byDrift = 0;
    if (!drone && !env?.steady && !this.focusGoal) {
      const maxX = Math.max(0, Math.min(3.2, -ox, iw - w + ox));
      const maxY = Math.max(0, Math.min(2.4, -oy, ih - h + oy));
      const amp = env?.cinemaView ? 1.15 : 0.72;
      bxDrift = Math.sin(t * 0.43 + 0.6) * maxX * 0.55 * amp;
      byDrift = Math.cos(t * 0.31) * maxY * 0.55 * amp;
    }
    const rox = ox + bxDrift,
      roy = oy + byDrift;
    g.drawImage(im, rox, roy, iw, ih);
    const targetPhase = env ? env.phase : clamp(dusk * 6.1, 0, 3);
    const targetStorm = env ? env.storm : 0;
    const targetPhone = env?.phoneGlow ?? 0;
    const targetWet = clamp(0.28 + targetStorm * 0.36 + targetPhase * 0.04, 0.25, 1);
    const k = 1 - Math.exp(-dt * 1.65);
    this.phase += (targetPhase - this.phase) * k;
    this.storm += (targetStorm - this.storm) * k;
    this.phoneGlow += (targetPhone - this.phoneGlow) * (1 - Math.exp(-dt * 5.2));
    this.wetness += (targetWet - this.wetness) * (1 - Math.exp(-dt * 0.65));
    this.twilight = this.phase / 6;
    this.gust = clamp(
      (0.48 +
        0.34 * Math.sin(t * 0.41) * Math.cos(t * 0.19 + 1.1) +
        0.18 * Math.sin(t * 1.13 + 0.4)) *
        (0.16 + 0.42 * this.storm),
      0,
      1,
    );
    this.updateLightning(t, drone);

    let nightBlend = 0;
    if (!drone && sc.nightKey && this.phase > 1.05) {
      ensureScene(sc.nightKey);
      const nim = images[sc.nightKey];
      if (nim?.naturalWidth) {
        nightBlend = clamp((this.phase - 1.05) / 1.55, 0, 1);
        g.save();
        g.globalAlpha = nightBlend;
        g.drawImage(nim, rox, roy, iw, ih);
        g.restore();
      }
    }
    this.nightBlend = nightBlend;

    if (drone) {
      if (this.phase > 0.02) this.drawGrade(g, w, h, sc, 0);
      below(g, this.lakeTime, drone, this, {
        phase: this.phase,
        storm: this.storm,
        flash: this.flash,
      });
      this.sonar(t, drone);
    } else {
      // Base atmospheric day-night grading first so world lights carve out darkness
      this.drawGrade(g, w, h, sc, nightBlend);

      g.save();
      g.translate(rox, roy);
      g.scale(iw / 1672, ih / 940);
      if (sc.water) {
        drawLakeSurface(g, t, sc.water, {
          phase: this.phase,
          storm: this.storm,
          gust: this.gust,
          flash: this.flash,
          disturbed: this.disturbed,
        });
      }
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
        const mistSpeed = 0.018 + this.gust * 0.032;
        const mistAlpha =
          (0.036 + this.storm * 0.018 + this.flash * 0.05) *
          (1 - clamp(this.phase / 5.2, 0, 0.45));
        for (let j = 0; j < 7; j++) {
          const p = (t * mistSpeed + j * 0.147) % 1;
          const cx = 1672 * (mx1 + p * (mx2 - mx1));
          const cy =
            940 * (my1 + ((j * 0.37) % 1) * (my2 - my1)) +
            Math.sin(t * 0.35 + j * 1.9) * 14;
          const rw = 210 + (j % 3) * 75;
          const rh = 44 + (j % 2) * 18;
          g.globalAlpha = mistAlpha * Math.sin(p * Math.PI);
          g.drawImage(this.spot, cx - rw, cy - rh, rw * 2, rh * 2);
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = "source-over";
      }
      if (key === "dock") {
        if (this.disturbed)
          wake(g, this.lakeTime, {
            phase: this.phase,
            storm: this.storm,
            flash: this.flash,
          });
        this.drawDock(g, t);
      }
      this.drawWaterSplashes(g, t);
      if (drips) {
        g.save();
        g.globalCompositeOperation = "screen";
        this.drawDrips(g, t, drips);
        g.restore();
      }
      if (pond) this.drawRipples(g, t, pond, key === "home" ? 23 : 72, 0);
      if (pondLeft) this.drawRipples(g, t, pondLeft, 28, 120);
      this.drawWetness(g, t, sc);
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
              this.gust * 28 * s -
              radius,
            steam[1] * 940 - 149 * s - radius,
            2 * radius,
            2 * radius,
          );
        }
        g.globalAlpha = 1;
      }
      this.drawHeadlights(g, t, sc);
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
        if (key === "pavilion" && (b < 0.28 || b > 0.65 || a < 0.38 || a > 0.86)) return true;
        if (key === "shore" && near && a > 0.17 && a < 0.88) return true;
        return shelter && a < shelter + (near ? 0.04 : 0);
      };
      const farCount = Math.round(340 + this.storm * 150);
      const nearCount = Math.round(52 + this.storm * 38);
      const slantFar = 0.034 + this.gust * 0.095 + this.storm * 0.018;
      const slantNear = 0.045 + this.gust * 0.13 + this.storm * 0.025;
      const speedRain = 1 + this.storm * 0.46;
      const farAlpha = clamp(0.14 + this.storm * 0.075 + this.flash * 0.24, 0.12, 0.52);
      const nearAlpha = clamp(0.1 + this.storm * 0.07 + this.flash * 0.2, 0.09, 0.46);
      g.strokeStyle = "rgba(223,236,244," + farAlpha.toFixed(3) + ")";
      g.lineWidth = 0.8 + this.storm * 0.18;
      g.beginPath();
      for (let i = 0; i < farCount; i++) {
        const [u, v, r] = this.rain[i];
        let y = (v + t * (0.52 + 0.58 * r) * speedRain) % 1,
          x = (u + 1 - y * slantFar) % 1;
        if (covered(x, y, false)) continue;
        const len = h * (0.006 + 0.016 * r) * (1 + this.storm * 0.35);
        g.moveTo(w * x, h * y);
        g.lineTo(w * x + len * slantFar * 2.2 + 1.2, h * y - len);
      }
      g.stroke();

      g.strokeStyle = "rgba(230,242,248," + nearAlpha.toFixed(3) + ")";
      g.lineWidth = 1.45 + this.storm * 0.25;
      g.beginPath();
      for (let i = 0; i < nearCount; i++) {
        const [u, v, r] = this.nearRain[i];
        let y = (v + t * (0.98 + 0.72 * r) * speedRain) % 1,
          x = (u + 1 - y * slantNear) % 1;
        if (covered(x, y, true)) continue;
        const len = h * (0.014 + 0.024 * r) * (1 + this.storm * 0.35);
        g.moveTo(w * x, h * y);
        g.lineTo(w * x + len * slantNear * 2.2 + 2.0, h * y - len);
      }
      g.stroke();

      // Subtle warm-white raindrop glints illuminated inside flashlight cone outdoors
      if (lit && !sc.indoor) {
        const bx = this.beam[0] * w;
        const by = this.beam[1] * h;
        const coneR = Math.min(w, h) * 0.34;
        const glintA = clamp(0.18 + this.phase * 0.08 + this.storm * 0.06, 0.16, 0.42);
        g.save();
        g.globalCompositeOperation = "screen";
        g.strokeStyle = "rgba(255,244,212," + glintA.toFixed(3) + ")";
        g.lineWidth = 1.65 + this.storm * 0.25;
        g.beginPath();
        for (let i = 0; i < nearCount; i++) {
          const [u, v, r] = this.nearRain[i];
          const y = (v + t * (0.98 + 0.72 * r) * speedRain) % 1;
          const x = (u + 1 - y * slantNear) % 1;
          if (covered(x, y, true)) continue;
          const px = w * x,
            py = h * y;
          const dist = Math.hypot(px - bx, py - by);
          if (dist > coneR) continue;
          const len = h * (0.015 + 0.025 * r) * (1 + this.storm * 0.32);
          g.moveTo(px, py);
          g.lineTo(px + len * slantNear * 2.2 + 2.0, py - len);
        }
        g.stroke();
        g.restore();
      }
      g.restore();

      this.drawLightning(g, w, h, sc);
      this.drawPhoneGlow(g, w, h);
      if (lit) this.drawFlashlight(g, w, h, im, rox, roy);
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
      const dur = this.walkDir ? 520 : 420;
      const p = clamp((performance.now() - this.fade) / dur, 0, 1);
      const opacity = (1 - p) * (1 - p);
      if (opacity > 0.01) {
        g.save();
        g.globalAlpha = opacity;
        if (this.walkDir) {
          const s = 1 + this.walkDir * p * 0.065;
          const bob = Math.sin(p * Math.PI * 2) * h * 0.006;
          g.translate(w * 0.5, h * 0.5 + bob);
          g.scale(s, s);
          g.drawImage(this.prev, -w * 0.5, -h * 0.5, w, h);
        } else {
          g.drawImage(this.prev, 0, 0, w, h);
        }
        g.restore();
      } else {
        this.prev = null;
        this.walkDir = 0;
      }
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
