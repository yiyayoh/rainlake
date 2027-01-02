// Interactive in-game smartphone for Rainlake V1.1
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

const DEFAULT_CHATS = [
  {
    who: "林岚（妻子）",
    side: "in",
    time: "17:18",
    text: "营地天幕支好了，锅里刚下菌菇，你把车尾箱的备用雨衣顺手拿过来。",
  },
  {
    who: "宁溪（女儿）",
    side: "in",
    time: "17:24",
    text: "爸，这边山里信号一会儿一格一会儿没网，照片先存本地吧。",
  },
  {
    who: "小满",
    side: "in",
    time: "17:31",
    text: "爸爸我和姐姐在湖边折小纸船啦！",
  },
];

const QUICK_REPLIES = [
  {
    id: "dinner",
    label: "马上回来摆碗筷",
    reply: {
      who: "林岚（妻子）",
      text: "好，锅里正冒热气呢，别淋着雨。",
    },
  },
  {
    id: "rain",
    label: "雨好像大了，穿好雨衣",
    reply: {
      who: "宁溪（女儿）",
      text: "收到，我帮小满把帽子系紧了。",
    },
  },
  {
    id: "photo",
    label: "湖边雾气挺好看，我多拍几张",
    reply: {
      who: "林岚（妻子）",
      text: "行，等回家洗几张出来夹相册里。",
    },
  },
];

const CONTACTS = [
  {
    id: "wife",
    name: "林岚（妻子）",
    sub: "家庭 · 营地天幕",
    number: "138 ···· 4219",
    okLine: "“喂？我就在餐桌这边忙晚饭呢，你转个身就能看见我啦。”",
    weakLine: "信号断断续续，听筒里只传来一阵潮湿的风雨沙沙声。",
  },
  {
    id: "daughter",
    name: "宁溪（女儿）",
    sub: "家庭 · 湖边",
    number: "139 ···· 0815",
    okLine: "“爸，我在带小满看湖呢，这边风有点凉。”",
    weakLine: "“喂……爸？听不清……”电话在电流声里自动挂断了。",
  },
  {
    id: "son",
    name: "小满手表",
    sub: "儿童定位手表",
    number: "短号 661",
    okLine: "“爸爸！小纸船浮起来了！”（背景里能听见清晰的雨打水面声）",
    weakLine: "对方设备离线，暂无法接通。",
  },
  {
    id: "ranger",
    name: "雨湖值班室",
    sub: "景区固定电话",
    number: "0571-88·· 1004",
    okLine: "“您好，雨湖管理处。今晚山区有降雨降温，请露营游客远离深水区。”",
    weakLine: "嘟……嘟……无人接听，线路里只有微弱的电流底噪。",
  },
  {
    id: "sos",
    name: "紧急呼叫",
    sub: "110 / 120 应急通道",
    number: "110",
    okLine: "当前并非紧急险情，已取消拨出。",
    weakLine: "仅限紧急呼叫，山区基站搜寻中……已取消拨出。",
  },
];

const DEFAULT_CALLS = [
  { name: "林岚（妻子）", time: "16:52", note: "呼入 · 1分14秒", missed: false },
  { name: "雨湖值班室", time: "14:15", note: "呼出 · 0分48秒", missed: false },
];

const MAP_PINS = [
  { id: "overlook", label: "观湖台", x: 46, y: 10 },
  { id: "road", label: "环湖公路", x: 18, y: 16 },
  { id: "car", label: "汽车", x: 24, y: 31 },
  { id: "pavilion", label: "避雨亭", x: 66, y: 14 },
  { id: "steps", label: "旧石阶", x: 76, y: 27 },
  { id: "woods", label: "山林深处", x: 84, y: 42 },
  { id: "tent", label: "帐篷", x: 28, y: 48 },
  { id: "home", label: "餐桌", x: 52, y: 46 },
  { id: "shore", label: "湖岸", x: 72, y: 60 },
  { id: "dock", label: "栈桥", x: 50, y: 74 },
  { id: "oldpier", label: "废弃码头", x: 78, y: 80 },
];

const APPS = [
  ["chat", "家庭群", "#2e8b57"],
  ["call", "通话", "#2f7d6d"],
  ["camera", "相机", "#4c5a67"],
  ["video", "录像", "#8d3c3c"],
  ["gallery", "相册", "#7b5e3b"],
  ["recorder", "录音机", "#6f4458"],
  ["weather", "天气", "#31698a"],
  ["map", "地图", "#3f6e52"],
  ["compass", "指南针", "#59526c"],
];

export class Smartphone {
  constructor(root, api) {
    this.root = root;
    this.api = api;
    this.open = false;
    this.unlocked = false;
    this.screen = "lock";
    this.battery = 68;
    this.drainAcc = 0;
    this.unread = 1;
    this.chats = DEFAULT_CHATS.map((m) => ({ ...m }));
    this.replied = [];
    this.calls = DEFAULT_CALLS.map((c) => ({ ...c }));
    this.recordings = [];
    this.clips = [];
    this.callActive = null;
    this.callTimer = 0;
    this.recState = null;
    this.vidState = null;
    this.playingRec = -1;
    this.lastRender = 0;
    this.buildShell();
  }

  buildShell() {
    this.root.innerHTML = `
      <div class="ph-bezel">
        <div class="ph-notch"><span></span></div>
        <div class="ph-status">
          <b id="ph-clock">17:40</b>
          <span class="ph-right">
            <span id="ph-sig">4G</span>
            <span id="ph-bat">68%</span>
          </span>
        </div>
        <div id="ph-body" class="ph-body"></div>
        <div class="ph-dock">
          <button type="button" data-ph="lock">锁屏</button>
          <button type="button" data-ph="home">桌面</button>
          <button type="button" data-ph="close">收起</button>
        </div>
      </div>
    `;
    this.clockEl = this.root.querySelector("#ph-clock");
    this.sigEl = this.root.querySelector("#ph-sig");
    this.batEl = this.root.querySelector("#ph-bat");
    this.bodyEl = this.root.querySelector("#ph-body");

    this.root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ph]");
      if (!btn) return;
      const act = btn.dataset.ph;
      if (act === "close") return this.close();
      if (act === "lock") {
        this.unlocked = false;
        this.stopMedia();
        this.screen = "lock";
        this.render();
        return;
      }
      if (act === "home") {
        if (!this.unlocked) this.unlocked = true;
        this.stopMedia();
        this.screen = "home";
        this.render();
        return;
      }
      if (act === "unlock") {
        this.unlocked = true;
        this.screen = btn.dataset.target || "home";
        if (this.screen === "chat") this.unread = 0;
        this.render();
        return;
      }
      if (act === "app") {
        const app = btn.dataset.app;
        if (app === "camera") {
          this.close();
          this.api.openCamera();
          return;
        }
        this.stopMedia();
        this.screen = app;
        if (app === "chat") this.unread = 0;
        this.render();
        return;
      }
      if (act === "reply") return this.sendReply(btn.dataset.id);
      if (act === "dial") return this.dial(btn.dataset.id);
      if (act === "hangup") return this.hangup();
      if (act === "rec-toggle") return this.toggleAudioRec();
      if (act === "rec-play") return this.playAudioRec(Number(btn.dataset.idx));
      if (act === "vid-toggle") return this.toggleVideoRec();
      if (act === "pic") return this.api.openPhoto(Number(btn.dataset.idx));
      if (act === "pin") {
        this.api.visit(btn.dataset.id);
        this.render();
        return;
      }
      if (act === "weather-auto") {
        this.api.setClimate(null, null);
        this.render();
        return;
      }
      if (act === "weather-storm") {
        this.api.setClimate(3, 2);
        this.render();
        return;
      }
      if (act === "lock-lamp") {
        this.api.toggleLamp();
        this.render();
      }
    });
  }

  signalInfo() {
    const { phase, storm } = this.api.getEnv();
    const place = this.api.getPlace();
    const step = this.api.getStep();
    let bars = 2;
    if (["dock", "shore", "bank", "shallow", "trail", "oldpier", "woods", "steps", "pavilion"].includes(place))
      bars -= 1;
    if (place === "overlook") bars += 1;
    if (phase >= 1.8 || storm >= 1.5 || step >= 3) bars -= 1;
    if (phase >= 2.6 && storm >= 1.5) bars = 0;
    bars = clamp(bars, 0, 3);
    const label =
      bars === 0 ? "无服务" : bars === 1 ? "弱 · 1格" : "4G · " + bars + "格";
    return { bars, label };
  }

  toggle() {
    if (this.open) this.close();
    else this.show();
  }

  show() {
    this.open = true;
    this.root.hidden = false;
    this.screen = this.unlocked ? this.screen : "lock";
    this.render();
    this.api.onChange();
  }

  close() {
    if (!this.open) return;
    this.stopMedia();
    this.open = false;
    this.root.hidden = true;
    this.api.onChange();
  }

  stopMedia() {
    if (this.callTimer) {
      clearTimeout(this.callTimer);
      this.callTimer = 0;
    }
    this.callActive = null;
    if (this.recState) this.finishAudioRec();
    if (this.vidState) this.finishVideoRec();
    this.playingRec = -1;
  }

  glowLevel() {
    if (!this.open) return 0;
    if (this.screen === "lock") return 0.62;
    if (["weather", "gallery", "video", "compass"].includes(this.screen))
      return 1;
    return 0.86;
  }

  tick(dt) {
    const drainRate =
      (this.open ? 0.018 : 0.004) +
      (this.vidState ? 0.04 : 0) +
      (this.api.isLit() ? 0.008 : 0);
    this.drainAcc += dt * drainRate;
    if (this.drainAcc >= 1) {
      this.battery = clamp(this.battery - Math.floor(this.drainAcc), 5, 100);
      this.drainAcc %= 1;
    }
    if (!this.open) return;

    this.updateStatusBar();
    const now = performance.now();
    if (this.vidState) {
      this.vidState.sec += dt;
      if (this.vidState.sec >= 6) this.finishVideoRec();
      else if (now - this.lastRender > 240) {
        this.lastRender = now;
        this.updateLivePanel();
      }
    } else if (this.recState) {
      this.recState.sec += dt;
      if (this.recState.sec >= 10) this.finishAudioRec();
      else if (now - this.lastRender > 160) {
        this.lastRender = now;
        this.updateLivePanel();
      }
    } else if (this.screen === "compass" && now - this.lastRender > 70) {
      this.lastRender = now;
      this.updateLivePanel();
    } else if (this.screen === "weather" && now - this.lastRender > 600) {
      this.lastRender = now;
      this.updateLivePanel();
    }
  }

  updateStatusBar() {
    const t = this.api.getClock();
    if (this.clockEl.textContent !== t) this.clockEl.textContent = t;
    const sig = this.signalInfo().label;
    if (this.sigEl.textContent !== sig) this.sigEl.textContent = sig;
    const bat = this.battery + "%";
    if (this.batEl.textContent !== bat) this.batEl.textContent = bat;
  }

  updateLivePanel() {
    if (this.screen === "compass") {
      const flip = this.api.isLookingBack?.() ? 180 : 0;
      const deg = Math.round(((this.api.getHeading() - 0.5) * 140 + flip + 360) % 360);
      const needle = this.bodyEl.querySelector("#ph-needle");
      const degEl = this.bodyEl.querySelector("#ph-deg");
      if (needle) needle.style.transform = `rotate(${-deg}deg)`;
      if (degEl) degEl.textContent = `${deg}° ${this.dirName(deg)}${flip ? " · 回望" : ""}`;
    } else if (this.screen === "recorder" && this.recState) {
      const tm = this.bodyEl.querySelector("#ph-rec-time");
      if (tm) tm.textContent = this.fmtSec(this.recState.sec);
      const bars = this.bodyEl.querySelectorAll(".ph-wave i");
      const level = 0.3 + this.api.getEnv().storm * 0.25 + this.api.getGust() * 0.45;
      bars.forEach((el, i) => {
        const h = clamp(
          16 + Math.abs(Math.sin(performance.now() * 0.012 + i * 0.9)) * 78 * level,
          12,
          96,
        );
        el.style.height = h.toFixed(0) + "%";
      });
    } else if (this.screen === "video" && this.vidState) {
      const tm = this.bodyEl.querySelector("#ph-vid-time");
      if (tm) tm.textContent = "REC " + this.fmtSec(this.vidState.sec);
      const prev = this.bodyEl.querySelector("#ph-vid-live");
      if (prev) prev.src = this.api.capturePreview();
    } else if (this.screen === "weather") {
      const hum = this.bodyEl.querySelector("#ph-hum");
      const wnd = this.bodyEl.querySelector("#ph-wnd");
      if (hum) hum.textContent = Math.round(68 + this.api.getWetness() * 28) + "%";
      if (wnd) wnd.textContent = (1.6 + this.api.getGust() * 7.4).toFixed(1) + " m/s";
    }
  }

  dirName(deg) {
    const dirs = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
    return dirs[Math.round(deg / 45) % 8];
  }

  fmtSec(sec) {
    const s = Math.floor(sec);
    return (
      String(Math.floor(s / 60)).padStart(2, "0") +
      ":" +
      String(s % 60).padStart(2, "0")
    );
  }

  sendReply(id) {
    const item = QUICK_REPLIES.find((r) => r.id === id);
    if (!item || this.replied.includes(id)) return;
    this.replied.push(id);
    const sig = this.signalInfo();
    const nowTime = this.api.getClock();
    this.chats.push({
      who: "我",
      side: "out",
      time: nowTime,
      text: item.label,
      weak: sig.bars === 0,
    });
    this.api.save();
    this.render();
    if (sig.bars > 0) {
      setTimeout(() => {
        this.chats.push({
          who: item.reply.who,
          side: "in",
          time: this.api.getClock(),
          text: item.reply.text,
        });
        this.api.save();
        if (this.open && this.screen === "chat") this.render();
      }, 650);
    }
  }

  pushFamilyMessage(who, text) {
    if (!text) return;
    this.chats.push({
      who,
      side: "in",
      time: this.api.getClock(),
      text,
    });
    if (this.chats.length > 16) this.chats.shift();
    if (!this.open || this.screen !== "chat") this.unread = Math.min(9, this.unread + 1);
    if (this.open && (this.screen === "chat" || this.screen === "home" || this.screen === "lock"))
      this.render();
  }

  dial(id) {
    const c = CONTACTS.find((x) => x.id === id);
    if (!c) return;
    const sig = this.signalInfo();
    this.api.playTone(sig.bars > 0 ? "ring" : "static");
    this.callActive = {
      contact: c,
      status: sig.bars > 0 ? "正在呼叫……" : "信号微弱，尝试重连……",
      line: "",
    };
    this.calls.unshift({
      name: c.name,
      time: this.api.getClock(),
      note: sig.bars > 0 ? "呼出 · 已接通" : "呼出 · 信号中断",
      missed: sig.bars === 0,
    });
    if (this.calls.length > 8) this.calls.pop();
    this.api.save();
    this.render();
    this.callTimer = setTimeout(() => {
      if (!this.callActive) return;
      this.callActive.status = sig.bars > 0 ? "已接通 · 00:04" : "通话中断";
      this.callActive.line = sig.bars > 0 ? c.okLine : c.weakLine;
      this.render();
    }, 950);
  }

  hangup() {
    if (this.callTimer) clearTimeout(this.callTimer);
    this.callTimer = 0;
    this.callActive = null;
    this.render();
  }

  toggleAudioRec() {
    if (this.recState) this.finishAudioRec();
    else {
      this.playingRec = -1;
      this.recState = { sec: 0 };
      this.render();
    }
  }

  finishAudioRec() {
    if (!this.recState) return;
    const sec = Math.max(1, Math.round(this.recState.sec));
    const placeName = this.api.getPlaceName();
    const { phase, storm } = this.api.getEnv();
    const wName = ["小雨", "中雨", "暴雨"][clamp(Math.round(storm), 0, 2)];
    const note =
      phase >= 2 && ["栈桥", "湖岸", "浅滩"].includes(placeName)
        ? "环境底噪偏低，雨声背后能听见缓慢而沉重的水面起伏。"
        : storm >= 1.5
          ? "密集雨点与阵风混在一起，远处隐约有低频回响。"
          : `清晰的${wName}环境声，夹着营地附近的人声与木柴热气。`;
    this.recordings.unshift({
      title: `${this.api.getClock()} · ${placeName}`,
      meta: `${wName} · ${this.fmtSec(sec)}`,
      note,
    });
    if (this.recordings.length > 6) this.recordings.pop();
    this.recState = null;
    this.api.save();
    this.render();
  }

  playAudioRec(idx) {
    if (!this.recordings[idx]) return;
    this.playingRec = this.playingRec === idx ? -1 : idx;
    if (this.playingRec >= 0) this.api.playTone("playback");
    this.render();
  }

  toggleVideoRec() {
    if (this.vidState) this.finishVideoRec();
    else {
      this.vidState = { sec: 0, thumb: this.api.capturePreview() };
      this.render();
    }
  }

  finishVideoRec() {
    if (!this.vidState) return;
    const sec = Math.max(1, Math.round(this.vidState.sec));
    const thumb = this.api.capturePreview() || this.vidState.thumb;
    this.clips.unshift({
      label: `${this.api.getClock()} · ${this.api.getPlaceName()}`,
      dur: this.fmtSec(sec),
      thumb,
    });
    if (this.clips.length > 4) this.clips.pop();
    this.vidState = null;
    this.api.save();
    this.render();
  }

  render() {
    this.updateStatusBar();
    const { phase, storm } = this.api.getEnv();
    const tName = ["傍晚", "黄昏", "入夜", "深夜"][clamp(Math.round(phase), 0, 3)];
    const wName = ["小雨", "中雨", "暴雨"][clamp(Math.round(storm), 0, 2)];
    const temp = Math.round(16 - phase * 1.4 - storm * 0.8);

    if (this.screen === "lock") {
      const latest = this.chats.at(-1);
      this.bodyEl.innerHTML = `
        <div class="ph-lock">
          <div class="ph-lock-date">十月初四 星期六 · 雨湖</div>
          <div class="ph-lock-time">${this.api.getClock()}</div>
          <div class="ph-lock-pill">${tName} · ${wName} · ${temp}°C</div>
          <button type="button" class="ph-notif" data-ph="unlock" data-target="chat">
            <small>家庭群 · 刚刚</small>
            <b>${latest.who}</b>
            <span>${latest.text}</span>
          </button>
          <div class="ph-lock-actions">
            <button type="button" data-ph="lock-lamp">${this.api.isLit() ? "手电已开" : "手电筒"}</button>
            <button type="button" class="ph-unlock-btn" data-ph="unlock" data-target="home">轻点解锁</button>
          </div>
        </div>
      `;
      return;
    }

    if (this.screen === "home") {
      this.bodyEl.innerHTML = `
        <div class="ph-widget">
          <div>
            <b>雨湖营地</b>
            <small>${this.api.getPlaceName()} · ${tName} · ${wName}</small>
          </div>
          <strong>${temp}°C</strong>
        </div>
        <div class="ph-grid">
          ${APPS.map(
            ([id, name, color]) => `
            <button type="button" class="ph-app" data-ph="app" data-app="${id}">
              <i style="background:${color}">${name.slice(0, 1)}${
                id === "chat" && this.unread ? `<em>${this.unread}</em>` : ""
              }</i>
              <span>${name}</span>
            </button>
          `,
          ).join("")}
        </div>
      `;
      return;
    }

    if (this.screen === "chat") {
      const sig = this.signalInfo();
      const pendingReplies = QUICK_REPLIES.filter(
        (r) => !this.replied.includes(r.id),
      );
      this.bodyEl.innerHTML = `
        <div class="ph-head">
          <b>湖畔一家人 (4)</b>
          <small>${sig.label}</small>
        </div>
        <div class="ph-chat-list">
          ${this.chats
            .map(
              (m) => `
            <div class="ph-msg ${m.side}">
              <small>${m.who} · ${m.time}${m.weak ? " · 信号弱未送达" : ""}</small>
              <p>${m.text}</p>
            </div>
          `,
            )
            .join("")}
        </div>
        <div class="ph-replies">
          ${
            pendingReplies.length
              ? pendingReplies
                  .map(
                    (r) =>
                      `<button type="button" data-ph="reply" data-id="${r.id}">${r.label}</button>`,
                  )
                  .join("")
              : `<span class="ph-muted">已回复群内消息</span>`
          }
        </div>
      `;
      const list = this.bodyEl.querySelector(".ph-chat-list");
      if (list) list.scrollTop = list.scrollHeight;
      return;
    }

    if (this.screen === "call") {
      if (this.callActive) {
        const { contact, status, line } = this.callActive;
        this.bodyEl.innerHTML = `
          <div class="ph-calling">
            <div class="ph-avatar">${contact.name.slice(0, 1)}</div>
            <b>${contact.name}</b>
            <small>${contact.number}</small>
            <div class="ph-call-status">${status}</div>
            ${line ? `<p class="ph-call-line">${line}</p>` : ""}
            <button type="button" class="ph-hangup" data-ph="hangup">挂断</button>
          </div>
        `;
        return;
      }
      this.bodyEl.innerHTML = `
        <div class="ph-head"><b>联系人与通话</b><small>${this.signalInfo().label}</small></div>
        <div class="ph-list">
          ${CONTACTS.map(
            (c) => `
            <button type="button" class="ph-item" data-ph="dial" data-id="${c.id}">
              <div><b>${c.name}</b><small>${c.sub}</small></div>
              <span class="ph-tag">拨打</span>
            </button>
          `,
          ).join("")}
        </div>
        <div class="ph-subhead">最近通话</div>
        <div class="ph-list">
          ${this.calls
            .slice(0, 4)
            .map(
              (c) => `
            <div class="ph-log">
              <b>${c.name}</b>
              <small class="${c.missed ? "warn" : ""}">${c.note} · ${c.time}</small>
            </div>
          `,
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (this.screen === "gallery") {
      const pics = this.api.getPhotos();
      this.bodyEl.innerHTML = `
        <div class="ph-head"><b>相册</b><small>${pics.length} 张照片</small></div>
        ${
          pics.length
            ? `<div class="ph-thumbs">
                ${pics
                  .map(
                    (pic, i) => `
                  <button type="button" class="ph-thumb" data-ph="pic" data-idx="${i}">
                    <img src="${pic.src}" alt="${pic.label}" />
                    <span>${pic.label}</span>
                  </button>
                `,
                  )
                  .join("")}
              </div>`
            : `<div class="ph-empty">暂无照片，点桌面「相机」即可拍摄。</div>`
        }
      `;
      return;
    }

    if (this.screen === "video") {
      const liveSrc = this.vidState
        ? this.api.capturePreview() || this.vidState.thumb
        : this.api.capturePreview();
      this.bodyEl.innerHTML = `
        <div class="ph-head">
          <b>录像</b>
          <small id="ph-vid-time">${this.vidState ? "REC " + this.fmtSec(this.vidState.sec) : "待机"}</small>
        </div>
        <div class="ph-vid-box">
          <img id="ph-vid-live" src="${liveSrc}" alt="录像画面" />
          ${this.vidState ? `<span class="ph-rec-dot">● REC</span>` : ""}
        </div>
        <button type="button" class="ph-rec-btn ${this.vidState ? "active" : ""}" data-ph="vid-toggle">
          ${this.vidState ? "停止录像并保存片段" : "开始录制现场片段"}
        </button>
        <div class="ph-subhead">已录片段 (${this.clips.length})</div>
        <div class="ph-clips">
          ${
            this.clips.length
              ? this.clips
                  .map(
                    (c) => `
                <div class="ph-clip">
                  <img src="${c.thumb}" alt="${c.label}" />
                  <div><b>${c.label}</b><small>时长 ${c.dur}</small></div>
                </div>
              `,
                  )
                  .join("")
              : `<div class="ph-muted">可录制当前湖畔与夜雨实景片段。</div>`
          }
        </div>
      `;
      return;
    }

    if (this.screen === "recorder") {
      this.bodyEl.innerHTML = `
        <div class="ph-head">
          <b>环境录音机</b>
          <small id="ph-rec-time">${this.recState ? this.fmtSec(this.recState.sec) : "就绪"}</small>
        </div>
        <div class="ph-wave">${"<i></i>".repeat(16)}</div>
        <button type="button" class="ph-rec-btn ${this.recState ? "active" : ""}" data-ph="rec-toggle">
          ${this.recState ? "停止并保存录音" : "开始采集雨湖环境声"}
        </button>
        <div class="ph-subhead">录音记录 (${this.recordings.length})</div>
        <div class="ph-list">
          ${
            this.recordings.length
              ? this.recordings
                  .map(
                    (r, i) => `
                <button type="button" class="ph-item" data-ph="rec-play" data-idx="${i}">
                  <div>
                    <b>${r.title}</b>
                    <small>${r.meta}</small>
                    ${this.playingRec === i ? `<p class="ph-rec-note">${r.note}</p>` : ""}
                  </div>
                  <span class="ph-tag">${this.playingRec === i ? "播放中" : "试听"}</span>
                </button>
              `,
                  )
                  .join("")
              : `<div class="ph-muted">录下不同时段与地点的雨声、风声与水声。</div>`
          }
        </div>
      `;
      return;
    }

    if (this.screen === "weather") {
      const hum = Math.round(68 + this.api.getWetness() * 28);
      const wind = (1.6 + this.api.getGust() * 7.4).toFixed(1);
      this.bodyEl.innerHTML = `
        <div class="ph-head"><b>雨湖气象</b><small>海拔 486 m</small></div>
        <div class="ph-weather-hero">
          <strong>${temp}°C</strong>
          <div><b>${tName} · ${wName}</b><small>山区能见度偏低</small></div>
        </div>
        <div class="ph-metrics">
          <div><small>相对湿度</small><b id="ph-hum">${hum}%</b></div>
          <div><small>实时阵风</small><b id="ph-wnd">${wind} m/s</b></div>
          <div><small>夜间提示</small><b>谨防深水</b></div>
        </div>
        <div class="ph-subhead">今晚趋势</div>
        <div class="ph-forecast">
          <div><span>17:40</span><b>傍晚</b><small>小雨</small></div>
          <div><span>18:15</span><b>黄昏</b><small>中雨</small></div>
          <div><span>18:45</span><b>入夜</b><small>中雨</small></div>
          <div><span>19:05</span><b>深夜</b><small>暴雨</small></div>
        </div>
        <div class="ph-weather-btns">
          <button type="button" data-ph="weather-auto">恢复随剧情</button>
          <button type="button" data-ph="weather-storm">预览深夜暴雨</button>
        </div>
      `;
      return;
    }

    if (this.screen === "map") {
      const here = this.api.getPlace();
      this.bodyEl.innerHTML = `
        <div class="ph-head"><b>营地离线地图</b><small>点击地点前往</small></div>
        <div class="ph-map">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M0 58 Q28 50 54 64 T100 60 L100 100 L0 100 Z" fill="#0d2b36" />
            <path d="M0 70 Q35 62 65 78 T100 74 L100 100 L0 100 Z" fill="#071d26" />
            <path d="M18 12 L24 27 L30 46 L52 44 L72 58" fill="none" stroke="#9db5a755" stroke-width="1.3" stroke-dasharray="2.4 2" />
            <path d="M18 12 Q46 8 74 18 L82 36 L78 80" fill="none" stroke="#8eb3a24a" stroke-width="1.2" stroke-dasharray="2 2" />
            <path d="M52 44 L50 74 L78 80" fill="none" stroke="#d8b57488" stroke-width="1.4" />
          </svg>
          ${MAP_PINS.map(
            (pin) => `
            <button type="button" class="ph-pin ${pin.id === here ? "here" : ""}" style="left:${pin.x}%;top:${pin.y}%" data-ph="pin" data-id="${pin.id}">
              <i></i><span>${pin.label}</span>
            </button>
          `,
          ).join("")}
        </div>
        <div class="ph-muted">当前位置：${this.api.getPlaceName()} · 离线等高线已缓存</div>
      `;
      return;
    }

    if (this.screen === "compass") {
      const flip = this.api.isLookingBack?.() ? 180 : 0;
      const deg = Math.round(((this.api.getHeading() - 0.5) * 140 + flip + 360) % 360);
      this.bodyEl.innerHTML = `
        <div class="ph-head"><b>指南针</b><small>随视野实时偏转</small></div>
        <div class="ph-compass">
          <div class="ph-dial">
            <span class="n">北</span><span class="e">东</span>
            <span class="s">南</span><span class="w">西</span>
            <div id="ph-needle" class="ph-needle" style="transform:rotate(${-deg}deg)"></div>
          </div>
          <b id="ph-deg">${deg}° ${this.dirName(deg)}${flip ? " · 回望" : ""}</b>
          <small>30°18'24"N · 119°42'11"E · 海拔 486 m</small>
        </div>
      `;
    }
  }

  exportState() {
    return {
      battery: this.battery,
      unread: this.unread,
      replied: this.replied,
      chats: this.chats.slice(-12),
      calls: this.calls.slice(0, 6),
      recordings: this.recordings.slice(0, 6),
    };
  }

  loadState(saved) {
    if (!saved || typeof saved !== "object") {
      this.reset();
      return;
    }
    this.battery = clamp(Number(saved.battery) || 68, 5, 100);
    this.unread = Number.isFinite(saved.unread) ? saved.unread : 1;
    this.replied = Array.isArray(saved.replied) ? saved.replied : [];
    this.chats =
      Array.isArray(saved.chats) && saved.chats.length
        ? saved.chats
        : DEFAULT_CHATS.map((m) => ({ ...m }));
    this.calls =
      Array.isArray(saved.calls) && saved.calls.length
        ? saved.calls
        : DEFAULT_CALLS.map((c) => ({ ...c }));
    this.recordings = Array.isArray(saved.recordings) ? saved.recordings : [];
    this.clips = [];
    this.unlocked = false;
    this.screen = "lock";
  }

  reset() {
    this.stopMedia();
    this.open = false;
    this.root.hidden = true;
    this.unlocked = false;
    this.screen = "lock";
    this.battery = 68;
    this.unread = 1;
    this.replied = [];
    this.chats = DEFAULT_CHATS.map((m) => ({ ...m }));
    this.calls = DEFAULT_CALLS.map((c) => ({ ...c }));
    this.recordings = [];
    this.clips = [];
  }
}
