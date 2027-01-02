/* V1.4 Camping & Lakefront Field Backpack: item pickup, inspection,
   tactile two-item combination, and scene environmental usage (zero spoilers). */

export const ITEMS = {
  oilcloth: {
    id: "oilcloth",
    name: "防潮油布角",
    scene: "woods",
    spot: [0.3, 0.56, 0.14],
    pickupPrompt: "从木桩铁帽下取出一块折叠的防潮油布角。",
    desc: "一块老式涂蜡帆布边角，外侧沾着松针泥水，折在里面的那面还保持着干燥。",
    foundAt: "山林深处",
  },
  pine_resin: {
    id: "pine_resin",
    name: "干松脂块",
    scene: "woods",
    spot: [0.58, 0.74, 0.15],
    pickupPrompt: "在老杉树根背雨处剥下一小块硬化的干松脂。",
    desc: "半透明的琥珀色干松脂，凑近能闻到淡淡的苦松香，遇火极易引燃。",
    foundAt: "山林深处",
  },
  flint: {
    id: "flint",
    name: "旧打火石铜盒",
    scene: "oldpier",
    spot: [0.27, 0.79, 0.14],
    pickupPrompt: "在生锈系缆桩旁捡起一只密封良好的旧铜打火盒。",
    desc: "老式黄铜防潮火绒盒，盖口带一圈橡胶垫，里面还留着半截引火绳与打火石。",
    foundAt: "废弃码头",
  },
  wire: {
    id: "wire",
    name: "细铜丝卷",
    scene: "oldpier",
    spot: [0.31, 0.63, 0.13],
    pickupPrompt: "从浸湿的麻绳结上解下一小段柔韧的旧铜丝。",
    desc: "一段氧化发暗的柔韧细铜丝，足够缠绕固定小物件或在林木间做路标挂环。",
    foundAt: "废弃码头",
  },
  chalk: {
    id: "chalk",
    name: "干白石粉块",
    scene: "steps",
    spot: [0.19, 0.71, 0.15],
    pickupPrompt: "在青苔石碑底部背雨的缝隙里摸到一块干燥的白石粉块。",
    desc: "质地细腻的石灰岩粉块，能在潮湿深色的石面和树干上划出清晰可见的淡白记号。",
    foundAt: "旧石阶",
  },
  mirror_cloth: {
    id: "mirror_cloth",
    name: "密封擦镜布",
    scene: "road",
    spot: [0.88, 0.68, 0.15],
    pickupPrompt: "在路边反光镜立柱下的草叶间捡起一小袋密封擦镜布。",
    desc: "装在透明自封袋里的深灰超细纤维布，摸上去柔软干燥，适合擦拭玻璃与镜头。",
    foundAt: "环湖公路",
  },
  // Crafted items
  warm_tinder: {
    id: "warm_tinder",
    name: "防雨松脂火绒",
    crafted: true,
    desc: "将干松脂碎屑压进铜盒火绒里制成的防雨引火包。哪怕山雨打湿地面，也能稳稳擦出暖光。",
    useScenes: ["home", "tent", "oldpier", "pavilion"],
    useResult: {
      home: "你把防雨松脂火绒收进天幕下的干燥铁盒，备作夜里生火取暖。",
      tent: "你把防雨松脂火绒放进帐门提灯旁的收纳袋里，夜雨再大也有个踏实备手。",
      oldpier: "你在朽木桩背风处试擦了一下，一点温热橘星亮起又很快在湖风里收住。",
      pavilion: "你在青瓦亭内干燥的石凳旁试擦出一点暖星，松脂微香散在雨气里。",
    },
  },
  lens_wrap: {
    id: "lens_wrap",
    name: "防雾擦镜包",
    crafted: true,
    desc: "用防潮油布包妥的超细擦镜布，能在暴雨里随时擦净玻璃水雾、反光镜面或手机镜头。",
    useScenes: ["road", "cabin", "car", "overlook"],
    useResult: {
      road: "你擦净了路边反光镜上的水珠——镜面顿时透亮，远远映出身后弯道与雾蒙蒙的湖面。",
      cabin: "你顺手把前挡玻璃内侧的水汽抹净了一大片，外头营地的暖灯轮廓立刻清晰起来。",
      car: "你仔细擦干了后视镜与车窗上的雨膜，湿滑的山路边界清晰了许多。",
      overlook: "你把手机镜头上的细雨雾擦得干干净净，远处湖湾与营地那点暖灯顿时清晰分明。",
    },
  },
  trail_marker: {
    id: "trail_marker",
    name: "林间折返路标",
    crafted: true,
    desc: "用细铜丝绕成小环并蘸上白石粉做成的简易夜行路标，绑在潮湿枝干或石桩上不易被雨水冲掉。",
    useScenes: ["steps", "woods", "trail"],
    useResult: {
      steps: "你在青苔石桩旁系上细铜丝并划下两道白石粉折返记号，夜里沿石阶回营地不会走岔。",
      woods: "你在木桩铁帽下绑好折返路标，哪怕林间山雾再浓，也能一眼认出回营地的方向。",
      trail: "你在林径转弯处的松枝上留下白石粉折返记号，和营地连成了一条安心的回路。",
    },
  },
};

export const RECIPES = [
  {
    pair: ["flint", "pine_resin"],
    result: "warm_tinder",
    note: "你将干松脂压碎裹进打火石铜盒的火绒里，做成了「防雨松脂火绒」。",
  },
  {
    pair: ["oilcloth", "mirror_cloth"],
    result: "lens_wrap",
    note: "你用防潮油布裹好密封擦镜布，做成了雨中随取随用的「防雾擦镜包」。",
  },
  {
    pair: ["chalk", "wire"],
    result: "trail_marker",
    note: "你把细铜丝缠绕成环并配好干白石粉，做成了清晰的「林间折返路标」。",
  },
];

export class FieldBag {
  constructor() {
    this.reset();
  }

  reset() {
    this.items = [];
    this.collected = [];
    this.used = {};
    this.selected = null;
    this.combineFrom = null;
  }

  exportState() {
    return {
      items: [...this.items],
      collected: [...this.collected],
      used: { ...this.used },
    };
  }

  loadState(saved) {
    this.reset();
    if (!saved || typeof saved !== "object") return;
    if (Array.isArray(saved.items)) {
      this.items = saved.items.filter((id) => Boolean(ITEMS[id]));
    }
    if (Array.isArray(saved.collected)) {
      this.collected = saved.collected.filter((id) => Boolean(ITEMS[id]));
    }
    if (saved.used && typeof saved.used === "object") {
      this.used = { ...saved.used };
    }
  }

  has(id) {
    return this.items.includes(id);
  }

  wasCollected(id) {
    return this.collected.includes(id);
  }

  scenePickups(sceneKey) {
    return Object.values(ITEMS).filter(
      (it) => it.scene === sceneKey && !this.wasCollected(it.id),
    );
  }

  hitPickup(sceneKey, u, v) {
    for (const it of this.scenePickups(sceneKey)) {
      const [su, sv, rad] = it.spot;
      if (Math.hypot(u - su, v - sv) < rad) return it;
    }
    return null;
  }

  pickup(id) {
    const it = ITEMS[id];
    if (!it || this.wasCollected(id)) return null;
    this.collected.push(id);
    if (!this.items.includes(id)) this.items.push(id);
    this.selected = id;
    return it;
  }

  canCombine(a, b) {
    if (!a || !b || a === b) return null;
    return (
      RECIPES.find(
        (r) =>
          (r.pair[0] === a && r.pair[1] === b) ||
          (r.pair[0] === b && r.pair[1] === a),
      ) || null
    );
  }

  combine(a, b) {
    const recipe = this.canCombine(a, b);
    if (!recipe || !this.has(a) || !this.has(b)) return null;
    this.items = this.items.filter((id) => id !== a && id !== b);
    if (!this.items.includes(recipe.result)) this.items.push(recipe.result);
    this.selected = recipe.result;
    this.combineFrom = null;
    return { item: ITEMS[recipe.result], note: recipe.note };
  }

  canUseAt(id, sceneKey) {
    const it = ITEMS[id];
    if (!it?.useScenes || !this.has(id)) return false;
    return it.useScenes.includes(sceneKey);
  }

  useAt(id, sceneKey) {
    if (!this.canUseAt(id, sceneKey)) return null;
    const it = ITEMS[id];
    const key = id + "@" + sceneKey;
    const first = !this.used[key];
    this.used[key] = true;
    return {
      first,
      text: it.useResult[sceneKey],
      item: it,
    };
  }
}
