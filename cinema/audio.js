/* V1.3 Spatial Soundscape: stereo left/right panning, near/far distance attenuation,
   indoor/outdoor acoustic muffling, deep-water pressure bed, and material footsteps. */

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const ACOUSTIC_PROFILES = {
  home: {
    label: "天幕营地 · 湿碎石 · 湖水在右后方",
    space: "sheltered",
    surface: "gravel",
    indoor: false,
    rainFreq: 1180,
    rainGain: 0.92,
    lakeL: 0.16,
    lakeR: 0.34,
    lakePan: 0.36,
    lakeDist: 0.62,
    deepWeight: 0.12,
    dropKind: "tarp",
    enclosure: 0.08,
    baseFx: 0.34,
    hearth: { pan: -0.34, level: 0.14 },
  },
  supper: {
    label: "天幕餐桌 · 湿碎石 · 湖水在右侧",
    space: "sheltered",
    surface: "gravel",
    indoor: false,
    rainFreq: 1120,
    rainGain: 0.9,
    lakeL: 0.14,
    lakeR: 0.38,
    lakePan: 0.48,
    lakeDist: 0.54,
    deepWeight: 0.16,
    dropKind: "tarp",
    enclosure: 0.09,
    baseFx: 0.46,
    hearth: { pan: -0.18, level: 0.12 },
  },
  tea: {
    label: "天幕桌边 · 近处滴水 · 远湖微澜",
    space: "sheltered",
    surface: "gravel",
    indoor: false,
    rainFreq: 860,
    rainGain: 0.84,
    lakeL: 0.14,
    lakeR: 0.24,
    lakePan: 0.28,
    lakeDist: 0.72,
    deepWeight: 0.08,
    dropKind: "tarp",
    enclosure: 0.1,
    baseFx: 0.5,
    hearth: { pan: -0.22, level: 0.1 },
  },
  shore: {
    label: "湖岸砾石 · 宽阔水面 · 户外开阔",
    space: "outdoor",
    surface: "gravel",
    indoor: false,
    rainFreq: 2100,
    rainGain: 1.0,
    lakeL: 0.68,
    lakeR: 0.78,
    lakePan: 0.08,
    lakeDist: 0.24,
    deepWeight: 0.42,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.61,
  },
  shallow: {
    label: "浅滩卵石 · 近岸拍水 · 右侧水声",
    space: "outdoor",
    surface: "gravel",
    indoor: false,
    rainFreq: 2260,
    rainGain: 1.02,
    lakeL: 0.36,
    lakeR: 0.94,
    lakePan: 0.56,
    lakeDist: 0.16,
    deepWeight: 0.26,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.5,
  },
  dock: {
    label: "湖畔栈桥 · 湿木板 · 双侧环水",
    space: "outdoor",
    surface: "wood",
    indoor: false,
    rainFreq: 2420,
    rainGain: 1.08,
    lakeL: 0.94,
    lakeR: 0.98,
    lakePan: 0.0,
    lakeDist: 0.1,
    deepWeight: 0.96,
    dropKind: "water",
    enclosure: 0.01,
    baseFx: 0.5,
  },
  bank: {
    label: "湖湾水岸 · 湿石滩 · 深水低频",
    space: "outdoor",
    surface: "gravel",
    indoor: false,
    rainFreq: 2150,
    rainGain: 1.02,
    lakeL: 0.78,
    lakeR: 0.86,
    lakePan: 0.06,
    lakeDist: 0.18,
    deepWeight: 0.76,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.71,
  },
  pilot: {
    label: "栈桥岸边 · 湿木与碎石 · 右侧深湖",
    space: "outdoor",
    surface: "wood",
    indoor: false,
    rainFreq: 2220,
    rainGain: 1.04,
    lakeL: 0.52,
    lakeR: 0.9,
    lakePan: 0.42,
    lakeDist: 0.18,
    deepWeight: 0.72,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.38,
  },
  tent: {
    label: "帐门碎石 · 帆布雨声 · 远岸湖风",
    space: "sheltered",
    surface: "gravel",
    indoor: false,
    rainFreq: 720,
    rainGain: 0.88,
    lakeL: 0.12,
    lakeR: 0.3,
    lakePan: 0.52,
    lakeDist: 0.68,
    deepWeight: 0.12,
    dropKind: "tent",
    enclosure: 0.11,
    baseFx: 0.52,
  },
  inside: {
    label: "帐篷内 · 室内隔声 · 顶棚帆布雨点",
    space: "indoor",
    surface: "tent",
    indoor: true,
    rainFreq: 490,
    rainGain: 0.76,
    lakeL: 0.08,
    lakeR: 0.2,
    lakePan: 0.44,
    lakeDist: 0.82,
    deepWeight: 0.06,
    dropKind: "tent",
    enclosure: 0.22,
    baseFx: 0.5,
  },
  car: {
    label: "碎石车旁 · 金属车顶雨点 · 户外林风",
    space: "outdoor",
    surface: "gravel",
    indoor: false,
    rainFreq: 960,
    rainGain: 0.94,
    lakeL: 0.08,
    lakeR: 0.12,
    lakePan: -0.35,
    lakeDist: 0.86,
    deepWeight: 0.04,
    dropKind: "glass",
    enclosure: 0.04,
    baseFx: 0.605,
  },
  cabin: {
    label: "车厢内 · 密封室内 · 前挡玻璃雨声",
    space: "indoor",
    surface: "cabin",
    indoor: true,
    rainFreq: 350,
    rainGain: 0.68,
    lakeL: 0.04,
    lakeR: 0.06,
    lakePan: 0.0,
    lakeDist: 0.94,
    deepWeight: 0.03,
    dropKind: "glass",
    enclosure: 0.28,
    baseFx: 0.5,
  },
  trail: {
    label: "林间小径 · 潮湿松针 · 树冠沙沙声",
    space: "outdoor",
    surface: "pine",
    indoor: false,
    rainFreq: 1760,
    rainGain: 0.96,
    lakeL: 0.18,
    lakeR: 0.42,
    lakePan: 0.46,
    lakeDist: 0.64,
    deepWeight: 0.14,
    dropKind: "foliage",
    enclosure: 0.03,
    baseFx: 0.5,
  },
  oldpier: {
    label: "废弃码头 · 朽木栈板 · 深水空谷",
    space: "outdoor",
    surface: "wood",
    indoor: false,
    rainFreq: 2380,
    rainGain: 1.06,
    lakeL: 0.96,
    lakeR: 0.96,
    lakePan: 0.0,
    lakeDist: 0.1,
    deepWeight: 0.94,
    dropKind: "water",
    enclosure: 0.01,
    baseFx: 0.5,
  },
  road: {
    label: "环湖公路 · 湿沥青 · 左侧湖湾",
    space: "outdoor",
    surface: "asphalt",
    indoor: false,
    rainFreq: 1960,
    rainGain: 1.0,
    lakeL: 0.64,
    lakeR: 0.18,
    lakePan: -0.58,
    lakeDist: 0.34,
    deepWeight: 0.36,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.5,
  },
  steps: {
    label: "旧石阶 · 湿青石 · 林间山雾",
    space: "outdoor",
    surface: "stone",
    indoor: false,
    rainFreq: 1620,
    rainGain: 0.94,
    lakeL: 0.18,
    lakeR: 0.34,
    lakePan: 0.32,
    lakeDist: 0.68,
    deepWeight: 0.18,
    dropKind: "foliage",
    enclosure: 0.04,
    baseFx: 0.5,
  },
  woods: {
    label: "山林深处 · 泥泞松针 · 浓雾杉林",
    space: "outdoor",
    surface: "pine",
    indoor: false,
    rainFreq: 1520,
    rainGain: 0.92,
    lakeL: 0.1,
    lakeR: 0.14,
    lakePan: 0.2,
    lakeDist: 0.85,
    deepWeight: 0.08,
    dropKind: "foliage",
    enclosure: 0.05,
    baseFx: 0.5,
  },
  dock_back: {
    label: "栈桥回望 · 湿木板 · 营地暖灯在前方",
    space: "outdoor",
    surface: "wood",
    indoor: false,
    alreadyReversed: true,
    rainFreq: 2260,
    rainGain: 1.02,
    lakeL: 0.92,
    lakeR: 0.72,
    lakePan: -0.22,
    lakeDist: 0.14,
    deepWeight: 0.64,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.54,
    hearth: { pan: 0.24, level: 0.08 },
  },
  oldpier_back: {
    label: "废弃码头回望 · 朽木栈板 · 雾林石阶",
    space: "outdoor",
    surface: "wood",
    indoor: false,
    alreadyReversed: true,
    rainFreq: 2180,
    rainGain: 1.0,
    lakeL: 0.82,
    lakeR: 0.78,
    lakePan: -0.08,
    lakeDist: 0.16,
    deepWeight: 0.58,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.5,
  },
  road_back: {
    label: "环湖公路回望 · 湿沥青 · 右侧湖湾",
    space: "outdoor",
    surface: "asphalt",
    indoor: false,
    alreadyReversed: true,
    rainFreq: 1940,
    rainGain: 1.0,
    lakeL: 0.18,
    lakeR: 0.64,
    lakePan: 0.58,
    lakeDist: 0.34,
    deepWeight: 0.36,
    dropKind: "water",
    enclosure: 0.02,
    baseFx: 0.5,
  },
  woods_back: {
    label: "山林回望 · 泥泞松针 · 林口微光",
    space: "outdoor",
    surface: "pine",
    indoor: false,
    alreadyReversed: true,
    rainFreq: 1580,
    rainGain: 0.92,
    lakeL: 0.14,
    lakeR: 0.14,
    lakePan: 0.0,
    lakeDist: 0.78,
    deepWeight: 0.1,
    dropKind: "foliage",
    enclosure: 0.04,
    baseFx: 0.5,
  },
  overlook: {
    label: "山腰观湖台 · 湿石护墙 · 高处山风",
    space: "outdoor",
    surface: "stone",
    indoor: false,
    rainFreq: 2050,
    rainGain: 0.96,
    lakeL: 0.24,
    lakeR: 0.42,
    lakePan: 0.28,
    lakeDist: 0.72,
    deepWeight: 0.32,
    dropKind: "foliage",
    enclosure: 0.01,
    baseFx: 0.52,
  },
  pavilion: {
    label: "旧避雨亭 · 青瓦雨声 · 半封闭回响",
    space: "sheltered",
    surface: "stone",
    indoor: false,
    rainFreq: 890,
    rainGain: 0.88,
    lakeL: 0.26,
    lakeR: 0.32,
    lakePan: 0.12,
    lakeDist: 0.52,
    deepWeight: 0.18,
    dropKind: "tile",
    enclosure: 0.17,
    baseFx: 0.52,
  },
  aerial: {
    label: "高空航拍 · 强风切变 · 湖面远声",
    space: "aerial",
    surface: "air",
    indoor: false,
    rainFreq: 1480,
    rainGain: 0.62,
    lakeL: 0.26,
    lakeR: 0.26,
    lakePan: 0.0,
    lakeDist: 0.78,
    deepWeight: 0.52,
    dropKind: "water",
    enclosure: 0.0,
    baseFx: 0.5,
  },
};

export class Soundscape {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.noiseBufR = null;
    this.spatial = true;
    this.music = true;
    this.voice = false;
    this.muted = false;
    this.nextNoteAt = 0;
    this.targetMaster = 0;
    this.state = {
      key: "home",
      label: ACOUSTIC_PROFILES.home.label,
      space: ACOUSTIC_PROFILES.home.space,
      surface: ACOUSTIC_PROFILES.home.surface,
      indoor: false,
      spatial: true,
      music: true,
      voice: false,
      panOffset: 0,
      lakePan: ACOUSTIC_PROFILES.home.lakePan,
      lakeDist: ACOUSTIC_PROFILES.home.lakeDist,
      depthPressure: 0,
      rainCutoff: ACOUSTIC_PROFILES.home.rainFreq,
    };
    this.nodes = null;
    this.timer = null;
    this.envProvider = null;
  }

  setSpatial(enabled) {
    this.spatial = Boolean(enabled);
    this.state.spatial = this.spatial;
    if (this.envProvider) this.update(this.envProvider());
  }

  setMusic(enabled) {
    this.music = Boolean(enabled);
    this.state.music = this.music;
  }

  setVoice(enabled) {
    this.voice = Boolean(enabled);
    this.state.voice = this.voice;
    if (!this.voice) this.stopVoice();
  }

  exportState() {
    return { spatial: this.spatial, music: this.music, voice: this.voice };
  }

  loadState(saved) {
    this.spatial = saved && typeof saved.spatial === "boolean" ? saved.spatial : true;
    this.music = saved && typeof saved.music === "boolean" ? saved.music : true;
    this.voice = saved && typeof saved.voice === "boolean" ? saved.voice : false;
    this.state.spatial = this.spatial;
    this.state.music = this.music;
    this.state.voice = this.voice;
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    this.applyMaster();
  }

  setMaster(level) {
    this.targetMaster = clamp(level, 0, 1);
    this.applyMaster();
  }

  applyMaster() {
    if (!this.master || !this.ctx) return;
    const v = this.muted ? 0 : this.targetMaster;
    this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.06);
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended" && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
  }

  init(envProvider) {
    this.envProvider = envProvider;
    if (!window.AudioContext) return;
    if (this.ctx) {
      this.resume();
      return;
    }
    const ctx = (this.ctx = new AudioContext());
    const master = (this.master = ctx.createGain());
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Two decorrelated 3-second noise buffers for natural stereo rain & lake ambience
    const len = ctx.sampleRate * 3;
    const makeNoise = () => {
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() - 0.5) * 0.14;
      return buf;
    };
    this.noiseBuf = makeNoise();
    this.noiseBufR = makeNoise();

    // Subtle indoor enclosure early-reflection bus
    const encSend = ctx.createGain();
    const encDelay = ctx.createDelay(0.1);
    const encFilter = ctx.createBiquadFilter();
    const encWet = ctx.createGain();
    encDelay.delayTime.value = 0.026;
    encFilter.type = "lowpass";
    encFilter.frequency.value = 640;
    encSend.gain.value = 0.08;
    encWet.gain.value = 0.28;
    encSend.connect(encDelay).connect(encFilter).connect(encWet).connect(master);

    // 1. Stereo decorrelated rain bed (L + R)
    const rainSrcL = ctx.createBufferSource();
    const rainSrcR = ctx.createBufferSource();
    rainSrcL.buffer = this.noiseBuf;
    rainSrcR.buffer = this.noiseBufR;
    rainSrcL.loop = rainSrcR.loop = true;

    const rainFilterL = ctx.createBiquadFilter();
    const rainFilterR = ctx.createBiquadFilter();
    rainFilterL.type = rainFilterR.type = "lowpass";
    rainFilterL.frequency.value = rainFilterR.frequency.value = 1200;

    const rainGainL = ctx.createGain();
    const rainGainR = ctx.createGain();
    const rainPanL = ctx.createStereoPanner();
    const rainPanR = ctx.createStereoPanner();
    rainPanL.pan.value = -0.68;
    rainPanR.pan.value = 0.68;
    rainGainL.gain.value = rainGainR.gain.value = 0.62;

    rainSrcL.connect(rainFilterL).connect(rainGainL);
    rainGainL.connect(rainPanL).connect(master);
    rainGainL.connect(encSend);

    rainSrcR.connect(rainFilterR).connect(rainGainR);
    rainGainR.connect(rainPanR).connect(master);
    rainGainR.connect(encSend);

    // 2. Spatial directional wind bed
    const windFilter = ctx.createBiquadFilter();
    const windGain = ctx.createGain();
    const windPan = ctx.createStereoPanner();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 320;
    windFilter.Q.value = 2.4;
    windGain.gain.value = 0;
    rainSrcL.connect(windFilter).connect(windGain).connect(windPan).connect(master);

    // 3. Stereo decorrelated lake waves (independent L/R swell cadence & distance LP)
    const lakeFilterL = ctx.createBiquadFilter();
    const lakeFilterR = ctx.createBiquadFilter();
    lakeFilterL.type = lakeFilterR.type = "bandpass";
    lakeFilterL.frequency.value = 460;
    lakeFilterR.frequency.value = 490;
    lakeFilterL.Q.value = lakeFilterR.Q.value = 0.85;

    const waveL = ctx.createGain();
    const waveR = ctx.createGain();
    waveL.gain.value = waveR.gain.value = 0.58;
    const swellL = ctx.createOscillator();
    const swellR = ctx.createOscillator();
    const depthL = ctx.createGain();
    const depthR = ctx.createGain();
    swellL.frequency.value = 0.17;
    swellR.frequency.value = 0.23;
    depthL.gain.value = depthR.gain.value = 0.34;
    swellL.connect(depthL).connect(waveL.gain);
    swellR.connect(depthR).connect(waveR.gain);

    const lakeMixL = ctx.createGain();
    const lakeMixR = ctx.createGain();
    const lakePanL = ctx.createStereoPanner();
    const lakePanR = ctx.createStereoPanner();
    lakePanL.pan.value = -0.82;
    lakePanR.pan.value = 0.82;
    lakeMixL.gain.value = lakeMixR.gain.value = 0;

    rainSrcL.connect(lakeFilterL).connect(waveL).connect(lakeMixL).connect(lakePanL).connect(master);
    rainSrcR.connect(lakeFilterR).connect(waveR).connect(lakeMixR).connect(lakePanR).connect(master);

    // 4. Deep-water infrasonic/sub-bass pressure bed (scale oppression at deep open lake)
    const subOsc = ctx.createOscillator();
    const subLfo = ctx.createOscillator();
    const subLfoGain = ctx.createGain();
    const subFilter = ctx.createBiquadFilter();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.value = 52;
    subLfo.frequency.value = 0.085;
    subLfoGain.gain.value = 6;
    subFilter.type = "lowpass";
    subFilter.frequency.value = 85;
    subGain.gain.value = 0;
    subLfo.connect(subLfoGain).connect(subOsc.frequency);
    subOsc.connect(subFilter).connect(subGain).connect(master);

    // 5. Camp hearth / simmering pot warmth (positioned spatially on left at home/supper)
    const hearthFilter = ctx.createBiquadFilter();
    const hearthGain = ctx.createGain();
    const hearthPan = ctx.createStereoPanner();
    hearthFilter.type = "bandpass";
    hearthFilter.frequency.value = 620;
    hearthFilter.Q.value = 3.2;
    hearthGain.gain.value = 0;
    rainSrcR.connect(hearthFilter).connect(hearthGain).connect(hearthPan).connect(master);

    rainSrcL.start();
    rainSrcR.start();
    swellL.start();
    swellR.start();
    subOsc.start();
    subLfo.start();

    this.nodes = {
      encSend,
      rainFilterL,
      rainFilterR,
      rainGainL,
      rainGainR,
      rainPanL,
      rainPanR,
      windFilter,
      windGain,
      windPan,
      lakeFilterL,
      lakeFilterR,
      lakeMixL,
      lakeMixR,
      lakePanL,
      lakePanR,
      subGain,
      hearthGain,
      hearthPan,
    };

    this.applyMaster();
    this.timer = setInterval(() => {
      if (!this.envProvider) return;
      const env = this.envProvider();
      this.update(env);
      this.spawnRaindrop(env);
      this.tickAmbientMusic(env);
    }, 145);
  }

  update(env) {
    const key = env?.key || "home";
    const prof = ACOUSTIC_PROFILES[key] || ACOUSTIC_PROFILES.home;
    const storm = env?.storm || 0;
    const gust = env?.gust || 0;
    const phase = env?.phase || 0;
    const fx = env?.fx ?? prof.baseFx;
    const disturbed = Boolean(env?.disturbed);
    const lookBack = Boolean(env?.lookBack);
    const flip = lookBack && !prof.alreadyReversed ? -1 : 1;
    const width = this.spatial ? 1 : 0.24;

    // Camera horizontal panning smoothly rotates the stereo field; lookBack flips L/R
    const panOffset = clamp((prof.baseFx - fx) * 1.45, -0.75, 0.75) * width * flip;
    const effectiveLakePan = clamp((prof.lakePan * flip + panOffset) * width, -0.95, 0.95);
    const rainCutoff = Math.round(
      prof.rainFreq * (1 + storm * (prof.indoor ? 0.16 : 0.34)),
    );
    const depthPressure = clamp(
      prof.deepWeight *
        (0.08 + (phase / 3) * 0.48 + storm * 0.14 + (disturbed ? 0.34 : 0)) *
        (this.spatial ? 1 : 0.55),
      0,
      1,
    );

    this.state = {
      key,
      label: prof.label,
      space: prof.space,
      surface: prof.surface,
      indoor: prof.indoor,
      spatial: this.spatial,
      music: this.music,
      voice: this.voice,
      panOffset: Math.round(panOffset * 100) / 100,
      lakePan: Math.round(effectiveLakePan * 100) / 100,
      lakeDist: prof.lakeDist,
      lookBack,
      depthPressure: Math.round(depthPressure * 100) / 100,
      rainCutoff,
    };

    if (!this.ctx || !this.nodes || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    const n = this.nodes;

    // Stereo rain bed with indoor/outdoor muffling & shelter directional shading
    n.rainPanL.pan.setTargetAtTime(-0.68 * width, t, 0.25);
    n.rainPanR.pan.setTargetAtTime(0.68 * width, t, 0.25);
    const shelterBias = prof.space === "sheltered" ? 0.14 * width : 0;
    const baseRain = prof.rainGain * (0.64 + storm * (prof.indoor ? 0.18 : 0.32));
    n.rainFilterL.frequency.setTargetAtTime(
      rainCutoff * (1 - shelterBias * 0.4),
      t,
      0.24,
    );
    n.rainFilterR.frequency.setTargetAtTime(
      rainCutoff * (1 + shelterBias * 0.4),
      t,
      0.24,
    );
    n.rainGainL.gain.setTargetAtTime(baseRain * (1 - shelterBias), t, 0.3);
    n.rainGainR.gain.setTargetAtTime(baseRain * (1 + shelterBias), t, 0.3);
    n.encSend.gain.setTargetAtTime(prof.enclosure, t, 0.25);

    // Directional wind gusts
    n.windFilter.frequency.setTargetAtTime(
      (prof.space === "aerial" ? 420 : 240) + gust * 440,
      t,
      0.32,
    );
    n.windGain.gain.setTargetAtTime(
      gust *
        (prof.indoor ? 0.12 : prof.space === "aerial" ? 0.56 : 0.42) *
        (0.38 + storm * 0.44),
      t,
      0.32,
    );
    n.windPan.pan.setTargetAtTime(
      clamp(Math.sin(t * 0.27) * 0.45 * width + panOffset * 0.5, -0.9, 0.9),
      t,
      0.4,
    );

    // Stereo left/right lake waves attenuated by near/far distance and rotated by camera pan
    const distCutoff = 260 + (1 - prof.lakeDist) * 520 + storm * 140;
    n.lakeFilterL.frequency.setTargetAtTime(distCutoff, t, 0.35);
    n.lakeFilterR.frequency.setTargetAtTime(distCutoff * 1.07, t, 0.35);
    const panTilt = clamp(panOffset * 0.42, -0.4, 0.4);
    const stormScale = 1 + storm * 0.28;
    const swap = lookBack && !prof.alreadyReversed;
    const baseL = swap ? prof.lakeR : prof.lakeL;
    const baseR = swap ? prof.lakeL : prof.lakeR;
    const leftWeight = clamp(baseL * (1 - panTilt), 0.02, 1.15);
    const rightWeight = clamp(baseR * (1 + panTilt), 0.02, 1.15);
    n.lakeMixL.gain.setTargetAtTime(leftWeight * stormScale * 0.65, t, 0.4);
    n.lakeMixR.gain.setTargetAtTime(rightWeight * stormScale * 0.65, t, 0.4);
    n.lakePanL.pan.setTargetAtTime(
      clamp(-0.78 * width + effectiveLakePan * 0.35, -0.95, 0.95),
      t,
      0.3,
    );
    n.lakePanR.pan.setTargetAtTime(
      clamp(0.78 * width + effectiveLakePan * 0.35, -0.95, 0.95),
      t,
      0.3,
    );

    // Deep-water sub-bass pressure bed (gentle, physically weighty, never harsh)
    n.subGain.gain.setTargetAtTime(depthPressure * 0.052, t, 0.65);

    // Camp hearth / pot simmering warmth
    if (prof.hearth) {
      n.hearthGain.gain.setTargetAtTime(prof.hearth.level, t, 0.35);
      n.hearthPan.pan.setTargetAtTime(
        clamp((prof.hearth.pan + panOffset) * width, -0.92, 0.92),
        t,
        0.25,
      );
    } else {
      n.hearthGain.gain.setTargetAtTime(0, t, 0.35);
    }
  }

  spawnRaindrop(env) {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted || this.ctx.state !== "running")
      return;
    if (this.targetMaster <= 0.01) return;
    const storm = env?.storm || 0;
    if (Math.random() > clamp(0.4 + storm * 0.24, 0.34, 0.88)) return;
    const prof = ACOUSTIC_PROFILES[env?.key || "home"] || ACOUSTIC_PROFILES.home;
    const t = this.ctx.currentTime;
    const width = this.spatial ? 1 : 0.25;

    const drop = this.ctx.createBufferSource();
    const band = this.ctx.createBiquadFilter();
    const envGain = this.ctx.createGain();
    const pan = this.ctx.createStereoPanner();
    drop.buffer = this.noiseBuf;
    band.type = "bandpass";

    // Material-tuned surface rain impact timbre
    let fStart = 1200 + Math.random() * 2400;
    let fEnd = 740;
    let q = 4.0;
    let dur = 0.085;
    let amp = 0.42;
    if (prof.dropKind === "tarp" || prof.dropKind === "tent") {
      fStart = 420 + Math.random() * 680;
      fEnd = 240;
      q = 3.2;
      dur = 0.065;
      amp = prof.indoor ? 0.48 : 0.38;
    } else if (prof.dropKind === "glass") {
      fStart = 1650 + Math.random() * 2200;
      fEnd = 980;
      q = 6.2;
      dur = 0.052;
      amp = prof.indoor ? 0.34 : 0.44;
    } else if (prof.dropKind === "tile") {
      // Crisp hollow ceramic pavilion roof-tile rain pattering
      fStart = 680 + Math.random() * 980;
      fEnd = 360;
      q = 4.6;
      dur = 0.062;
      amp = 0.46;
    } else if (prof.dropKind === "foliage") {
      fStart = 950 + Math.random() * 1900;
      fEnd = 520;
      q = 2.6;
      dur = 0.095;
      amp = 0.38;
    } else {
      // water plink
      fStart = 1100 + Math.random() * 2700;
      fEnd = 680;
      q = 4.5;
      dur = 0.088;
      amp = 0.44;
    }

    band.Q.value = q;
    band.frequency.setValueAtTime(fStart, t);
    band.frequency.exponentialRampToValueAtTime(fEnd, t + dur * 0.78);
    pan.pan.value = (Math.random() * 2 - 1) * 0.92 * width;

    const peak = amp * (0.45 + Math.random() * 0.75) * (0.85 + storm * 0.32);
    envGain.gain.setValueAtTime(0.008, t);
    envGain.gain.linearRampToValueAtTime(peak, t + 0.004);
    envGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    drop.connect(band).connect(envGain).connect(pan).connect(this.master);
    drop.start(t, Math.random() * 2, dur + 0.02);
  }

  playFootstep(fromKey, toKey) {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted || this.ctx.state !== "running")
      return;
    if (fromKey === toKey) return;
    const toProf = ACOUSTIC_PROFILES[toKey] || ACOUSTIC_PROFILES.home;
    if (toProf.space === "aerial") return;
    const surface = toProf.surface;
    const t0 = this.ctx.currentTime + 0.02;
    const width = this.spatial ? 1 : 0.25;

    // 3 natural walking steps (or door/zipper transition into cabin/tent)
    const steps = surface === "cabin" ? 2 : 3;
    for (let i = 0; i < steps; i++) {
      const st = t0 + i * (surface === "wood" ? 0.24 : 0.21);
      const stepPan = (i % 2 === 0 ? -0.22 : 0.22) * width;
      const pan = this.ctx.createStereoPanner();
      pan.pan.value = stepPan;
      pan.connect(this.master);

      if (surface === "wood") {
        // Hollow damp dock plank thump + wet boot click
        const body = this.ctx.createOscillator();
        const bodyG = this.ctx.createGain();
        body.type = "triangle";
        body.frequency.setValueAtTime(168 - i * 8, st);
        body.frequency.exponentialRampToValueAtTime(76, st + 0.09);
        bodyG.gain.setValueAtTime(0.001, st);
        bodyG.gain.linearRampToValueAtTime(0.16, st + 0.008);
        bodyG.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
        body.connect(bodyG).connect(pan);
        body.start(st);
        body.stop(st + 0.13);
      } else if (surface === "cabin") {
        // Soft muffled car door thud on first beat
        const thud = this.ctx.createOscillator();
        const thudG = this.ctx.createGain();
        thud.type = "sine";
        thud.frequency.setValueAtTime(108, st);
        thud.frequency.exponentialRampToValueAtTime(42, st + 0.14);
        thudG.gain.setValueAtTime(0.001, st);
        thudG.gain.linearRampToValueAtTime(i === 0 ? 0.22 : 0.09, st + 0.012);
        thudG.gain.exponentialRampToValueAtTime(0.001, st + 0.16);
        thud.connect(thudG).connect(pan);
        thud.start(st);
        thud.stop(st + 0.17);
      }

      // Noise scuff layer shaped by gravel / pine / tent / wood
      const src = this.ctx.createBufferSource();
      const bp = this.ctx.createBiquadFilter();
      const ng = this.ctx.createGain();
      src.buffer = this.noiseBuf;
      bp.type = "bandpass";
      if (surface === "gravel") {
        bp.frequency.value = 1450 + Math.random() * 550;
        bp.Q.value = 1.4;
      } else if (surface === "asphalt" || surface === "stone") {
        bp.frequency.value = surface === "stone" ? 1850 + Math.random() * 480 : 1220 + Math.random() * 420;
        bp.Q.value = 2.6;
      } else if (surface === "pine") {
        bp.frequency.value = 620 + Math.random() * 260;
        bp.Q.value = 1.8;
      } else if (surface === "tent") {
        bp.frequency.value = 920 + Math.random() * 340;
        bp.Q.value = 2.4;
      } else {
        bp.frequency.value = 840 + Math.random() * 300;
        bp.Q.value = 2.0;
      }
      const peak =
        surface === "gravel"
          ? 0.22
          : surface === "stone" || surface === "asphalt"
            ? 0.19
            : surface === "pine"
              ? 0.15
              : surface === "tent"
                ? 0.13
                : 0.14;
      ng.gain.setValueAtTime(0.001, st);
      ng.gain.linearRampToValueAtTime(peak * (1 - i * 0.12), st + 0.014);
      ng.gain.exponentialRampToValueAtTime(0.001, st + 0.11);
      src.connect(bp).connect(ng).connect(pan);
      src.start(st, Math.random() * 2, 0.13);
    }
  }

  playSplash(u, v, depth = 0.6, shallow = false) {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted || this.ctx.state !== "running")
      return;
    const t = this.ctx.currentTime;
    const width = this.spatial ? 1 : 0.25;
    const pan = this.ctx.createStereoPanner();
    pan.pan.value = clamp((u * 2 - 1) * 0.9, -0.92, 0.92) * width;
    pan.connect(this.master);

    const distGain = 0.35 + depth * 0.65;
    // Bubble chirp (frequency sweeps up slightly for realistic water drop plop)
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = "sine";
    const baseF = shallow ? 520 : 340;
    osc.frequency.setValueAtTime(baseF + (1 - depth) * 160, t);
    osc.frequency.exponentialRampToValueAtTime(baseF * 1.9, t + 0.075);
    og.gain.setValueAtTime(0.001, t);
    og.gain.linearRampToValueAtTime(0.11 * distGain, t + 0.008);
    og.gain.exponentialRampToValueAtTime(0.0008, t + 0.095);
    osc.connect(og).connect(pan);
    osc.start(t);
    osc.stop(t + 0.11);

    // Fine water spray splash noise
    const src = this.ctx.createBufferSource();
    const bp = this.ctx.createBiquadFilter();
    const ng = this.ctx.createGain();
    src.buffer = this.noiseBuf;
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600 + depth * 1200, t);
    bp.frequency.exponentialRampToValueAtTime(620, t + 0.22);
    bp.Q.value = 1.6;
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.28 * distGain, t + 0.014);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    src.connect(bp).connect(ng).connect(pan);
    src.start(t, Math.random() * 2, 0.27);
  }

  thunder(delaySec, strength = 0.8, viewKey = "home") {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted || this.ctx.state !== "running")
      return;
    const startAt = this.ctx.currentTime + Math.max(0.2, delaySec);
    const prof = ACOUSTIC_PROFILES[viewKey] || ACOUSTIC_PROFILES.home;
    const indoor = prof.indoor;
    const width = this.spatial ? 1 : 0.25;
    const originPan = (Math.random() - 0.5) * 1.25 * width;

    // Primary crack & rolling mountain thunder
    const src = this.ctx.createBufferSource();
    const lp = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const pan = this.ctx.createStereoPanner();
    src.buffer = this.noiseBuf;
    src.loop = true;
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(indoor ? 130 : 230, startAt);
    lp.frequency.exponentialRampToValueAtTime(54, startAt + 3.5);
    pan.pan.value = clamp(originPan, -0.88, 0.88);
    const peak = (indoor ? 0.52 : 0.94) * strength;
    env.gain.setValueAtTime(0.001, startAt);
    env.gain.linearRampToValueAtTime(peak, startAt + 0.14);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, startAt + 0.85);
    env.gain.linearRampToValueAtTime(peak * 0.56, startAt + 1.28);
    env.gain.exponentialRampToValueAtTime(0.001, startAt + 3.9);
    src.connect(lp).connect(env).connect(pan).connect(this.master);
    src.start(startAt, Math.random() * 1.5, 4.0);

    // Opposite-valley delayed mountain echo
    if (!indoor) {
      const echo = this.ctx.createBufferSource();
      const elp = this.ctx.createBiquadFilter();
      const eg = this.ctx.createGain();
      const epan = this.ctx.createStereoPanner();
      echo.buffer = this.noiseBufR || this.noiseBuf;
      echo.loop = true;
      elp.type = "lowpass";
      elp.frequency.setValueAtTime(140, startAt + 0.85);
      elp.frequency.exponentialRampToValueAtTime(48, startAt + 4.1);
      epan.pan.value = clamp(-originPan * 0.85, -0.85, 0.85);
      eg.gain.setValueAtTime(0.001, startAt + 0.85);
      eg.gain.linearRampToValueAtTime(peak * 0.38, startAt + 1.15);
      eg.gain.exponentialRampToValueAtTime(0.001, startAt + 4.2);
      echo.connect(elp).connect(eg).connect(epan).connect(this.master);
      echo.start(startAt + 0.85, Math.random() * 1.5, 3.4);
    }

    // Sub-bass pressure wave
    const sub = this.ctx.createOscillator();
    const subEnv = this.ctx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(62 + Math.random() * 18, startAt);
    sub.frequency.exponentialRampToValueAtTime(32, startAt + 2.5);
    subEnv.gain.setValueAtTime(0.001, startAt);
    subEnv.gain.linearRampToValueAtTime(peak * 0.24, startAt + 0.12);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.7);
    sub.connect(subEnv).connect(this.master);
    sub.start(startAt);
    sub.stop(startAt + 2.8);
  }

  knock(count) {
    if (!this.ctx || !this.master) return;
    for (let i = 0; i < count; i++) {
      const o = this.ctx.createOscillator();
      const v = this.ctx.createGain();
      const t = this.ctx.currentTime + 0.16 + i * 0.34;
      o.frequency.setValueAtTime(230, t);
      o.frequency.exponentialRampToValueAtTime(78, t + 0.11);
      v.gain.setValueAtTime(0.32, t);
      v.gain.exponentialRampToValueAtTime(0.0001, t + 0.29);
      o.connect(v).connect(this.master);
      o.start(t);
      o.stop(t + 0.3);
    }
  }

  phoneTone(kind) {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    if (kind === "ring") {
      for (let i = 0; i < 2; i++) {
        const o = this.ctx.createOscillator();
        const v = this.ctx.createGain();
        o.frequency.value = 450;
        v.gain.setValueAtTime(0.001, t + i * 0.45);
        v.gain.linearRampToValueAtTime(0.06, t + i * 0.45 + 0.03);
        v.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.45 + 0.34);
        o.connect(v).connect(this.master);
        o.start(t + i * 0.45);
        o.stop(t + i * 0.45 + 0.36);
      }
    } else if (kind === "static" && this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      const bp = this.ctx.createBiquadFilter();
      const v = this.ctx.createGain();
      src.buffer = this.noiseBuf;
      bp.type = "bandpass";
      bp.frequency.value = 1400;
      bp.Q.value = 2.2;
      v.gain.setValueAtTime(0.001, t);
      v.gain.linearRampToValueAtTime(0.18, t + 0.05);
      v.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      src.connect(bp).connect(v).connect(this.master);
      src.start(t, Math.random(), 0.7);
    } else if (kind === "playback") {
      const o = this.ctx.createOscillator();
      const v = this.ctx.createGain();
      o.frequency.setValueAtTime(520, t);
      o.frequency.exponentialRampToValueAtTime(660, t + 0.08);
      v.gain.setValueAtTime(0.05, t);
      v.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(v).connect(this.master);
      o.start(t);
      o.stop(t + 0.13);
    }
  }

  playPickup(crafted = false) {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    const freqs = crafted ? [440, 587, 740] : [520, 680];
    freqs.forEach((f, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, t + idx * 0.065);
      g.gain.setValueAtTime(0.001, t + idx * 0.065);
      g.gain.linearRampToValueAtTime(0.065, t + idx * 0.065 + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0005, t + idx * 0.065 + 0.14);
      o.connect(g).connect(this.master);
      o.start(t + idx * 0.065);
      o.stop(t + idx * 0.065 + 0.15);
    });
  }

  tickAmbientMusic(env) {
    if (
      !this.music ||
      !this.ctx ||
      !this.master ||
      this.muted ||
      this.ctx.state !== "running" ||
      this.targetMaster <= 0.1
    )
      return;
    // Fade out musical notes during intense storm or deep-night disturbance so silence dominates
    if ((env?.phase || 0) >= 2.3 || env?.disturbed || env?.key === "aerial") return;
    const now = this.ctx.currentTime;
    if (now < this.nextNoteAt) return;
    this.nextNoteAt = now + 6.8 + Math.random() * 5.2;

    // Gentle D-Dorian felt-piano dyad (ultra-restrained cinema atmosphere)
    const scale = [146.83, 220.0, 261.63, 293.66, 329.63, 349.23, 440.0, 523.25];
    const root = scale[Math.floor(Math.random() * 4)];
    const upper = scale[3 + Math.floor(Math.random() * 5)];
    const width = this.spatial ? 1 : 0.25;
    for (const [idx, freq] of [root, upper].entries()) {
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      const pan = this.ctx.createStereoPanner();
      osc.type = "sine";
      osc.frequency.value = freq;
      lp.type = "lowpass";
      lp.frequency.value = 640;
      pan.pan.value = (idx === 0 ? -0.32 : 0.32) * width;
      const t0 = now + idx * 0.28;
      const peak = (idx === 0 ? 0.026 : 0.018) * (1 - (env?.phase || 0) * 0.22);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.004, peak), t0 + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.2);
      osc.connect(lp).connect(g).connect(pan).connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 4.35);
    }
  }

  playShutter() {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted || this.ctx.state !== "running")
      return;
    const t = this.ctx.currentTime;
    for (const [dt, f, amp] of [
      [0, 2600, 0.2],
      [0.055, 1650, 0.14],
    ]) {
      const src = this.ctx.createBufferSource();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      src.buffer = this.noiseBuf;
      bp.type = "bandpass";
      bp.frequency.value = f;
      bp.Q.value = 2.4;
      g.gain.setValueAtTime(0.001, t + dt);
      g.gain.linearRampToValueAtTime(amp, t + dt + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dt + 0.036);
      src.connect(bp).connect(g).connect(this.master);
      src.start(t + dt, Math.random(), 0.045);
    }
  }

  playSwitch(on = true) {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(on ? 920 : 640, t);
    o.frequency.exponentialRampToValueAtTime(on ? 1280 : 420, t + 0.028);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.035);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.04);
  }

  playPageTurn() {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted || this.ctx.state !== "running")
      return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    src.buffer = this.noiseBuf;
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1100, t);
    bp.frequency.exponentialRampToValueAtTime(2200, t + 0.14);
    bp.Q.value = 1.6;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
    src.connect(bp).connect(g).connect(this.master);
    src.start(t, Math.random(), 0.18);
  }

  speak(speaker, text) {
    if (!this.voice || this.muted || typeof window === "undefined" || !window.speechSynthesis)
      return;
    try {
      window.speechSynthesis.cancel();
      const clean = String(text || "").replace(/[「」『』“”]/g, "").slice(0, 260);
      if (!clean.trim()) return;
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = "zh-CN";
      u.rate = 0.94;
      const s = String(speaker || "");
      u.pitch = s.includes("小满")
        ? 1.16
        : s.includes("宁溪") || s.includes("女儿")
          ? 1.08
          : s.includes("林岚") || s.includes("妻子")
            ? 1.04
            : 0.95;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const zh = voices.find((v) => /zh[-_]CN/i.test(v.lang)) || voices.find((v) => /zh/i.test(v.lang));
      if (zh) u.voice = zh;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  stopVoice() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  }

  getState() {
    return { ...this.state };
  }
}
