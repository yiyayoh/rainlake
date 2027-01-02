import { Camera, preload } from "./cinema/lens.js";
import { Smartphone } from "./cinema/phone.js";
import { FamilyLife } from "./cinema/family.js";
import { Soundscape } from "./cinema/audio.js";
import { FieldBag, ITEMS } from "./cinema/bag.js";
import { ReplayArchive } from "./cinema/echoes.js";
const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  clip = $("clip"),
  hud = $("hud"),
  modal = $("modal");
const view = new Camera(canvas),
  rand = Math.random,
  light = { visible: false },
  keys = new Set();
let step = 0,
  mode = "home",
  place = "home",
  notes = [],
  photo = "",
  camera = false,
  code = 0,
  channel = 0,
  heard = false,
  answer = false,
  turned = false,
  muted = false,
  drag = null,
  x = 0.5,
  z = 0.8,
  obsTimer = 0;
const sound = new Soundscape();
const bag = new FieldBag();
const archive = new ReplayArchive();
const wildLocations = {
  oldpier: "废弃码头",
  road: "环湖公路",
  steps: "旧石阶",
  woods: "山林深处",
  overlook: "山腰观湖台",
  pavilion: "旧避雨亭",
};
const wildAnchor = {
  oldpier: "dock",
  road: "car",
  steps: "dock",
  woods: "tent",
  overlook: "car",
  pavilion: "dock",
};
const BACK_VIEWS = {
  dock: "dock_back",
  oldpier: "oldpier_back",
  road: "road_back",
  woods: "woods_back",
};
const ROUTES = {
  car: [{ to: "road", label: "沿环湖公路走 ›", dir: 1 }],
  dock: [{ to: "oldpier", label: "走向废弃码头 ›", dir: 1 }],
  trail: [
    { to: "steps", label: "踏上旧石阶 ›", dir: 1 },
    { to: "woods", label: "深入山林 ›", dir: 1 },
  ],
  road: [
    { to: "overlook", label: "登向山腰观湖台 ›", dir: 1 },
    { to: "steps", label: "沿旧石阶下行 ›", dir: 1 },
    { to: "car", label: "‹ 返回汽车", dir: -1 },
  ],
  steps: [
    { to: "pavilion", label: "进旧避雨亭歇脚 ›", dir: 1 },
    { to: "oldpier", label: "走向废弃码头 ›", dir: 1 },
    { to: "woods", label: "拐进山林深处 ›", dir: 1 },
    { to: "road", label: "‹ 回到环湖公路", dir: -1 },
  ],
  oldpier: [
    { to: "steps", label: "沿石阶上山 ›", dir: 1 },
    { to: "dock", label: "‹ 返回营地栈桥", dir: -1 },
  ],
  woods: [
    { to: "steps", label: "‹ 回到旧石阶", dir: -1 },
    { to: "tent", label: "‹ 穿回营地帐篷", dir: -1 },
  ],
  overlook: [
    { to: "pavilion", label: "下至旧避雨亭 ›", dir: 1 },
    { to: "road", label: "‹ 回到环湖公路", dir: -1 },
  ],
  pavilion: [
    { to: "overlook", label: "上行至观湖台 ›", dir: 1 },
    { to: "steps", label: "‹ 返回旧石阶", dir: -1 },
  ],
};
const LOOKBACK_NOTES = {
  oldpier: "你转过身——破旧湿木板连回雾气弥漫的树林岸边，青苔石阶正隐在蕨草间。",
  road: "你回头望向来路——岩壁转到左侧，湿滑弯道与右侧湖湾一直没入山雾。",
  steps: "青苔石阶向上没入浓雾杉林，刚才踩出的泥印很快被雨水冲淡了。",
  woods: "你回头望向林口——笔直的杉木尽头，透过雾气隐约透出一点灰青色湖面天光。",
  car: "身后是进山那条积满水洼的碎石坡，雾气已经盖住了半截路灯。",
  dock: "你转过身望向岸边——雨幕里，卡其色天幕与橘色小帐篷的暖光显得格外安稳。",
  shore: "身后天幕下飘来一阵热气，雨水正顺着帐篷边缘淅淅沥沥往下淌。",
  trail: "林径后方隐约能看见营地帐篷的一角暖光，再往前雾就更浓了。",
  overlook: "身后是湿润的杉林山坡，雨水顺着石砌护墙边缘滴进草丛。",
  pavilion: "亭后是密实的湿润杉木林，青瓦屋檐挡住了大半山雨，亭内格外安静。",
};
let audioTick = 0,
  wild = null,
  lookBack = false,
  guideMode = "standard",
  cinemaView = false,
  visitedWild = [],
  packOpen = false;
const inertia = { vx: 0, vy: 0 };
let lastTap = null;
function stopInertia() {
  inertia.vx = 0;
  inertia.vy = 0;
}
function setCinemaView(on) {
  if (mode !== "play" || flying() || camera) {
    cinemaView = false;
  } else {
    cinemaView = Boolean(on);
    if (cinemaView) {
      atmoOpen = false;
      packOpen = false;
      handset.close();
      stopInertia();
    }
  }
  refresh();
}
function audioEnv() {
  return {
    key: view.key,
    storm: view.storm,
    gust: view.gust,
    phase: view.phase,
    fx: view.fx,
    disturbed: view.disturbed,
    lookBack,
  };
}
window.__rainlakeAcoustic = () => sound.getState();
window.__rainlakeArchive = () => archive.getState();
window.__rainlakeExplore = () => ({
  viewKey: view.key,
  place,
  wild,
  lookBack,
  guideMode,
  cinemaView,
  muted,
  zoom: Math.round(view.zoom * 1000) / 1000,
  beam: view.beam.map((n) => Math.round(n * 1000) / 1000),
  beamTarget: view.beamTarget.map((n) => Math.round(n * 1000) / 1000),
  hasClearSpot: Boolean(view.clearSpot),
  nightBlend: Math.round((view.nightBlend || 0) * 100) / 100,
  bag: bag.exportState(),
  visitedWild: [...visitedWild],
});
const saveKey = "rainlake.cinema.5";
const timeNames = ["傍晚", "黄昏", "入夜", "深夜"];
const weatherNames = ["小雨", "中雨", "暴雨"];
const storyPhase = [0, 0.25, 1.15, 2.05, 2.45, 3.0, 0.75, 1.55, 1.85, 2.15, 2.35];
const storyStorm = [0, 0.2, 0.85, 1.35, 1.65, 2.0, 0.45, 1.05, 1.25, 1.45, 1.6];
let climate = { time: null, weather: null },
  atmoOpen = false;
function currentEnv() {
  if (mode === "home") return { phase: 0, storm: 0 };
  const phase =
    climate.time === null ? (storyPhase[step] ?? 0) : climate.time;
  const storm =
    climate.weather === null ? (storyStorm[step] ?? 0) : climate.weather;
  return { phase, storm };
}
function envTag() {
  const { phase, storm } = currentEnv();
  return (
    timeNames[clamp(Math.round(phase), 0, 3)] +
    " · " +
    weatherNames[clamp(Math.round(storm), 0, 2)]
  );
}
function syncAtmo() {
  const box = $("atmo");
  if (!box) return;
  box.hidden = !atmoOpen || camera || flying() || mode !== "play";
  $("climate").setAttribute("aria-pressed", String(!box.hidden));
  for (const b of box.querySelectorAll("[data-time]")) {
    const v = b.dataset.time;
    const active =
      v === "auto" ? climate.time === null : climate.time === Number(v);
    b.setAttribute("aria-pressed", String(active));
  }
  for (const b of box.querySelectorAll("[data-weather]")) {
    const v = b.dataset.weather;
    const active =
      v === "auto" ? climate.weather === null : climate.weather === Number(v);
    b.setAttribute("aria-pressed", String(active));
  }
  for (const b of box.querySelectorAll("[data-spatial]")) {
    const active = sound.spatial === (b.dataset.spatial === "1");
    b.setAttribute("aria-pressed", String(active));
  }
  for (const b of box.querySelectorAll("[data-guide]")) {
    const active = guideMode === b.dataset.guide;
    b.setAttribute("aria-pressed", String(active));
  }
  const mb = box.querySelector("[data-music]");
  if (mb) mb.setAttribute("aria-pressed", String(sound.music));
  const vb = box.querySelector("[data-voice]");
  if (vb) vb.setAttribute("aria-pressed", String(sound.voice));
  const cb = box.querySelector("[data-cinema]");
  if (cb) cb.setAttribute("aria-pressed", String(cinemaView));
  const ac = $("atmo-acoustic");
  if (ac) ac.textContent = sound.getState().label;
}
const locations = {
  home: "餐桌",
  shore: "湖岸",
  tent: "帐篷",
  car: "汽车",
  dock: "栈桥",
};
const target = [
  "home",
  "shore",
  "car",
  "shore",
  "air",
  "dock",
  "tent",
  "shore",
  "home",
  "air",
  "air",
];
const sites = [
  [0.72, 0.67],
  [0.59, 0.68],
  [0.6, 0.61],
  [0.54, 0.64],
  null,
  [0.5, 0.53],
  [0.52, 0.54],
  [0.71, 0.6],
  [0.49, 0.6],
];
const scans = { 9: [0.69, 0.58], 10: [0.315, 0.39], 4: [0.54, 0.263] };
const clamp = (n, l, h) => Math.max(l, Math.min(n, h));
const fingers = new Map();
let pinch = null,
  roll = [],
  moments = [],
  selected = 0,
  focusTimer;
const detours = {
  home: ["tea", "坐下喝茶", "桌边", "接过茶杯"],
  shore: ["shallow", "走到浅滩", "浅滩", "给小船取名"],
  tent: ["inside", "进帐篷", "帐内", "整理背包"],
  car: ["cabin", "坐进车里", "车内", "看窗外"],
  dock: ["trail", "沿林径走", "林径", "捡一片叶子"],
};
let away = false,
  outing = {};
const corner = () => detours[place];
const available = () =>
  !flying() &&
  !wild &&
  step !== 7 &&
  (!["home", "shore"].includes(place) || [0, 1].includes(step));
function switchView() {
  if (mode !== "play" || camera || !available()) return;
  const prevKey = view.key;
  lookBack = false;
  away = !away;
  clearObserve();
  align();
  sound.update(audioEnv());
  sound.playFootstep(prevKey, view.key);
  refresh();
  save();
}
$("detour").onclick = switchView;
function keepsake() {
  const id = view.key;
  const facts = {
    inside: ["背包侧袋还有点空，给孩子们带点什么？", ["干毛巾", "保温杯"]],
    shallow: ["姐姐托着船底，弟弟等你给它起个名字。", ["小雨号", "青山号"]],
    tea: ["她把杯子往你这边推了推。“烫，慢一点。”", ["慢慢喝完", "留半杯暖手"]],
    trail: ["两片叶子落在同一块青石上，挑一片夹进手记。", ["红枫叶", "银杏叶"]],
    cabin: ["玻璃上起了薄雾。用手指画点什么？", ["一颗心", "一座山"]],
  };
  const [line, choices] = facts[id];
  const options = choices.map((value) => [
    value,
    () => {
      outing[id] = value;
      const entry = {
        key: "day-" + id,
        label: describe(),
        text: corner()[3] + " · " + value,
      };
      const i = moments.findIndex((m) => m.key === entry.key);
      if (i < 0) moments.push(entry);
      else moments[i] = entry;
      play();
      observe(
        Object.keys(outing).length === 5
          ? "今天的露营日记写好了，打开记录看看。"
          : "已记下　·　" + value,
      );
    },
  ]);
  const extra =
    id === "shallow" && outing.inside
      ? outing.inside === "干毛巾"
        ? "你拿出毛巾擦干孩子们的手。"
        : "你倒了两小杯热水。"
      : "";
  dialog(corner()[2], extra + line, [...options, ["再看看", () => play()]]);
}
function diary() {
  const box = $("diary"),
    n = Object.keys(outing).length;
  box.hidden = !n;
  if (!n) return;
  box.open = false;
  const { inside, tea, trail, shallow, cabin } = outing;
  box.firstElementChild.textContent = "今天的露营日记　" + n + " / 5";
  box.lastElementChild.textContent =
    n === 5
      ? "十月初四，雨。\n我在包里塞了" +
        inside +
        "。孩子们的小船叫「" +
        shallow +
        "」，在岸边转了三个圈。" +
        (tea === "慢慢喝完"
          ? "我捧着搪瓷杯，把热茶慢慢喝完。"
          : "我留了半杯热茶，捂了一路手。") +
        "\n车窗上的" +
        cabin +
        "被雨水划花了。夹进这页的" +
        trail +
        "，等回家应该就干了。"
      : Object.entries(detours)
          .map(([place, [id, go, name]]) =>
            outing[id]
              ? name + "　·　" + outing[id]
              : locations[place] + "　→　" + go,
          )
          .join("\n");
}

const describe = () =>
  tasks[step][0] +
  "  ·  " +
  (wild ? wildLocations[wild] : away ? corner()[2] : locations[place]);
function remember(key, text) {
  if (moments.some((m) => m.key === key)) {
    observe(text);
    return;
  }
  moments.push({ key, text, label: describe() });
  save();
  observe(text + "　· 已记下");
}
const titles = ["湖畔人家", "雨落无声", "第五个人", "湖下之城", "潜龙在渊"];
const chapter = [0, 0, 1, 2, 3, 4, 1, 2, 2, 3, 3];
const flying = () => [4, 9, 10].includes(step);
const tasks = [
  ["17:40", "帮忙摆好碗筷", -1, 6.5, "摆好晚餐"],
  ["18:05", "去湖边找小满", 4.2, 2, "蹲下来听"],
  ["18:27", "调试车头的收音机", 7, 6.45, "旋转调频旋钮"],
  ["18:48", "找女儿借无人机", -1, 1.25, "查看航拍记录"],
  ["19:03", "飞向湖心的异常水纹", -3, -19, "放大湖底影像"],
  ["19:07", "回到栈桥尽头", 2, -5.55, "听水下的声音"],
  ["18:14", "拍下橙帐门前的木箱", -4.9, 7.1, "打开手机取景"],
  ["18:31", "回头，找到喊声的方向", 4.2, 2, "辨听呼唤"],
  ["18:36", "去餐桌旁核对家人的暗号", -3, 6.8, "核对暗号"],
  ["18:51", "航拍调查 · 扫描东侧回波", 5, -10, "扫描屋脊"],
  ["18:56", "沿石道寻找西侧回波", -5, -16, "辨认碑文"],
];

const observations = {
  inside: [
    [0.36, 0.7, 0.14, "灯罩烤得暖烘烘的。"],
    [0.86, 0.8, 0.16, "背包的拉链上，挂着一滴水。"],
  ],
  cabin: [
    [0.7, 0.19, 0.15, "后视镜里只映着一小片树梢。"],
    [0.91, 0.47, 0.13, "隔着玻璃，营地的灯晕成了一团。"],
  ],
  trail: [[0.5, 0.68, 0.2, "脚下的松针吸饱了雨水，踩上去软软的。"]],
  shallow: [[0.65, 0.76, 0.14, "小纸船吃了一点水，还浮得稳稳的。"]],
  tea: [[0.55, 0.7, 0.21, "搪瓷杯边缘有一小块磕掉的蓝漆。"]],
  home: [
    [
      0.32,
      0.78,
      0.14,
      "搪瓷锅里的菌菇汤咕嘟冒着热气，雨点敲在天幕上密密麻麻。",
    ],
    [0.62, 0.71, 0.1, "马灯玻璃罩上凝了一层细水雾，火苗在潮气里轻轻晃着。"],
    [0.5, 0.22, 0.18, "对岸山林被雨雾压低了半截，湖面泛着冷青色。"],
  ],
  supper: [
    [0.41, 0.65, 0.12, "灶火把锅沿烘得发暖，热气一升出天幕就被山雨打散了。"],
    [0.15, 0.45, 0.14, "帐篷里留着一盏小暖灯，帆布外侧顺着褶皱往下滴水。"],
  ],
  shore: [
    [0.1, 0.46, 0.13, "栈桥木板早被淋透了，灯影在水面上拖出一道暗金色。"],
    [0.54, 0.66, 0.11, "沾满雨珠的红枫叶落了满岸，踩上去湿滑又安静。"],
  ],
  tent: [
    [0.2, 0.6, 0.12, "提灯底座沾着湿碎石，暖光勉强照亮帐门前这一小片泥地。"],
    [0.86, 0.36, 0.15, "湖风从帐篷侧边灌过来，雨丝斜斜掠过水面。"],
  ],
  dock: [
    [
      0.28,
      0.66,
      0.12,
      "铁皮马灯被雨水打得发凉，暖光把湿木板照得像涂了一层油。",
    ],
    [
      0.55,
      0.45,
      0.11,
      "尽头那盏灯隔着雨幕微微发晕，再往前就是深不见底的湖心。",
    ],
  ],
  car: [
    [0.2, 0.55, 0.18, "进山的碎石路积满了水洼，林子深处只剩一盏孤零零的路灯。"],
    [0.75, 0.25, 0.18, "雨刮器停在前挡风玻璃上，水珠顺着车窗一道道往下滑。"],
  ],
  pilot: [
    [
      0.64,
      0.78,
      0.12,
      "木桩上的马灯和折叠机身都沾了细雨珠，湖风比刚才更凉了。",
    ],
  ],
  bank: [
    [0.25, 0.72, 0.2, "岸边湿石块映着营地漏过来的微光，雨水把落叶拍在泥里。"],
  ],
  oldpier: [
    [0.5, 0.66, 0.16, "几块老旧栈板已经松动发黑，缝隙底下就是深不见底的青黑湖水。"],
    [0.78, 0.56, 0.18, "对岸山林被低云压得很沉，雨点落进深水里连回声都显得闷。"],
  ],
  road: [
    [0.87, 0.28, 0.13, "凸面反光镜蒙了一层细雨雾，勉强映出身后空荡荡的湿滑弯道。"],
    [0.42, 0.42, 0.14, "远弯那盏孤零零的路灯把湿沥青照出一小片淡黄反光。"],
    [0.16, 0.62, 0.16, "水泥护栏外侧就是开阔湖湾，山风顺着水面吹过来冷飕飕的。"],
  ],
  steps: [
    [0.54, 0.72, 0.18, "青石板吸饱了雨水，顺着阶面汇成几股细细的亮水线往下淌。"],
    [0.64, 0.32, 0.12, "透过湿漉漉的杉树间隙，能远远望见雾气里的一角灰绿湖面。"],
  ],
  woods: [
    [0.52, 0.44, 0.18, "杉林深处格外安静，只有高处枝叶积满雨水后一滴滴落进泥洼。"],
    [0.28, 0.4, 0.14, "旧木桩上的铁帽早已锈透，看不出原先刻的是路标还是水文编号。"],
  ],
  dock_back: [
    [0.64, 0.56, 0.18, "岸边天幕下亮着暖黄串灯，隔着雨帘看起来像一小块安稳的港湾。"],
    [0.22, 0.58, 0.18, "左侧深青色湖面在细雨里轻轻起伏，远山被白雾压低了半截。"],
  ],
  oldpier_back: [
    [0.64, 0.34, 0.16, "湿漉漉的蕨草间露出一截古老青苔石阶，顺着山坡通往密林深处。"],
  ],
  road_back: [
    [0.52, 0.46, 0.16, "湿滑柏油路把远处孤零零的暖黄路灯拉成了一道细长的微光。"],
  ],
  woods_back: [
    [0.56, 0.5, 0.15, "透过高大杉树林的缝隙，能远远望见林口外那一小片灰青色湖面。"],
  ],
  overlook: [
    [0.46, 0.55, 0.12, "极远处的湖湾树影边，能看见营地天幕那一点小小又温暖的橘黄色灯光。"],
    [0.72, 0.46, 0.2, "从半山腰俯瞰整片雨湖，墨青色水面大得几乎望不到尽头，山岚贴水流动。"],
  ],
  pavilion: [
    [0.64, 0.52, 0.18, "躲在青瓦亭檐下听雨，雨水顺着瓦当连成水线滴落，亭外湖雾一片寂静。"],
    [0.34, 0.72, 0.16, "旧木长椅靠里侧还是干的，走累了正好歇一口气。"],
  ],
};

function observe(text) {
  const el = $("observe");
  if (!el) return;
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(obsTimer);
  obsTimer = setTimeout(() => el.classList.remove("show"), 3400);
}

function clearObserve() {
  const el = $("observe");
  if (!el) return;
  clearTimeout(obsTimer);
  el.classList.remove("show");
}

function audio() {
  sound.init(audioEnv);
  sound.update(audioEnv());
}
view.onThunder = (delaySec, strength = 0.8) =>
  sound.thunder(delaySec, strength, view.key);
function phoneTone(kind) {
  sound.phoneTone(kind);
}
const previewCanvas = document.createElement("canvas");
previewCanvas.width = 320;
previewCanvas.height = 180;
function capturePreview() {
  try {
    const g = previewCanvas.getContext("2d");
    g.drawImage(canvas, 0, 0, 320, 180);
    return previewCanvas.toDataURL("image/jpeg", 0.72);
  } catch {
    return "";
  }
}
const handset = new Smartphone($("handset"), {
  getClock: () => tasks[step]?.[0] || "17:40",
  getEnv: () => currentEnv(),
  getPlace: () => wild || place,
  getPlaceName: () =>
    wild ? wildLocations[wild] : away ? corner()[2] : locations[place],
  getStep: () => step,
  getHeading: () => view.fx,
  isLookingBack: () => lookBack,
  getWetness: () => view.wetness,
  getGust: () => view.gust,
  isLit: () => light.visible,
  toggleLamp: () => lamp(),
  openCamera: () => {
    if (!camera) phone();
  },
  getPhotos: () => roll,
  openPhoto: (idx) => {
    if (!roll[idx]) return;
    handset.close();
    displayPic(idx);
    $("viewer").showModal();
  },
  visit: (id) => (wildLocations[id] ? walkTo(id, 1) : visit(id)),
  setClimate: (time, weather) => {
    climate.time = time;
    climate.weather = weather;
    refresh();
    save();
  },
  capturePreview,
  playTone: phoneTone,
  save: () => save(),
  onChange: () => {
    $("smart").setAttribute("aria-pressed", String(handset.open));
    if (handset.open) {
      atmoOpen = false;
      packOpen = false;
      renderPack();
      syncAtmo();
      $("banter").hidden = true;
      renderPaths();
    } else if (mode === "play") {
      renderPaths();
    }
  },
});
function walkTo(targetId, dir = 1) {
  if (mode !== "play" || flying() || step === 7) return;
  const prevKey = view.key;
  stopInertia();
  lookBack = false;
  atmoOpen = false;
  packOpen = false;
  clearObserve();
  if (wildLocations[targetId]) {
    away = false;
    wild = targetId;
    place = wildAnchor[targetId] || place;
    if (!visitedWild.includes(targetId)) {
      visitedWild.push(targetId);
      remember("wild-" + targetId, "踏足新区域 · " + wildLocations[targetId]);
    }
    view.set(targetId, true, dir);
    sound.update(audioEnv());
    sound.playFootstep(prevKey, targetId);
    refresh();
    save();
    return;
  }
  if (Object.hasOwn(locations, targetId)) {
    wild = null;
    away = false;
    place = targetId;
    const nextKey = backdrop();
    view.set(nextKey, true, dir);
    sound.update(audioEnv());
    sound.playFootstep(prevKey, nextKey);
    refresh();
    save();
  }
}
function baseSceneKey() {
  if (mode === "home") return "home";
  if (flying()) return "aerial";
  if (wild && wildLocations[wild]) return wild;
  if (away) return corner()[0];
  if (place === "home" && step >= 2 && step !== 6) return "supper";
  if (place === "shore") {
    if (step === 7 && turned) return "bank";
    if ([3, 5].includes(step)) return step === 5 ? "dock" : "pilot";
  }
  return place;
}
function toggleLookBack() {
  if (mode !== "play" || flying() || camera || step === 7) return;
  const base = baseSceneKey();
  lookBack = !lookBack;
  const nextKey = backdrop();
  if (view.key !== nextKey) {
    view.set(nextKey, true, lookBack ? -1 : 1);
  } else {
    view.pan(lookBack ? -120 : 120, 0);
  }
  sound.update(audioEnv());
  renderPaths();
  if (lookBack) {
    observe(
      LOOKBACK_NOTES[base] ||
        "你回头张望了一眼身后的雨幕，风声与湖水的方向随之倒转。",
    );
  } else {
    observe("你转回身，继续面向前方的雨湖。");
  }
}
function pickupItem(it) {
  const got = bag.pickup(it.id);
  if (!got) return;
  sound.playPickup(false);
  remember("item-" + got.id, "拾得物品 · " + got.name + "（" + got.foundAt + "）");
  observe("已收入背包 · " + got.name + " — " + got.pickupPrompt);
  refresh();
  save();
}
function renderPaths() {
  const el = $("paths");
  if (!el) return;
  if (
    mode !== "play" ||
    camera ||
    flying() ||
    step === 7 ||
    handset.open ||
    packOpen
  ) {
    el.hidden = true;
    return;
  }
  const base = baseSceneKey();
  const routes = ROUTES[base] || [];
  const canBack = Boolean(LOOKBACK_NOTES[base]);
  const pickups =
    guideMode === "standard" ? bag.scenePickups(base) : [];
  if (!routes.length && !canBack && !pickups.length) {
    el.hidden = true;
    return;
  }
  el.replaceChildren();
  for (const r of routes) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.route = r.to;
    b.textContent = r.label;
    b.onclick = () => walkTo(r.to, r.dir);
    el.append(b);
  }
  if (canBack) {
    const b = document.createElement("button");
    b.type = "button";
    b.id = "lookback";
    b.className = "back-btn";
    b.setAttribute("aria-pressed", String(lookBack));
    b.textContent = lookBack ? "转回前方" : "回头看";
    b.onclick = toggleLookBack;
    el.append(b);
  }
  for (const it of pickups) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pick-btn";
    b.dataset.pickup = it.id;
    b.textContent = "拾取 · " + it.name;
    b.onclick = () => pickupItem(it);
    el.append(b);
  }
  el.hidden = false;
}
function renderPack() {
  const el = $("pack");
  if (!el) return;
  const open = packOpen && mode === "play" && !camera && !flying();
  el.hidden = !open;
  if ($("bagBtn")) {
    $("bagBtn").setAttribute("aria-pressed", String(open));
    $("bagBtn").textContent = bag.items.length
      ? "背包 · " + bag.items.length
      : "背包";
  }
  if (!open) return;
  el.replaceChildren();
  const head = document.createElement("div");
  head.className = "pack-head";
  const title = document.createElement("b");
  title.textContent = "随身背包 · " + bag.items.length + " 件";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "收起";
  closeBtn.onclick = () => {
    packOpen = false;
    bag.combineFrom = null;
    renderPack();
    renderPaths();
  };
  head.append(title, closeBtn);
  el.append(head);

  if (!bag.items.length) {
    const empty = document.createElement("div");
    empty.className = "pack-empty";
    empty.textContent =
      "背包里暂时空空如也。沿着环湖公路、旧石阶、山林深处或废弃码头探索，点按环境物件即可拾取并尝试两两组合。";
    el.append(empty);
    return;
  }

  if (!bag.selected || !bag.has(bag.selected)) bag.selected = bag.items[0];
  const grid = document.createElement("div");
  grid.className = "pack-grid";
  for (const id of bag.items) {
    const it = ITEMS[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.item = id;
    btn.className =
      "pack-item" +
      (bag.selected === id ? " sel" : "") +
      (bag.combineFrom === id ? " comb" : "");
    const nm = document.createElement("span");
    nm.textContent = it.name;
    const sub = document.createElement("small");
    sub.textContent = it.crafted ? "已组合装备" : "拾于 · " + it.foundAt;
    btn.append(nm, sub);
    btn.onclick = () => {
      if (bag.combineFrom && bag.combineFrom !== id) {
        const res = bag.combine(bag.combineFrom, id);
        if (res) {
          sound.playPickup(true);
          remember("craft-" + res.item.id, "组合装备 · " + res.item.name);
          observe(res.note);
          save();
        } else {
          bag.combineFrom = null;
          observe("这两样东西暂时派不上一起的用场。");
        }
        renderPack();
        return;
      }
      bag.selected = id;
      renderPack();
    };
    grid.append(btn);
  }
  el.append(grid);

  const cur = ITEMS[bag.selected];
  if (cur) {
    const det = document.createElement("div");
    det.className = "pack-detail";
    const h = document.createElement("b");
    h.textContent = cur.name;
    const p = document.createElement("div");
    p.textContent = bag.combineFrom
      ? "请点击背包里另一件物品进行组合（或再点下方取消）。"
      : cur.desc;
    const acts = document.createElement("div");
    acts.className = "pack-actions";
    if (!cur.crafted && bag.items.length >= 2) {
      const cb = document.createElement("button");
      cb.type = "button";
      cb.id = "pack-combine";
      cb.textContent = bag.combineFrom === cur.id ? "取消组合" : "尝试组合";
      cb.onclick = () => {
        bag.combineFrom = bag.combineFrom === cur.id ? null : cur.id;
        renderPack();
      };
      acts.append(cb);
    }
    if (bag.canUseAt(cur.id, view.key)) {
      const ub = document.createElement("button");
      ub.type = "button";
      ub.id = "pack-use";
      ub.textContent = "在此处使用";
      ub.onclick = () => {
        const res = bag.useAt(cur.id, view.key);
        if (!res) return;
        sound.playPickup(true);
        if (cur.id === "lens_wrap" && view.key === "cabin") {
          view.wipe(0.5, 0.42);
        }
        remember("use-" + cur.id + "-" + view.key, res.text);
        packOpen = false;
        renderPack();
        renderPaths();
        save();
      };
      acts.append(ub);
    }
    det.append(h, p);
    if (acts.children.length) det.append(acts);
    el.append(det);
  }
}
function togglePack() {
  if (mode !== "play" || flying() || camera) return;
  packOpen = !packOpen;
  bag.combineFrom = null;
  if (packOpen) {
    atmoOpen = false;
    handset.close();
    syncAtmo();
  }
  renderPack();
  renderPaths();
}
$("bagBtn").onclick = togglePack;
const family = new FamilyLife();
function echoCtx() {
  return {
    outing,
    family: family.exportState(),
    bag: bag.exportState(),
    visitedWild,
    collection,
    handset: handset.exportState(),
  };
}
function familyCtx() {
  const { phase, storm } = currentEnv();
  return {
    phase,
    storm,
    outing,
    handset: handset.exportState(),
    bag: bag.exportState(),
    visitedWild,
    archiveRuns: archive.data.runs,
    viewKey: view.key,
    place,
    step,
  };
}
function renderBanter(b) {
  const el = $("banter");
  if (!el) return;
  if (!b || mode !== "play" || camera || flying() || handset.open) {
    el.hidden = true;
    return;
  }
  el.replaceChildren();
  const txt = document.createElement("span");
  const who = document.createElement("b");
  who.textContent = b.speaker;
  txt.append(who, b.text);
  el.append(txt);
  if (b.invite) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = b.invite;
    btn.onclick = () => {
      el.hidden = true;
      talkTo(b.who);
    };
    el.append(btn);
  }
  el.hidden = false;
}
function talkTo(who) {
  if (!["play", "dialog"].includes(mode)) return;
  const f = family.frameFor(who, view.key);
  if (f) view.focusOn(...f);
  const scene = family.interaction(who, familyCtx());
  const opts = scene.options.map((opt) => [
    opt.label,
    () => {
      family.recordChoice(who, opt.tagKey, opt.tagVal);
      const whoName = { wife: "林岚（妻子）", daughter: "宁溪（女儿）", son: "小满" }[who];
      handset.pushFamilyMessage(whoName, opt.chat);
      const entry = {
        key: "fam-" + opt.tagKey,
        label: describe(),
        text: scene.title.split("　")[0] + " · " + opt.tagVal,
      };
      const idx = moments.findIndex((m) => m.key === entry.key);
      if (idx < 0) moments.push(entry);
      else moments[idx] = entry;
      save();
      dialog(scene.title, opt.reply, [
        [
          "回到营地",
          () => {
            view.clearFocus();
            play();
            observe("已记下家人互动　·　" + opt.tagVal);
          },
        ],
      ]);
    },
  ]);
  dialog(scene.title, scene.body, [
    ...opts,
    [
      "待会儿再聊",
      () => {
        view.clearFocus();
        play();
      },
    ],
  ]);
}
function openKin() {
  if (mode !== "play" || flying() || camera) return;
  const list = family.summary(familyCtx());
  const body = list
    .map((m) => `【${m.name} · ${m.mood}】\n${m.status}`)
    .join("\n\n");
  dialog("家人近况与闲聊", body, [
    ...list.map((m) => ["和" + m.short + "聊聊", () => talkTo(m.id)]),
    ["返回", () => play()],
  ]);
}
$("kin").onclick = openKin;
function knock(count) {
  sound.knock(count);
}
function openArchive(fromHome = false) {
  sound.playPageTurn();
  if (!fromHome) archive.syncStamps(echoCtx());
  dialog("往日手记　·　记忆回响", archive.summaryText(), [
    [
      archive.data.echoEnabled ? "关闭二周目回响" : "开启二周目回响",
      () => {
        archive.setEchoEnabled(!archive.data.echoEnabled);
        openArchive(fromHome);
      },
    ],
    [fromHome ? "返回标题" : "返回营地", () => (fromHome ? change("home") : play())],
  ]);
}
$("archiveBtn").onclick = () => openArchive(true);
function dialog(title, body, arr) {
  clearObserve();
  change("dialog");
  $("speaker").textContent = title;
  $("story").hidden = false;
  $("story").textContent = body;
  $("opts").replaceChildren();
  modal.querySelector(".panel").scrollTop = 0;
  for (const [label, fn] of arr) {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    $("opts").append(b);
  }
  sound.speak(title, body);
}
function start() {
  away = false;
  wild = null;
  lookBack = false;
  guideMode = "standard";
  cinemaView = false;
  stopInertia();
  visitedWild = [];
  packOpen = false;
  outing = {};
  collection = {};
  climate = { time: null, weather: null };
  atmoOpen = false;
  handset.reset();
  family.reset();
  bag.reset();
  sound.setSpatial(true);
  lakeClock = lock = 0;
  lockStage = -1;
  light.visible = false;
  step = 0;
  visit("home");
  answer = false;
  photo = "";
  roll = [];
  moments = [];
  notes = [];
  audio();
  turned = false;
  code = 0;

  step = 0;
  channel = 0;
  heard = false;
  light.visible = false;
  try {
    if (!history.state?.rainlake) history.pushState({ rainlake: true }, "");
  } catch {}

  dialog(
    "雨湖营地　·　17:40",
    "雨下起来了。你刚把两个帐篷支好，妻子就从天幕下探出头。\n“老公，帮我摆一下碗筷。小满跟姐姐在湖边，你等下叫他回来吃饭。”" +
      archive.openingEcho(),
    [["卷起袖子", () => play(0)]],
  );
}
$("start").onclick = start;
function radio() {
  let freq = ["88.4", "94.7", "103.2"][channel];
  if (channel === 1) heard = true;
  dialog(
    "FM　" + freq + " MHz",
    [
      "沙沙声里夹着一段天气预报。\n“今天白天到夜间，晴。雨湖水库……能见度良好。”",
      "“雨湖水文站，六月十七日。测深缆已放尽，仍未触底。若听到水下有人呼救，请勿回应。”\n你看了眼表。今天是十月四日。",
      "“爸爸，爸爸……”\n你按住电源键，声音却还在继续。",
    ][channel],
    [
      [
        "换台",
        () => {
          channel = (channel + 1) % 3;
          radio();
        },
      ],
      [
        heard ? "带走记录" : "离开",
        () => {
          if (!heard) return play(2);
          notes[3] = "18:27　水文站 · 旧频道的警告";
          turned = false;

          knock(2);
          dialog(
            "车窗　·　背后",
            "“爸爸，过来一下。”\n车窗里映出一顶黄帽子。你明明看见小满回了餐桌。",
            [["放下收音机", () => play(7)]],
          );
        },
      ],
    ],
  );
}
function choose(v) {
  answer = v;
  notes[4] = "18:36　钥匙 · " + (v ? "桌边" : "湖边");
  play(3);
}
function ending(good) {
  const ctx = echoCtx();
  const echo = archive.composeEpilogueEcho(ctx);
  if (good && !answer) {
    const title = "尾声　·　空车";
    archive.recordEnding("e3", title, ctx);
    return dialog(
      title,
      "敲击声停了。你们四个人赶到车边，只剩地上的两行轮印，一直延伸到水里。\n妻子握紧你的手。山路尽头，驶来一辆亮着雾灯的车。" +
        echo,
      [
        ["重玩", start],
        ["返回标题", () => change("home")],
      ],
    );
  }
  const title = good ? "结局一　·　四人归途" : "结局二　·　第五位乘客";
  archive.recordEnding(good ? "e1" : "e2", title, ctx);
  dialog(
    title,
    (good
      ? "你用指节敲响木栏。岸上传来两声清脆的回应。\n“小满在我这儿！”妻子冲你挥手。你退回岸上，一家四口连夜离开了雨湖。\n第二天，女儿发现航拍录像的最后一帧，那只眼睛还在看着公路。"
      : "“爸爸在这儿。”\n湖面安静了。妻子发来消息，说两个孩子早就坐进了车里。\n回程时，后排的小满睡得很熟。后备厢里，有个一模一样的声音问你，怎么不开灯。") +
      echo,
    [
      ["重玩序章", start],
      ["返回标题", () => change("home")],
    ],
  );
}
function interact() {
  if (mode !== "play") return;
  if (camera) return shoot();
  if (away) return keepsake();
  if (!ready()) return;
  switch (step) {
    case 6:
      phone();
      break;
    case 7:
      knock(1);
      dialog(
        "湖岸　·　雨衣",
        "远处的孩子只敲了一下。\n“爸，别理桌边那个，他把我的帽子拿走了。”",
        [["先去餐桌", () => play(8)]],
      );
      break;
    case 8:
      knock(2);
      dialog(
        "餐桌　·　两顶黄帽子",
        "你在桌沿敲出约好的节奏。身边的孩子回敲两下。湖边又响起孤零零的一声。\n你把车钥匙交给谁？",
        [
          ["桌边的孩子", () => choose(true)],
          ["湖边的孩子", () => choose(false)],
        ],
      );
      break;
    case 9:
      notes[5] = "18:51　东岸 · 成排屋脊";
      dialog(
        "声呐　·　第一次拼接",
        "一排青瓦从噪点里显了出来。机身没动，瓦当上的水草却齐齐倒向湖心。",
        [["切换声呐视图", () => play(10)]],
      );
      break;
    case 10:
      notes[6] = "18:56　旧碑 · 有呼莫应";
      dialog(
        "旧渡口　·　石碑",
        "“水下有街，街上无灯。亲人来唤，莫应其声。”\n碑后是一条石道，尽头的黑影压过了两排屋顶。",
        [["沿石道追踪", () => play(4)]],
      );
      break;
    case 0:
      notes = ["17:40　晚餐 · 桌上的水迹"];
      dialog(
        "妻子　·　晚餐",
        "“一、二、三、四……怎么还多一双筷子？”\n她把那双湿透的竹筷挑出来。桌布上留下一小摊水。\n“算了，你快去看看小满。”",
        [["去湖边", () => play(1)]],
      );
      break;
    case 1:
      code = rand() > 0.5 ? 3 : 4;
      notes[1] = "18:05　约定 · " + code + " 下，回两下";
      knock(code);
      dialog(
        "小满　·　我们的暗号",
        "“爸爸，还记得咱们捉迷藏的暗号吗？你敲" +
          code +
          "下，我就回你两下。这样就知道是你啦。”\n他忽然看向湖心。\n“刚刚下面也有人敲，可他总是敲错。”\n远处，车头的收音机自己响了。",
        [
          ["再听一遍", () => knock(code)],
          [
            "让他回妈妈身边",
            () => {
              play(6);
            },
          ],
        ],
      );
      break;
    case 2:
      radio();
      break;
    case 3:
      dialog(
        "女儿　·　异常影像",
        "“爸，刚刚我拍到湖底有条山脊。你看这两张照片，才隔了十秒，它就从湖东边挪到了西边。”\n她把遥控器塞到你手里。雨水打在屏幕上。",
        [
          [
            "升空查看",
            () => {
              x = 0.5;
              z = 0.79;

              light.visible = false;
              play(9);
            },
          ],
        ],
      );
      break;
    case 4:
      change("film");
      ensureClipBlob();
      clip.currentTime = 0;
      clip.muted = muted;
      clip.play().catch(() => {
        if (mode === "film") clip.controls = true;
      });
      break;
    case 5:
      knock(1);
      dialog(
        "栈桥下　·　19:07",
        "木板下传来小满的声音。\n“爸爸，我好冷。你说句话，我就知道往哪儿游了。”\n隔着雨声，你听见岸上也有人在喊你。",
        [
          ["出声回应", () => ending(false)],
          ...[3, 4].map((n) => [
            "敲" + n + "下木栏",
            () => {
              knock(n);
              ending(n === code);
            },
          ]),
        ],
      );
      break;
  }
}
function land() {
  if (mode !== "film") return;
  clip.pause();

  step = 5;
  visit("dock");
  dialog(
    "图传中断",
    "无人机断开了连接。女儿跑回营地找妈妈。\n一道小小的手电光从栈桥底下一闪而过。",
    [["走上栈桥", () => play(5)]],
  );
}
let clipUpgraded = false;
function ensureClipBlob() {
  if (clipUpgraded) return;
  const raw = clip.getAttribute("src") || "";
  if (!raw.startsWith("data:video/")) {
    clipUpgraded = true;
    return;
  }
  const idx = raw.indexOf(";base64,");
  if (idx < 0) return;
  try {
    const mime = raw.slice(5, idx) || "video/mp4";
    const bin = atob(raw.slice(idx + 8));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    clip.src = URL.createObjectURL(new Blob([bytes], { type: mime }));
    clipUpgraded = true;
  } catch {}
}
clip.onended = land;
$("skip").onclick = land;

function backdrop() {
  const base = baseSceneKey();
  if (lookBack && BACK_VIEWS[base]) return BACK_VIEWS[base];
  return base;
}
function align() {
  let name = backdrop();
  if (view.key !== name) view.set(name);
  if (flying()) {
    view.zoom = 2.8;
    view.fx = x;
    view.fy = z;
    view.layout();
  }
}
function visit(id) {
  const prevKey = view.key;
  stopInertia();
  away = false;
  wild = null;
  lookBack = false;
  packOpen = false;
  clearObserve();
  place = id;
  view.set(id === "home" && mode === "home" ? "home" : backdrop());
  if (mode === "play") {
    if (disturbed() && innerWidth < innerHeight) {
      view.fx = 0.81;
      view.layout();
    }
    sound.update(audioEnv());
    sound.playFootstep(prevKey, view.key);
    refresh();
    save();
  }
}
function save() {
  $("storage").hidden = true;
  const data = {
    step,
    place,
    notes,
    photo,
    code,
    channel,
    heard,
    answer,
    turned,
    x,
    z,
    muted,
    lit: light.visible,
    moments,
    away,
    outing,
    collection,
    climate,
    handset: handset.exportState(),
    family: family.exportState(),
    acoustics: sound.exportState(),
    bag: bag.exportState(),
    explore: {
      wild,
      visitedWild,
      guideMode,
    },
    caption: roll.at(-1)?.label,
    previous: roll.slice(0, -1),
  };
  for (;;) {
    try {
      localStorage.setItem(saveKey, JSON.stringify(data));
      $("resume").hidden = false;
      return;
    } catch {
      if (data.previous.length) {
        $("storage").hidden = false;
        $("storage").textContent = "存储空间不足，较早的照片请先保存到设备。";
        data.previous.shift();
        continue;
      }
      if (data.photo) {
        $("storage").hidden = false;
        $("storage").textContent = "照片仅本次可见，请保存到设备。";
        data.photo = "";
        continue;
      }
      $("storage").hidden = false;
      $("storage").textContent = "浏览器无法保存进度，照片请另存。";
      if (data.collection) {
        delete data.collection;
        continue;
      }
      $("resume").hidden = true;
      return;
    }
  }
}
function resume() {
  try {
    let d = JSON.parse(localStorage.getItem(saveKey));
    if (
      !d ||
      !tasks[d.step] ||
      !Object.hasOwn(locations, d.place) ||
      !Array.isArray(d.notes)
    )
      throw Error();
    ({
      step,
      place,
      notes,
      photo,
      code,
      channel,
      heard,
      answer,
      turned,
      x,
      z,
      muted,
    } = d);
    outing = d.outing || {};
    away = !!d.away && available();
    collection = d.collection || {};
    climate =
      d.climate && typeof d.climate === "object"
        ? {
            time:
              d.climate.time === null || [0, 1, 2, 3].includes(d.climate.time)
                ? d.climate.time
                : null,
            weather:
              d.climate.weather === null ||
              [0, 1, 2].includes(d.climate.weather)
                ? d.climate.weather
                : null,
          }
        : { time: null, weather: null };
    atmoOpen = false;
    handset.loadState(d.handset);
    family.loadState(d.family);
    sound.loadState(d.acoustics);
    bag.loadState(d.bag);
    if (d.explore && typeof d.explore === "object") {
      wild = wildLocations[d.explore.wild] ? d.explore.wild : null;
      visitedWild = Array.isArray(d.explore.visitedWild)
        ? d.explore.visitedWild.filter((k) => Boolean(wildLocations[k]))
        : [];
      guideMode = d.explore.guideMode === "minimal" ? "minimal" : "standard";
    } else {
      wild = null;
      visitedWild = [];
      guideMode = "standard";
    }
    lookBack = false;
    packOpen = false;
    lock = lakeClock = 0;
    lockStage = -1;
    moments = Array.isArray(d.moments) ? d.moments : [];
    roll = Array.isArray(d.previous)
      ? d.previous
          .slice(-5)
          .filter((pic) => pic?.src?.startsWith("data:image/jpeg"))
      : [];
    if (photo?.startsWith("data:image/jpeg"))
      roll.push({ src: photo, label: d.caption || "旧照片" });
    light.visible = d.lit;
    audio();
    try {
      if (!history.state?.rainlake) history.pushState({ rainlake: true }, "");
    } catch {}
    play();
  } catch {
    start();
  }
}
function change(next) {
  keys.clear();
  drag = null;
  atmoOpen = false;
  packOpen = false;
  handset.close();
  $("banter").hidden = true;
  if ($("pack")) $("pack").hidden = true;
  if ($("paths")) $("paths").hidden = true;
  clearObserve();
  if (next !== "dialog") sound.stopVoice();
  mode = next;
  $("diary").hidden = true;
  if ($("echoes")) $("echoes").hidden = true;
  $("book").hidden = true;
  $("book").open = false;
  view.disturbed = false;
  modal.removeAttribute("data-journal");
  view.exposure = 0;
  camera = false;
  fingers.clear();
  pinch = null;
  $("roll").hidden = $("moments").hidden = true;
  $("moments").open = false;
  $("finder").hidden = true;
  hud.hidden = next !== "play";
  modal.hidden = next !== "dialog";
  $("home").hidden = next !== "home";
  $("film").hidden = next !== "film";
  if (next !== "play") {
    cinemaView = false;
    stopInertia();
    document.body.classList.remove("cinema-view");
    if ($("cinemaExit")) $("cinemaExit").hidden = true;
  }
  if (next === "home") {
    away = false;
    wild = null;
    lookBack = false;
    light.visible = false;
    view.set("home");
    place = "home";
  }
  sound.setMuted(muted);
  sound.setMaster(
    ["home", "film"].includes(next)
      ? 0
      : step === 2 && next === "play"
        ? 0.055
        : 1,
  );
}
function play(i = step) {
  step = i;
  change("play");
  align();
  refresh();
  save();
}
function turn() {
  if (step !== 7 || mode !== "play" || camera) return;
  turned = !turned;
  visit(turned ? "shore" : "car");
}
function ready() {
  if (away || wild) return false;
  if (flying())
    return Math.hypot(x - scans[step][0], z - scans[step][1]) < 0.036;
  return place === target[step] && (step !== 7 || turned);
}
function refresh() {
  const air = flying(),
    [time, goal] = tasks[step];
  if (air || camera) cinemaView = false;
  document.body.classList.toggle("minimal-guide", guideMode === "minimal");
  document.body.classList.toggle("cinema-view", cinemaView);
  if ($("cinemaExit")) $("cinemaExit").hidden = !cinemaView;
  $("time").textContent =
    (air ? "航拍　·　12 m" : titles[chapter[step]]) +
    "　 /　" +
    time +
    (air ? "" : "　·　" + envTag());
  $("goal").textContent = camera
    ? "手机取景　·　点按测光"
    : wild
      ? wildLocations[wild] + "　·　自由调查"
      : guideMode === "minimal" && !air
        ? (away ? corner()[2] : locations[place]) + "　·　自由探索"
        : goal;
  $("detour").hidden = camera || !available();
  $("kin").hidden = camera || air || step === 7;
  $("bagBtn").hidden = camera || air || step === 7;
  if (!$("bagBtn").hidden) {
    $("bagBtn").textContent = bag.items.length
      ? "背包 · " + bag.items.length
      : "背包";
  }
  if (!$("kin").hidden) {
    const here = family.presentHere(place, view.key, step);
    $("kin").textContent = here.length ? "家人 · 闲聊" : "惦记家人";
  }
  if (!camera && available()) {
    $("detour").textContent = away
      ? "‹　返回" + locations[place]
      : corner()[1] + "　›";
    if (away) $("goal").textContent = corner()[2] + "　·　自由探索";
  }
  $("finder").hidden = !camera;
  updateMag();
  $("scan").hidden = !air;
  $("tools").querySelector("#phone").hidden =
    $("smart").hidden =
    $("lamp").hidden =
    $("climate").hidden =
      air;
  $("phone").setAttribute("aria-pressed", camera);
  $("smart").setAttribute("aria-pressed", handset.open);
  $("lamp").setAttribute("aria-pressed", light.visible);
  syncAtmo();
  renderPack();
  renderPaths();
  $("turn").hidden = step !== 7 || camera || turned;
  $("zoom").hidden = air;
  $("nav").hidden = air || camera || step === 7;
  for (const b of $("nav").children) {
    b.className =
      !wild && b.dataset.key === place
        ? "here"
        : b.dataset.key === target[step]
          ? "next"
          : "";
  }
  $("hint").textContent = air
    ? "拖动空移或按 WASD 飞行　·　让十字对准回波"
    : camera
      ? "拖动取景　·　滚轮或 ＋ － 变焦　·　再点手机退出"
      : "点击地点移动　·　拖动环视　·　点按景物细看　·　E 互动";
  buttons();
}
function buttons() {
  const b = $("act"),
    valid = away || camera || ready();
  b.hidden = !valid;
  if (!valid) return;
  let [u, v] =
    away || flying() || camera ? [0.5, 0.73] : view.screen(...sites[step]);
  if (away && !camera && innerWidth > 950) {
    [u, v] = {
      tea: [0.68, 0.68],
      cabin: [0.47, 0.54],
      trail: [0.38, 0.65],
      shallow: [0.76, 0.66],
      inside: [0.78, 0.69],
    }[view.key];
  }
  if (!away && !flying() && !camera && step === 6) v += 0.13;
  b.style.left =
    clamp(
      u * 100,
      Math.min(42, (innerWidth < 681 ? 12900 : 10400) / innerWidth),
      100 - Math.min(42, (innerWidth < 681 ? 12900 : 10400) / innerWidth),
    ) + "%";
  b.style.top = clamp(v * 100, 32, innerHeight < 480 ? 65 : 74) + "%";
  const label =
    away && !camera ? corner()[3] : camera ? "拍摄" : tasks[step][4];
  if (b.textContent !== label) b.textContent = label;
}
function lamp() {
  if (flying() || mode !== "play") return;
  light.visible = !light.visible;
  sound.playSwitch(light.visible);
  refresh();
}
function phone() {
  if (mode !== "play" || flying()) return;
  camera = !camera;
  stopInertia();
  if (camera) {
    cinemaView = false;
    atmoOpen = false;
    packOpen = false;
    handset.close();
  }
  view.exposure = 0;
  clearObserve();
  resetFocus();
  if (camera && disturbed() && !collection.water) {
    view.fx = 0.82;
    view.fy = 0.55;
    view.zoom = 2.35;
    view.layout();
  }
  if (camera && ready() && step === 6) {
    view.fx = 0.52;
    view.fy = 0.54;
    view.zoom = 1.45;
    view.layout();
  }
  refresh();
}
function shoot() {
  const thumb = document.createElement("canvas");
  const rect = $("finder").getBoundingClientRect();
  const ratio = Math.min(
    view.w / innerWidth,
    1024 / Math.max(rect.width, rect.height),
  );
  thumb.width = Math.round(rect.width * ratio);
  thumb.height = Math.round(rect.height * ratio);
  view.prev = null;
  render(performance.now());
  const sx = view.w / innerWidth,
    sy = view.h / innerHeight;
  thumb
    .getContext("2d")
    .drawImage(
      canvas,
      rect.x * sx,
      rect.y * sy,
      rect.width * sx,
      rect.height * sy,
      0,
      0,
      thumb.width,
      thumb.height,
    );
  const before = Object.keys(collection).length;
  sound.playShutter();
  collect(thumb);
  photo = thumb.toDataURL("image/jpeg", 0.91);
  roll.push({ src: photo, label: describe() });
  if (roll.length > 6) roll.shift();
  camera = false;
  save();
  if (step === 6 && place === "tent") {
    const [u, v] = view.screen(0.52, 0.54);
    if (Math.abs(u - 0.5) > 0.24 || Math.abs(v - 0.5) > 0.24) {
      dialog("取景提示", "请把木箱上的纸片移到画面中央。", [
        [
          "重新取景",
          () => {
            play();
            phone();
          },
        ],
      ]);
    } else {
      notes[2] = "18:14　木箱 · 旧水位刻度和渡口收据";
      dialog(
        "手机　·　放大查看",
        "箱盖上夹着一张发脆的船票。背面印着一行小字：“旧渡口，末班船十八点一刻。”\n雨还在落，你却听不见雨声了。",
        [
          [
            "去车头",
            () => {
              play(2);
              visit("car");
            },
          ],
        ],
      );
    }
    showPhoto();
  } else {
    journal();
    if (Object.keys(collection).length > before) {
      $("speaker").textContent = "已收录　·　" + moments.at(-1).label;
      $("book").open = true;
    }
  }
}
function showPhoto() {
  if (!roll.length) return;
  $("roll").hidden = false;
  displayPic(roll.length - 1);
}
function displayPic(n) {
  selected = clamp(n, 0, roll.length - 1);
  const pic = roll[selected];
  $("album").src = $("big").src = $("download").href = pic.src;
  $("download").download =
    "雨湖-" +
    pic.label.replace(/[^0-9一-龥]/g, "") +
    "-" +
    (selected + 1) +
    ".jpg";
  $("caption").textContent = $("stampPic").textContent =
    pic.label + "　" + (selected + 1) + " / " + roll.length;
  $("older").disabled = $("prevPic").disabled = selected === 0;
  $("newer").disabled = $("nextPic").disabled = selected === roll.length - 1;
}
$("older").onclick = $("prevPic").onclick = () => displayPic(selected - 1);
$("newer").onclick = $("nextPic").onclick = () => displayPic(selected + 1);
$("preview").onclick = () => $("viewer").showModal();
$("closePic").onclick = () => $("viewer").close();
$("download").addEventListener(
  "touchend",
  (e) => {
    const t = e.changedTouches[0];
    if (
      t &&
      document.elementFromPoint(t.clientX, t.clientY) === $("download")
    ) {
      e.preventDefault();
      $("download").click();
    }
  },
  { passive: false },
);
let slide = null;
$("big").onpointerdown = (e) => {
  if (!e.isPrimary) return;
  slide = { x: e.clientX, y: e.clientY };
  $("big").setPointerCapture(e.pointerId);
};
$("big").ondragstart = (e) => e.preventDefault();
$("big").onpointercancel = () => (slide = null);
$("big").onpointerup = (e) => {
  if (!slide || !e.isPrimary) return;
  const dx = e.clientX - slide.x,
    dy = e.clientY - slide.y;
  if (Math.abs(dx) > 35 && Math.abs(dx) > 1.3 * Math.abs(dy))
    displayPic(selected - Math.sign(dx));
  slide = null;
};
$("viewer").onkeydown = (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    displayPic(selected + (e.key === "ArrowRight" ? 1 : -1));
  }
};
function showMoments() {
  if (!moments.length) return;
  $("moments").hidden = false;
  $("moments").querySelector("summary").textContent =
    "沿途随记　" + moments.length + " 则";
  $("entries").replaceChildren();
  for (const { label, text } of moments.slice().reverse()) {
    const p = document.createElement("p"),
      stamp = document.createElement("small");
    stamp.textContent = label;
    p.append(stamp, text);
    $("entries").append(p);
  }
}
function showEchoes() {
  const box = $("echoes");
  if (!box) return;
  const lines = archive.composeMemoryLines(echoCtx());
  box.hidden = !lines.length;
  if (!lines.length) return;
  box.open = false;
  box.firstElementChild.textContent = "记忆回响　" + lines.length + " 处";
  box.lastElementChild.textContent = lines.join("\n");
}
function journal() {
  if (mode !== "play") return;
  sound.playPageTurn();
  archive.syncStamps(echoCtx());
  dialog(
    "手机　/　调查记录",
    notes.filter(Boolean).join("\n") ||
      "点按身边的物件写下随记，或用手机拍照。相册保留最近六张。",
    [["返回", () => play()]],
  );
  if (roll.length || moments.length) $("story").hidden = !notes.some(Boolean);
  showPhoto();
  showMoments();
  diary();
  showEchoes();
  notebook();
  modal.dataset.journal = "yes";
}
function pause() {
  if (mode !== "play") return;
  save();
  dialog(
    "暂停　·　" + tasks[step][0],
    tasks[step][1] +
      "。\n" +
      (flying()
        ? "拖动画面或用方向键移动无人机，跟随箭头，直到回波对准中心。"
        : "点击下方地点切换视角，拖动观察。菱形标出当前目标。用手机拍照，打开记录查看。") +
      "\n" +
      ($("resume").hidden
        ? "当前浏览器未允许保存。"
        : "进度已保存在当前浏览器。"),
    [
      ["继续", () => play()],
      ["往日手记", () => openArchive(false)],
      [
        muted ? "开启声音" : "静音",
        () => {
          muted = !muted;
          play();
        },
      ],
      ["返回标题", () => change("home")],
    ],
  );
}
for (const [id, title] of Object.entries(locations)) {
  const b = document.createElement("button");
  b.dataset.key = id;
  b.textContent = title;
  b.onclick = () => visit(id);
  $("nav").append(b);
}
function updateMag() {
  if (camera)
    $("mag").textContent =
      view.zoom.toFixed(1) +
      "×　" +
      (view.exposure > 0 ? "+" : "") +
      view.exposure.toFixed(1) +
      " EV";
}
function resetFocus() {
  clearTimeout(focusTimer);
  $("focus").style.left = $("focus").style.top = "50%";
}
function zoom(d, u = 0.5, v = 0.5, du = 0, dv = 0) {
  if (mode !== "play" || flying()) return;
  stopInertia();
  view.clearFocus();
  const [a, b] = view.local(u - du, v - dv);
  view.zoom = clamp(view.zoom * d, 1, 3);
  view.layout();
  view.fx = a + ((0.5 - u) * view.w) / view.iw;
  view.fy = b + ((0.5 - v) * view.h) / view.ih;
  view.layout();
  updateMag();
}
function span() {
  const [a, b] = fingers.values();
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    r: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
  };
}
function move(dx, dy) {
  if (flying()) {
    x = clamp(x - ((dx / innerWidth) * view.w) / view.iw, 0.12, 0.88);
    z = clamp(z - ((dy / innerHeight) * view.h) / view.ih, 0.16, 0.84);
    align();
  } else view.pan(dx, dy);
}
$("resume").onclick = resume;
$("act").onclick = interact;
$("turn").onclick = turn;
$("lamp").onclick = lamp;
$("smart").onclick = () => {
  if (mode !== "play" || flying() || camera) return;
  handset.toggle();
};
$("climate").onclick = () => {
  if (mode !== "play" || flying() || camera) return;
  handset.close();
  packOpen = false;
  renderPack();
  atmoOpen = !atmoOpen;
  syncAtmo();
  renderPaths();
};
$("atmo").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "strike") {
    view.triggerLightning(0.92);
    observe("远山一道冷电掠过，几秒后传来低沉雷声。");
    return;
  }
  if (b.dataset.time !== undefined) {
    climate.time = b.dataset.time === "auto" ? null : Number(b.dataset.time);
    refresh();
    save();
  } else if (b.dataset.weather !== undefined) {
    climate.weather =
      b.dataset.weather === "auto" ? null : Number(b.dataset.weather);
    refresh();
    save();
  } else if (b.dataset.spatial !== undefined) {
    sound.setSpatial(b.dataset.spatial === "1");
    syncAtmo();
    save();
  } else if (b.dataset.guide !== undefined) {
    guideMode = b.dataset.guide === "minimal" ? "minimal" : "standard";
    refresh();
    save();
    observe(
      guideMode === "minimal"
        ? "已切换弱化指引：仅靠环境细节、手机地图与声音自主探索。"
        : "已恢复标准指引。",
    );
  } else if (b.dataset.cinema !== undefined) {
    setCinemaView(!cinemaView);
    if (cinemaView) observe("纯观景模式 · 点右下角退出");
  } else if (b.dataset.music !== undefined) {
    sound.setMusic(!sound.music);
    syncAtmo();
    save();
    observe(sound.music ? "已开启雨湖轻配乐。" : "已关闭轻配乐，仅保留纯粹自然雨声。");
  } else if (b.dataset.voice !== undefined) {
    sound.setVoice(!sound.voice);
    syncAtmo();
    save();
    observe(sound.voice ? "已开启中文语音朗读（随对白触发）。" : "已关闭中文语音朗读。");
  }
};
$("cinemaExit").onclick = () => setCinemaView(false);
$("phone").onclick = phone;
$("journal").onclick = journal;
$("pause").onclick = pause;
$("plus").onclick = () => zoom(1.24);
$("minus").onclick = () => zoom(1 / 1.24);
$("act").addEventListener(
  "touchend",
  (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    if (t && document.elementFromPoint(t.clientX, t.clientY) === $("act"))
      interact();
  },
  { passive: false },
);
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom(
    e.deltaY > 0 ? 0.9 : 1.12,
    e.clientX / innerWidth,
    e.clientY / innerHeight,
  );
};
canvas.onpointerdown = (e) => {
  sound.resume();
  if (mode !== "play") return;
  stopInertia();
  if (atmoOpen) {
    atmoOpen = false;
    syncAtmo();
  }
  if (fingers.size >= (flying() ? 1 : 2)) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  if (fingers.size === 2) {
    pinch = span();
    drag = null;
    return;
  }
  view.aimBeam(e.clientX / innerWidth, e.clientY / innerHeight);
  const now = performance.now();
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    total: 0,
    vx: 0,
    vy: 0,
    t: now,
  };
};
canvas.onpointermove = (e) => {
  if (mode !== "play") return;
  view.aimBeam(e.clientX / innerWidth, e.clientY / innerHeight);
  if (fingers.has(e.pointerId)) {
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch) {
      const now = span();
      zoom(
        now.r / pinch.r,
        now.x / innerWidth,
        now.y / innerHeight,
        (now.x - pinch.x) / innerWidth,
        (now.y - pinch.y) / innerHeight,
      );
      pinch = now;
      return;
    }
  }
  if (drag?.id !== e.pointerId) return;
  const now = performance.now();
  let dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  const dtMs = Math.max(8, now - drag.t);
  drag.vx = drag.vx * 0.45 + ((dx / dtMs) * 1000) * 0.55;
  drag.vy = drag.vy * 0.45 + ((dy / dtMs) * 1000) * 0.55;
  drag.t = now;
  drag.total += Math.hypot(dx, dy);
  drag.x = e.clientX;
  drag.y = e.clientY;
  move(dx, dy);
};
canvas.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return;
  const ended = drag;
  let tap = ended.total < 8;
  drag = null;
  if (!tap) {
    if (
      mode === "play" &&
      !camera &&
      !flying() &&
      ended.total >= 12 &&
      performance.now() - ended.t < 85 &&
      Math.hypot(ended.vx, ended.vy) > 140
    ) {
      inertia.vx = clamp(ended.vx * 0.36, -900, 900);
      inertia.vy = clamp(ended.vy * 0.36, -900, 900);
    }
    return;
  }
  if (mode !== "play") return;
  if (camera) {
    const r = $("finder").getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      return;
    resetFocus();
    const f = $("focus");
    f.style.left = e.clientX - r.left + "px";
    f.style.top = e.clientY - r.top + "px";
    f.animate(
      [
        { transform: "translate(-50%,-50%) scale(1.6)" },
        { transform: "translate(-50%,-50%) scale(1)" },
      ],
      { duration: 230 },
    );
    focusTimer = setTimeout(resetFocus, 1300);
    view.aimBeam(e.clientX / innerWidth, e.clientY / innerHeight, true);
    view.meter(...view.beamTarget);
    updateMag();
    return;
  }
  let [u, v] = view.local(e.clientX / innerWidth, e.clientY / innerHeight);
  if (flying()) {
    x = clamp(u, 0.12, 0.88);
    z = clamp(v, 0.16, 0.84);
    align();
    return;
  }
  if (step === 7 && !turned) return;
  if (away) {
    const exit = {
      inside: [0.61, 0.58, 0.12, "dock"],
      trail: [0.32, 0.33, 0.08, "tent"],
      shallow: [0.14, 0.33, 0.1, "home"],
    }[view.key];
    if (exit && Math.hypot(u - exit[0], v - exit[1]) < exit[2])
      return visit(exit[3]);
  }
  const picked = bag.hitPickup(view.key, u, v);
  if (picked) {
    pickupItem(picked);
    return;
  }
  const splash = view.touchWater(u, v);
  if (splash) sound.playSplash(splash.u, splash.v, splash.depth, splash.shallow);
  if (away && view.key === "cabin") view.wipe(u, v);
  const list = observations[view.key];
  if (list) {
    for (const [idx, [ou, ov, rad, text]] of list.entries()) {
      if (Math.hypot(u - ou, v - ov) < rad) {
        remember(view.key + "-" + idx, text);
        return;
      }
    }
  }
  if (ready() && Math.hypot(u - sites[step][0], v - sites[step][1]) < 0.14)
    return interact();
  if (view.key === "home") {
    if (u > 0.74 && v < 0.7) return visit("shore");
    else if (u > 0.4 && u < 0.64 && v < 0.57) return visit("dock");
    else if (u < 0.17 && v < 0.54) return visit("tent");
  } else if (view.key === "road" && u > 0.36 && u < 0.54 && v > 0.44 && v < 0.62) {
    return walkTo("steps", 1);
  } else if (view.key === "steps" && u > 0.42 && u < 0.66 && v > 0.48 && v < 0.62) {
    return walkTo("oldpier", 1);
  } else if (view.key === "woods" && u > 0.44 && u < 0.62 && v > 0.48 && v < 0.62) {
    return walkTo("steps", -1);
  }
  // Double-tap empty scenery to smoothly zoom in for inspection or smoothly reset
  const nowTap = performance.now();
  if (
    lastTap &&
    nowTap - lastTap.t < 310 &&
    Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 28
  ) {
    lastTap = null;
    if (view.zoom > 1.24) view.resetView();
    else view.focusOn(u, v, 1.6);
  } else {
    lastTap = { t: nowTap, x: e.clientX, y: e.clientY };
  }
};
canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
  if (!fingers.delete(e.pointerId)) return;
  pinch = null;
  if (drag?.id === e.pointerId) drag = null;
};
addEventListener("keydown", (e) => {
  sound.resume();
  if (mode !== "play") return;
  if (e.code.startsWith("Arrow")) e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  const fn = {
    KeyV: switchView,
    KeyE: interact,
    KeyJ: journal,
    KeyP: phone,
    KeyM: () => {
      if (flying() || camera) return;
      handset.toggle();
    },
    KeyC: openKin,
    KeyI: togglePack,
    KeyB: toggleLookBack,
    KeyH: () => {
      if (flying() || camera) return;
      guideMode = guideMode === "minimal" ? "standard" : "minimal";
      refresh();
      save();
    },
    KeyU: () => {
      if (flying() || camera) return;
      setCinemaView(!cinemaView);
      if (cinemaView) observe("纯观景模式 · 按 U / Esc 退出");
    },
    KeyN: () => {
      muted = !muted;
      sound.setMuted(muted);
      save();
      observe(muted ? "已静音（再按 N 恢复声音）。" : "已恢复雨湖声音。");
    },
    KeyF: lamp,
    KeyR: turn,
    KeyT: () => {
      if (flying() || camera) return;
      climate.time = climate.time === null ? 0 : climate.time >= 3 ? null : climate.time + 1;
      refresh();
      save();
    },
    KeyG: () => {
      if (flying() || camera) return;
      climate.weather = climate.weather === null ? 0 : climate.weather >= 2 ? null : climate.weather + 1;
      refresh();
      save();
    },
    Escape: cinemaView
      ? () => setCinemaView(false)
      : packOpen
        ? () => {
            packOpen = false;
            renderPack();
            renderPaths();
          }
        : handset.open
          ? () => handset.close()
          : atmoOpen
            ? () => {
                atmoOpen = false;
                syncAtmo();
              }
            : camera
              ? phone
              : pause,
    Equal: () => zoom(1.2),
    Minus: () => zoom(0.83),
  }[e.code];
  if (fn) fn();
  if (!flying() && !camera && step !== 7 && /^Digit[1-5]$/.test(e.code))
    visit(Object.keys(locations)[Number(e.code.slice(-1)) - 1]);
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());
function handleViewportChange() {
  view.resize();
  fingers.clear();
  pinch = null;
  drag = null;
  if (mode === "play") buttons();
}
addEventListener("resize", handleViewportChange);
addEventListener("orientationchange", () =>
  setTimeout(handleViewportChange, 120),
);
if (window.visualViewport)
  window.visualViewport.addEventListener("resize", handleViewportChange);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !muted) sound.resume();
});
addEventListener("popstate", () => {
  if ($("viewer").open) {
    $("viewer").close();
    try {
      history.pushState({ rainlake: true }, "");
    } catch {}
    return;
  }
  if (
    mode === "dialog" &&
    modal.dataset.journal === "yes" &&
    $("opts").children.length === 1
  ) {
    $("opts").firstElementChild.click();
    try {
      history.pushState({ rainlake: true }, "");
    } catch {}
    return;
  }
  if (mode === "play") {
    if (cinemaView) {
      setCinemaView(false);
      try {
        history.pushState({ rainlake: true }, "");
      } catch {}
    } else if (packOpen) {
      packOpen = false;
      renderPack();
      renderPaths();
      try {
        history.pushState({ rainlake: true }, "");
      } catch {}
    } else if (handset.open) {
      handset.close();
      try {
        history.pushState({ rainlake: true }, "");
      } catch {}
    } else if (camera) {
      phone();
      try {
        history.pushState({ rainlake: true }, "");
      } catch {}
    } else {
      pause();
      try {
        history.pushState({ rainlake: true }, "");
      } catch {}
    }
  }
});
import { swell } from "./cinema/water.js";
const subjects = {
  tent: [0.205, 0.562, "帐边的灯"],
  car: [0.6, 0.61, "车里的收音机"],
  dock: [0.558, 0.445, "桥尽头的灯"],
};
let collection = {},
  lakeClock = 0,
  lock = 0,
  lockStage = -1;
function disturbed() {
  return [6, 2, 8, 3, 5].includes(step) && view.key === "dock";
}
function aimed(u, v) {
  const [a, b] = view.screen(u, v);
  return (
    Math.abs(a - 0.5) < 0.205 &&
    Math.abs(b - (innerWidth <= 680 && innerHeight > 490 ? 0.45 : 0.48)) < 0.175
  );
}
function assignment() {
  if (
    disturbed() &&
    !collection.water &&
    (collection.dock || view.fx > 0.7 || !aimed(0.558, 0.445))
  ) {
    const { u, v, strength } = swell(lakeClock);
    return ["water", "右岸水纹", strength > 0.28 && aimed(u, v)];
  }
  const item = subjects[view.key];
  if (!item || collection[view.key]) return null;
  return [view.key, item[2], aimed(item[0], item[1])];
}
function fieldwork(dt) {
  if (mode !== "play") return;
  if (disturbed() || flying()) lakeClock += dt;
  view.lakeTime = lakeClock;
  view.disturbed = disturbed();
  let line = "";
  if (flying()) {
    if (step !== lockStage) {
      lock = 0;
      lockStage = step;
    }
    if (!collection["scan" + step]) {
      lock = clamp(lock + (ready() ? dt : -dt * 2), 0, 1.5);
      line = ready()
        ? "保持悬停　" + Math.floor((lock / 1.5) * 100) + "%"
        : "可选记录　·　对准后悬停";
      if (lock >= 1.5) {
        collection["scan" + step] = true;
        const total = [9, 10, 4].filter((i) => collection["scan" + i]).length;
        remember(
          "track" + step,
          [
            "雨点往下落，回波却在横着走。",
            "两处水纹之间隔着很远，起伏的间隔却一样。",
            "三次回波首尾相连，像有什么在湖下翻了个身。",
          ][total - 1],
        );
        line = "";
      }
    }
  } else if (camera) {
    const entry = assignment();
    if (entry)
      line =
        entry[1] +
        "　·　" +
        (view.zoom < 1.45
          ? "放大至 1.5×"
          : !entry[2]
            ? "移到框中央"
            : "可以拍摄");
  } else if (disturbed() && !collection.water)
    line = "桥右侧的水面　·　用手机观察";
  const el = $("field");
  if (el.textContent !== line) {
    el.textContent = line;
    el.hidden = !line;
  }
}
function collect(thumb) {
  const entry = assignment();
  if (!entry || view.zoom < 1.45 || !entry[2]) return;
  const [key, label] = entry;
  const tile = document.createElement("canvas");
  tile.width = tile.height = 240;
  const side = Math.min(thumb.width, thumb.height);
  const point = swell(lakeClock);
  const [a, b] = view.screen(
    ...(subjects[key]?.slice(0, 2) ?? [point.u, point.v]),
  );
  const rect = $("finder").getBoundingClientRect();
  const cx = ((a * innerWidth - rect.x) * thumb.width) / rect.width;
  const cy = ((b * innerHeight - rect.y) * thumb.height) / rect.height;
  tile
    .getContext("2d")
    .drawImage(
      thumb,
      clamp(cx - side / 2, 0, thumb.width - side),
      clamp(cy - side / 2, 0, thumb.height - side),
      side,
      side,
      0,
      0,
      240,
      240,
    );
  collection[key] = tile.toDataURL("image/jpeg", 0.84);
  moments.push({
    key: "shot-" + key,
    label: describe(),
    text:
      key === "water"
        ? "它逆着风走，水下有一排青黑的脊。"
        : "拍下了" + label + "。",
  });
}
function notebook() {
  const box = $("book");
  box.hidden = false;
  box.replaceChildren();
  const names = Object.keys(subjects),
    count = names.filter((n) => collection[n]).length;
  const summary = document.createElement("summary");
  const scansDone = [9, 10, 4].filter((i) => collection["scan" + i]).length;
  summary.textContent =
    "露营影集　" +
    count +
    " / 3" +
    (collection.water ? "　·　水纹已收录" : "") +
    (scansDone ? "　·　回波 " + scansDone + "/3" : "");
  box.append(summary);
  const grid = document.createElement("div");
  for (const name of names) {
    const fig = document.createElement("figure");
    if (collection[name]) {
      const img = new Image();
      img.src = collection[name];
      fig.append(img);
    }
    const cap = document.createElement("figcaption");
    cap.textContent = subjects[name][2];
    fig.append(cap);
    grid.append(fig);
  }
  box.append(grid);
  if (count < 3) {
    const p = document.createElement("p");
    p.textContent =
      "用手机放大到 1.5×，将景物移至中央。集齐三张，可保存一张旅行明信片。";
    box.append(p);
  } else {
    const link = document.createElement("a");
    link.href = "#";
    link.textContent = "保存三联明信片 ↓";
    link.download = "雨湖露营.jpg";
    link.onclick = () => {
      const card = document.createElement("canvas");
      card.width = 924;
      card.height = 446;
      const g = card.getContext("2d");
      g.fillStyle = "#efe9d9";
      g.fillRect(0, 0, 924, 446);
      g.fillStyle = "#173335";
      g.font = "30px serif";
      g.fillText("雨 湖   /   露 营 日", 34, 54);
      g.font = "17px serif";
      g.fillText("十月初四     ·     雨", 738, 50);
      Array.from(grid.querySelectorAll("img")).forEach((img, i) => {
        g.drawImage(img, 34 + i * 289, 84, 278, 278);
        g.fillText(
          "0" + (i + 1) + "    " + subjects[names[i]][2],
          34 + i * 289,
          403,
        );
      });
      link.href = card.toDataURL("image/jpeg", 0.95);
    };
    box.append(link);
  }
}

let last = 0;
function render(ms) {
  const air = flying() && mode !== "home";
  const dt = Math.min(0.06, (ms - last) / 1000);
  last = ms;
  fieldwork(dt);
  if (mode === "play") {
    handset.tick(dt);
    if (!camera && !air && !handset.open) {
      const b = family.tick(dt, familyCtx());
      if (b) renderBanter(b);
      else if (!family.activeBanter && !$("banter").hidden) $("banter").hidden = true;
    }
  }
  view.doodle =
    outing.cabin === "一颗心" ? "heart" : outing.cabin ? "hill" : "";
  if (mode === "play") {
    const key = (a, b) => Number(keys.has(a) || keys.has(b));
    let dx = key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
      dy = key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp");
    if (air && (dx || dy)) {
      x = clamp(x + dx * dt * 0.2, 0.12, 0.88);
      z = clamp(z + dy * dt * 0.2, 0.16, 0.84);
      align();
    } else if (dx || dy) {
      stopInertia();
      move(-dx * dt * 500, -dy * dt * 500);
    } else if (!camera && (Math.abs(inertia.vx) > 4 || Math.abs(inertia.vy) > 4)) {
      move(inertia.vx * dt, inertia.vy * dt);
      const decay = Math.exp(-dt * 9.5);
      inertia.vx *= decay;
      inertia.vy *= decay;
      if (Math.hypot(inertia.vx, inertia.vy) <= 6) stopInertia();
    }
    buttons();
  }
  if (mode !== "film") {
    const env = {
      ...currentEnv(),
      phoneGlow: handset.glowLevel(),
      steady: camera || air,
      cinemaView,
    };
    view.draw(
      ms / 1000,
      light.visible,
      env.phase / 6,
      air ? [...scans[step], step] : null,
      env,
    );
    audioTick += dt;
    if (audioTick >= 0.12) {
      audioTick = 0;
      sound.update(audioEnv());
      const ac = $("atmo-acoustic");
      if (ac && atmoOpen) ac.textContent = sound.getState().label;
    }
  }
}
function frame(ms) {
  const stepMs = mode === "play" ? 20 : 34;
  if (ms - last >= stepMs) render(ms);
  requestAnimationFrame(frame);
}
preload
  .then(() => {
    view.set("home", false);
    render(performance.now());
    $("start").disabled = false;
    $("start").textContent = "进入营地　→";
    try {
      $("resume").hidden = !localStorage.getItem(saveKey);
    } catch {}
    document.body.dataset.ready = "yes";
    setTimeout(ensureClipBlob, 1200);
    requestAnimationFrame(frame);
  })
  .catch(() => {
    $("start").textContent = "场景加载失败，请重新打开";
  });
