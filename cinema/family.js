// Family autonomous behaviors, banter, invitations, and choice memory for Rainlake V1.2
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

const MEMBERS = {
  wife: {
    name: "林岚（妻子）",
    short: "林岚",
    role: "在天幕下照看晚餐与营地",
    frame: { home: [0.33, 0.46, 1.24], tea: [0.42, 0.48, 1.2] },
  },
  daughter: {
    name: "宁溪（女儿）",
    short: "宁溪",
    role: "陪弟弟在湖边玩耍、拿着相机",
    frame: { home: [0.81, 0.56, 1.32], shore: [0.56, 0.48, 1.22], shallow: [0.44, 0.5, 1.2] },
  },
  son: {
    name: "小满（儿子）",
    short: "小满",
    role: "裹着黄雨衣在岸边看雨看船",
    frame: { home: [0.89, 0.58, 1.34], shore: [0.64, 0.52, 1.24], shallow: [0.58, 0.54, 1.22] },
  },
};

export class FamilyLife {
  constructor() {
    this.reset();
  }

  reset() {
    this.tags = {};
    this.bond = { wife: 0, daughter: 0, son: 0 };
    this.seenBanter = [];
    this.banterClock = 5.5;
    this.activeBanter = null;
  }

  exportState() {
    return {
      tags: { ...this.tags },
      bond: { ...this.bond },
      seenBanter: this.seenBanter.slice(-12),
    };
  }

  loadState(saved) {
    if (!saved || typeof saved !== "object") {
      this.reset();
      return;
    }
    this.tags = saved.tags && typeof saved.tags === "object" ? { ...saved.tags } : {};
    this.bond = {
      wife: Number(saved.bond?.wife) || 0,
      daughter: Number(saved.bond?.daughter) || 0,
      son: Number(saved.bond?.son) || 0,
    };
    this.seenBanter = Array.isArray(saved.seenBanter) ? saved.seenBanter.slice(-12) : [];
    this.banterClock = 7;
    this.activeBanter = null;
  }

  status(id, ctx) {
    const { phase, storm, outing, handset, bag, visitedWild = [] } = ctx;
    const wet = storm >= 1.4;
    const night = phase >= 1.8;
    if (id === "wife") {
      if (this.tags.soup === "试喝菌菇汤")
        return night
          ? "把热汤温在小火上，时不时往湖边张望"
          : "记着你说汤淡了一点，又添了半撮盐和葱花";
      if (bag?.items?.includes("warm_tinder") || bag?.used?.["warm_tinder@home"])
        return "瞧见你弄好的防雨松脂火绒，笑着夸你比出门前细心多了";
      if (outing.tea === "留半杯暖手")
        return "把搪瓷壶挪近炉火，怕你等会儿手凉";
      if (wet) return "正拉紧天幕边角，顺手把干碗碟往桌心收";
      return night ? "把营灯调亮了些，招呼大家早点吃饭" : "在天幕下搅着菌菇汤，热气扑了一脸";
    }
    if (id === "daughter") {
      if (handset?.replied?.includes("rain"))
        return "照你群里说的，刚帮小满把雨衣帽绳重新系紧";
      if (this.tags.photo === "帮母女拍一张")
        return "正低头翻看刚才那张雨中合影，嘴角藏着笑";
      if (visitedWild.includes("road") || visitedWild.includes("oldpier"))
        return "听说你刚绕去环湖公路和旧码头转了一圈，眼睛亮亮地想借照片看";
      if (outing.cabin === "一颗心")
        return "刚才路过车边看见窗上的心形涂鸦，正偷笑呢";
      if (wet) return "把相机塞进外套内袋护着，拉着弟弟往高处退了两步";
      return night ? "抬头望了眼对岸漆黑的山影，悄悄靠得离营地近了些" : "蹲在岸边陪小满折纸船，时不时擦掉镜头上的雨珠";
    }
    if (id === "son") {
      if (outing.shallow)
        return `正紧紧盯着他的「${outing.shallow}」，生怕被雨点打翻`;
      if (this.tags.boat === "一起赛纸船")
        return "还在兴致勃勃数着刚才那局纸船谁漂得更远";
      if (visitedWild.includes("woods") || visitedWild.includes("steps"))
        return "听说山林深处有很多湿松针和青苔台阶，正拉着姐姐问能不能明天去捡松果";
      if (outing.inside === "干毛巾")
        return "把手擦得干干爽爽，正伸手接天幕滴下来的水珠";
      if (wet) return "裹紧了黄雨衣的兜帽，好奇地听着雨点砸在帽檐上的声音";
      return night ? "把小纸船收回手里，问姐姐什么时候能喝到热汤" : "蹲在碎石滩边数着湖面一圈圈荡开的雨涟漪";
    }
    return "";
  }

  moodLabel(id, ctx) {
    const score = (this.bond[id] || 0) + (ctx.phase >= 2.2 ? -1 : 0);
    if (score >= 2) return "格外亲近";
    if (score >= 1) return "心情舒展";
    if (ctx.phase >= 2.2) return "有些惦记";
    return "放松惬意";
  }

  presentHere(place, viewKey, step) {
    if (["home", "tea", "supper"].includes(viewKey)) return ["wife", "daughter", "son"];
    if (["shore", "shallow", "pilot"].includes(viewKey)) return ["daughter", "son"];
    if (["tent", "inside"].includes(viewKey)) return ["wife"];
    if (place === "home" || place === "shore") return ["wife", "daughter", "son"];
    return [];
  }

  banterPool(ctx) {
    const { phase, storm, outing, handset, viewKey } = ctx;
    const list = [];
    const atCamp = ["home", "tea", "supper", "tent", "inside"].includes(viewKey);
    const atShore = ["shore", "shallow", "pilot"].includes(viewKey);

    if (atCamp) {
      list.push({
        id: "b-soup",
        speaker: "林岚",
        who: "wife",
        text: "菌菇汤刚滚开，老公你要不要先过来尝一口咸淡？",
        invite: "去尝一口",
      });
      list.push({
        id: "b-tease-hat",
        speaker: "宁溪 → 小满",
        who: "daughter",
        text: "“帽檐都快遮住眼睛了，还硬说自己看得见。”“我就是看得见！”",
        invite: "过去搭句话",
      });
      if (outing.inside === "干毛巾") {
        list.push({
          id: "b-towel",
          speaker: "林岚",
          who: "wife",
          text: "幸好你刚在帐篷里多备了干毛巾，不然俩孩子一会儿手全得冰凉。",
        });
      }
      if (outing.tea === "留半杯暖手") {
        list.push({
          id: "b-tea-warm",
          speaker: "林岚",
          who: "wife",
          text: "你留着暖手的那半杯茶凉得快，等会儿我再给你续点热的。",
        });
      }
    }

    if (atShore || atCamp) {
      if (outing.shallow) {
        list.push({
          id: "b-boat-name",
          speaker: "小满 → 宁溪",
          who: "son",
          text: `“姐姐你看，「${outing.shallow}」转弯啦！”“那是因为风把它吹歪了啦。”`,
          invite: "陪小满看船",
        });
      } else {
        list.push({
          id: "b-ripples",
          speaker: "小满",
          who: "son",
          text: "爸爸快看，雨点掉进湖里会变成好多银色的小圆圈！",
          invite: "蹲下陪他看",
        });
      }
      if (handset?.replied?.includes("photo")) {
        list.push({
          id: "b-photo-chat",
          speaker: "宁溪",
          who: "daughter",
          text: "爸，你刚在群里说要多拍几张，等下别光顾着拍山雾，也给我和妈留一张呗。",
          invite: "聊聊拍照",
        });
      }
    }

    if (storm >= 1.3 && (atCamp || atShore)) {
      list.push({
        id: "b-storm",
        speaker: "林岚",
        who: "wife",
        text: "雨点变密了，风也凉下来了——宁溪，快带弟弟往天幕这边靠靠！",
        invite: "帮着招呼",
      });
    }
    if (phase >= 1.8 && phase < 2.8 && atCamp) {
      list.push({
        id: "b-night-lantern",
        speaker: "宁溪",
        who: "daughter",
        text: "天黑得好快啊……还好营灯亮着，离远看像湖边浮着一小块暖橘色。",
      });
    }
    if (outing.trail && atCamp) {
      list.push({
        id: "b-leaf",
        speaker: "小满",
        who: "son",
        text: `爸爸你捡的那片${outing.trail}还在口袋里吗？回家我要夹进图画本！`,
      });
    }
    if (ctx.visitedWild?.length && atCamp) {
      list.push({
        id: "b-wild-ask",
        speaker: "宁溪",
        who: "daughter",
        text: "爸，听说山边那条湿滑旧路雾特别大，你刚走过去的时候鞋没湿透吧？",
        invite: "聊聊沿途见闻",
      });
    }
    if (ctx.bag?.items?.includes("warm_tinder") && atCamp) {
      list.push({
        id: "b-tinder",
        speaker: "林岚",
        who: "wife",
        text: "你包里那盒松脂火绒闻着真香，今晚山里降温也不怕点不着炉子了。",
      });
    }
    if ((ctx.archiveRuns || 0) >= 1 && atCamp) {
      list.push({
        id: "b-echo-rain",
        speaker: "林岚",
        who: "wife",
        text: "今天这场雨下得真安静……怎么觉得咱们好像在哪年秋天也一起听过这阵雨声。",
      });
    }
    return list;
  }

  tick(dt, ctx) {
    if (this.activeBanter) {
      this.activeBanter.ttl -= dt;
      if (this.activeBanter.ttl <= 0) this.activeBanter = null;
    }
    // Deep night alone at the dock stays quiet for tension
    if (ctx.viewKey === "dock" && ctx.phase >= 2) return null;
    this.banterClock -= dt;
    if (this.banterClock > 0) return null;
    const pool = this.banterPool(ctx);
    if (!pool.length) {
      this.banterClock = 10;
      return null;
    }
    const fresh = pool.filter((b) => !this.seenBanter.includes(b.id));
    const pick = (fresh.length ? fresh : pool)[
      Math.floor(Math.random() * (fresh.length ? fresh.length : pool.length))
    ];
    if (!fresh.length) this.seenBanter = [];
    this.seenBanter.push(pick.id);
    this.banterClock = 20 + Math.random() * 9;
    this.activeBanter = { ...pick, ttl: 7.5 };
    return this.activeBanter;
  }

  interaction(id, ctx) {
    const { outing, handset, phase, storm } = ctx;
    const rainNote =
      storm >= 1.4
        ? "雨点噼里啪啦砸在天幕上，"
        : phase >= 1.8
          ? "夜色已经沉了下来，马灯把周围照得暖融融的，"
          : "山雨细细落着，空气里带着湿松针和热汤的香气，";

    if (id === "wife") {
      const mem =
        outing.inside === "保温杯"
          ? "“你刚才在帐篷里塞进包的保温杯真派上用场了。”"
          : outing.inside === "干毛巾"
            ? "“刚看你把干毛巾放进侧袋，还是你想得周到。”"
            : outing.tea
              ? "“刚才那杯热茶暖过身子了吧？”"
              : "";
      return {
        who: "wife",
        title: "林岚　·　天幕下",
        body:
          rainNote +
          "林岚笑着把木勺从菌菇锅里提起来。" +
          (mem ? "\n" + mem : "") +
          "\n“今晚就在雨湖好好歇一晚，难得咱们一家四口都没看工作消息。你先帮我尝一口，还是顺手递一下葱花？”",
        options: [
          {
            label: "尝一口菌菇汤",
            tagKey: "soup",
            tagVal: "试喝菌菇汤",
            reply:
              "汤鲜得恰到好处，热气顺着喉咙暖到胃里。林岚眨眨眼：“那等会儿你多盛两碗。”",
            chat: "刚让你爸尝了菌菇汤，他说火候刚好，快回来吃饭啦。",
          },
          {
            label: "递葱花并帮她拢拢外套",
            tagKey: "soup",
            tagVal: "帮她拢外套",
            reply:
              "你顺手把她被风吹松的锈橙色衣领拉好。她轻声笑了：“多大的人了，孩子们还看着呢。”",
            chat: "晚饭马上齐了，山里风凉，大家把拉链拉好。",
          },
        ],
      };
    }

    if (id === "daughter") {
      const mem = handset?.replied?.includes("photo")
        ? "“群里刚看你说要多拍几张，我就猜你肯定手痒了。”"
        : outing.cabin
          ? `“爸，我刚才路过车窗，看见上面画的${outing.cabin}了，挺幼稚但挺可爱的。”`
          : "";
      return {
        who: "daughter",
        title: "宁溪　·　湖畔闲聊",
        body:
          rainNote +
          "宁溪把相机挂回脖子上，歪头看你。" +
          (mem ? "\n" + mem : "") +
          "\n“雨湖的雾气拍出来真像老电影。要不趁天还没全黑，你帮我和妈合拍一张，或者咱们聊聊明天回程去哪儿吃？”",
        options: [
          {
            label: "答应帮母女俩拍合影",
            tagKey: "photo",
            tagVal: "帮母女拍一张",
            reply:
              "宁溪眼睛一亮：“一言为定！记得把我双辫拍自然点，别开奇奇怪怪的滤镜啊。”",
            chat: "爸答应等会儿给我和妈拍一张雨中胶片合影！",
          },
          {
            label: "夸她今天很会照顾弟弟",
            tagKey: "photo",
            tagVal: "夸她照顾弟弟",
            reply:
              "她嘴上说着“谁让他老往水边跑”，嘴角却藏不住得意，顺手又帮小满理了理雨衣。",
            chat: "小满今天挺听话的，就是一直盯着水面看。",
          },
        ],
      };
    }

    const boatName = outing.shallow ? `「${outing.shallow}」` : "小纸船";
    return {
      who: "son",
      title: "小满　·　雨衣与纸船",
      body:
        rainNote +
        `小满仰起头，黄雨衣帽檐上挂着两颗晶亮的水珠。\n“爸爸，${boatName}刚才在水边转了好多圈！等会儿雨停了，你能陪我一起赛纸船吗？”`,
      options: [
        {
          label: "蹲下来约定一起赛纸船",
          tagKey: "boat",
          tagVal: "一起赛纸船",
          reply:
            `小满用力点点头，伸出小拇指跟你拉钩：“说好了，到时候我的${boatName}肯定第一名！”`,
          chat: "爸爸跟我拉钩啦！雨小一点就和我一起赛纸船！",
        },
        {
          label: "帮他把雨衣帽绳系紧",
          tagKey: "boat",
          tagVal: "帮系雨衣帽绳",
          reply:
            "你帮他把浅米色内衬整理平顺。他笑嘻嘻地缩了缩脖子：“爸爸的手好暖和。”",
          chat: "爸爸帮我把雨衣帽子系好啦，一点都不冷！",
        },
      ],
    };
  }

  recordChoice(who, tagKey, tagVal) {
    this.tags[tagKey] = tagVal;
    this.bond[who] = (this.bond[who] || 0) + 1;
  }

  frameFor(who, viewKey) {
    return MEMBERS[who]?.frame?.[viewKey] || null;
  }

  summary(ctx) {
    return ["wife", "daughter", "son"].map((id) => ({
      id,
      name: MEMBERS[id].name,
      short: MEMBERS[id].short,
      status: this.status(id, ctx),
      mood: this.moodLabel(id, ctx),
    }));
  }
}
