/* V1.5 Cross-Playthrough Replay Archive & Branch Memory Echoes (strictly spoiler-free). */

const ARCHIVE_KEY = "rainlake.archive.1";

export const STAMP_DEFS = [
  {
    id: "outing5",
    name: "五处露营日记",
    hint: "在五个营地日常视角中全部留下当天的选择",
  },
  {
    id: "family3",
    name: "一家四口同行",
    hint: "与林岚、宁溪、小满各自深入聊上几句",
  },
  {
    id: "wild4",
    name: "雨湖四境踏查",
    hint: "走遍废弃码头、环湖公路、旧石阶与山林深处",
  },
  {
    id: "craft3",
    name: "雨中手作装备",
    hint: "在随身背包中组合出全部三件实用装备",
  },
  {
    id: "album3",
    name: "三联雨湖明信片",
    hint: "用手机取景集齐露营影集中的三处纪念画面",
  },
];

const ENDING_SLOTS = ["e1", "e2", "e3"];

export class ReplayArchive {
  constructor() {
    this.data = this.load();
  }

  empty() {
    return {
      runs: 0,
      endings: {},
      stamps: [],
      lastRun: null,
      echoEnabled: true,
    };
  }

  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(ARCHIVE_KEY));
      if (!raw || typeof raw !== "object") return this.empty();
      return {
        runs: Math.max(0, Number(raw.runs) || 0),
        endings: raw.endings && typeof raw.endings === "object" ? { ...raw.endings } : {},
        stamps: Array.isArray(raw.stamps)
          ? raw.stamps.filter((id) => STAMP_DEFS.some((s) => s.id === id))
          : [],
        lastRun: raw.lastRun && typeof raw.lastRun === "object" ? { ...raw.lastRun } : null,
        echoEnabled: raw.echoEnabled !== false,
      };
    } catch {
      return this.empty();
    }
  }

  save() {
    try {
      localStorage.setItem(ARCHIVE_KEY, JSON.stringify(this.data));
    } catch {}
  }

  setEchoEnabled(flag) {
    this.data.echoEnabled = Boolean(flag);
    this.save();
  }

  syncStamps(ctx) {
    const add = (id) => {
      if (!this.data.stamps.includes(id)) this.data.stamps.push(id);
    };
    if (Object.keys(ctx.outing || {}).length >= 5) add("outing5");
    const b = ctx.family?.bond || {};
    if ((b.wife || 0) >= 1 && (b.daughter || 0) >= 1 && (b.son || 0) >= 1)
      add("family3");
    if ((ctx.visitedWild || []).length >= 4) add("wild4");
    const items = ctx.bag?.items || [];
    const used = Object.keys(ctx.bag?.used || {});
    const craftedIds = ["warm_tinder", "lens_wrap", "trail_marker"];
    const craftedCount = craftedIds.filter(
      (id) => items.includes(id) || used.some((k) => k.startsWith(id + "@")),
    ).length;
    if (craftedCount >= 3) add("craft3");
    const col = ctx.collection || {};
    if (col.tent && col.car && col.dock) add("album3");
    this.save();
  }

  recordEnding(slot, title, ctx) {
    if (!ENDING_SLOTS.includes(slot)) return;
    this.data.runs += 1;
    this.data.endings[slot] = {
      title,
      runs: (this.data.endings[slot]?.runs || 0) + 1,
    };
    this.data.lastRun = {
      boat: ctx.outing?.shallow || "",
      tea: ctx.outing?.tea || "",
      leaf: ctx.outing?.trail || "",
      soup: ctx.family?.tags?.soup || "",
    };
    this.syncStamps(ctx);
    this.save();
  }

  openingEcho() {
    if (!this.data.echoEnabled || this.data.runs < 1) return "";
    const parts = [
      "雨点落在天幕上的节拍格外熟悉——恍惚间，像已经在这片雨湖边度过不止一个十月初四。",
    ];
    if (this.data.lastRun?.boat) {
      parts.push(`耳边莫名浮起一个名字：「${this.data.lastRun.boat}」。`);
    }
    return "\n" + parts.join("");
  }

  composeMemoryLines(ctx) {
    const lines = [];
    const { outing = {}, family = {}, bag = {}, visitedWild = [], handset = {} } = ctx || {};
    if (outing.inside) {
      lines.push(
        outing.inside === "干毛巾"
          ? "背包侧袋那条干毛巾，替一家人擦干过山雨里的寒气。"
          : "背包里那只保温杯，在湿冷的湖风里留住过几口暖意。",
      );
    }
    if (outing.shallow) {
      lines.push(`岸边那只叫「${outing.shallow}」的纸船，在雨涟漪里稳稳转过圈。`);
    }
    if (family.tags?.soup === "试喝菌菇汤") {
      lines.push("天幕下那锅多添了半撮盐与葱花的菌菇汤，一直温着全家的晚饭。");
    } else if (family.tags?.soup === "帮她拢外套") {
      lines.push("你顺手替林岚拢好衣领时，天幕外的风声似乎都柔和了几分。");
    }
    if (family.tags?.photo === "帮母女拍一张") {
      lines.push("宁溪还记着与你约好的那张雨中胶片合影。");
    }
    if (family.tags?.boat === "一起赛纸船") {
      lines.push("小满伸出小拇指跟你拉过钩，等着雨停一起赛纸船。");
    }
    if (visitedWild.length) {
      lines.push(
        visitedWild.length >= 4
          ? "你在雨幕中走遍了环湖公路、旧石阶、山林深处与废弃码头，把这片山湖的轮廓刻进了记忆。"
          : `你趁着雨势探访了营地之外的 ${visitedWild.length} 处山湖角落。`,
      );
    }
    const crafted = ["warm_tinder", "lens_wrap", "trail_marker"].filter(
      (id) =>
        (bag.items || []).includes(id) ||
        Object.keys(bag.used || {}).some((k) => k.startsWith(id + "@")),
    );
    if (crafted.length) {
      const names = {
        warm_tinder: "防雨松脂火绒",
        lens_wrap: "防雾擦镜包",
        trail_marker: "林间折返路标",
      };
      lines.push(
        "途中亲手整理的" + crafted.map((id) => `「${names[id]}」`).join("、") + "，陪你走过了湿滑的山路。",
      );
    }
    if ((handset.recordings || []).length) {
      lines.push(`手机里还存着 ${handset.recordings.length} 段雨湖实景录音，留住了今夜的风雨层次。`);
    }
    return lines;
  }

  composeEpilogueEcho(ctx) {
    const lines = this.composeMemoryLines(ctx);
    if (!lines.length) return "";
    return "\n\n—— 记忆回响 ——\n" + lines.slice(0, 4).join("\n");
  }

  summaryText() {
    const unlockedCount = ENDING_SLOTS.filter((k) => Boolean(this.data.endings[k])).length;
    const endingLines = ENDING_SLOTS.map((k, i) => {
      const e = this.data.endings[k];
      return e
        ? `· 终章 ${i + 1}：${e.title}（已抵达 ${e.runs} 次）`
        : `· 终章 ${i + 1}：尚未经历的雨夜终章`;
    }).join("\n");

    const stampLines = STAMP_DEFS.map((s) => {
      const done = this.data.stamps.includes(s.id);
      return `${done ? "◆" : "◇"} ${s.name} — ${done ? "已收录" : s.hint}`;
    }).join("\n");

    return (
      `累计完成周目：${this.data.runs} 次　·　终章收录：${unlockedCount} / 3　·　印记：${this.data.stamps.length} / ${STAMP_DEFS.length}\n\n` +
      `【雨夜终章收录】\n${endingLines}\n\n` +
      `【露营与探索印记】\n${stampLines}\n\n` +
      `二周目记忆回响：${this.data.echoEnabled ? "已开启（开场与日常会呼应往日痕迹）" : "已关闭"}`
    );
  }

  getState() {
    return {
      runs: this.data.runs,
      endingsCount: ENDING_SLOTS.filter((k) => Boolean(this.data.endings[k])).length,
      endings: { ...this.data.endings },
      stamps: [...this.data.stamps],
      echoEnabled: this.data.echoEnabled,
    };
  }
}
