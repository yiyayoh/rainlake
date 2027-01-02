# 雨湖序章 V1.7 交接

本轮基于 V1.6 提交 c6c243f，聚焦电影镜感与真机手感精修：上线影院「纯观景模式」、手电阻尼追踪与雨夜光束雨丝微光、车厢挡风玻璃柔边擦雾与自然回雾、云台拖拽惯性与双击平滑推镜复位，以及内嵌原片离线内存 `Blob` 流畅播放与探索/阅读自适应帧率优化。保持全部 26 组实景、原片、分支与 `rainlake.cinema.5` / `rainlake.archive.1` 100% 兼容。

## 本轮做了什么

1. **电影镜感与光影细修（`cinema/lens.js`）**：手电光斑新增 `beamTarget` 平滑阻尼追踪，并在户外雨夜光锥内叠加暖白雨丝散射微光；`cabin` 挡风玻璃改用离屏软羽化蒙版擦雾并在约 10 秒内自然由外向内重新凝雾；自由探索与纯观景下加入极克制的手持呼吸微漂（取景器与航拍自动锁定）；新增 `resetView()` 与同帧 `focusGoal` 像素对齐。
2. **影院纯观景模式与真机操控（`index.html` + `game.js`）**：`#atmo` 面板新增「纯观景」开关（快捷键 `U`、`Esc` / 返回键 / `#cinemaExit` 退出），柔滑隐藏 HUD 与暗角保留纯实景与声场；新增短促柔和的视角拖拽惯性、双击空白实景在标准视角与 `1.6×` 细看间平滑推拉、以及静音快捷键 `N`。
3. **离线视频流畅度与性能打磨（`game.js` + `index.html` + `test.mjs`）**：首屏就绪后后台将单文件内嵌的 `data:video/mp4` 转为离线内存 `Blob` URL 并配合 `preload="auto"`，解决大体积 `data:` 视频在 Chromium 下的缓冲停顿问题；`frame(ms)` 采用探索 50fps / 对话与标题 30fps 自适应节奏；`test.mjs` 在完成分支后及时关闭标签释放并发资源。

## 关键文件与验收

- 核心改动：`cinema/lens.js`、`game.js`、`index.html`、`package.json`、`test.mjs`、`v17.test.mjs`、`README.md`、`HANDOVER.md`、`GEMINI_HANDOVER.md`。
- 单文件产物：`play.html` 与 `docs/index.html` 逐字节一致（`23,046,523` 字节，SHA-256：`2C7D7F1D207AF62D76A1624CEAF0A27897885E104860D62527481208BF041870`）。
- 自动化回归：`npm test` 依次运行全部 11 套离线 Chrome 回归（`test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10`–`v17.test.mjs`，全部退出码 `0`，首屏 `readyMs` 均在 774–786ms）。
- 无剧透实机图位于 `shots/v17/`（`cinema1440.jpg`、`beam1440.jpg`、`cinema390.jpg`）。

---

# 雨湖序章 V1.6 交接

本轮基于 V1.5 提交 8bd62d5，新增 8 幅 16:9 写实实景（总计 26 幅写实场景），上线真实反向视角「回头看」、核心纯风景独立深夜实拍底图平滑过渡，以及山腰观湖台与旧避雨亭两处新探索地点。保持原有主线、原片、分支与 `rainlake.cinema.5` / `rainlake.archive.1` 完全兼容。

## 本轮做了什么

1. **8 幅新写实实景入库与 WebP 编码**：`dock_back`、`oldpier_back`、`road_back`、`woods_back`（4 张 180° 实景反向视角）、`dock_night`、`road_night`（2 张机位严格对齐的独立深夜暴雨实拍图）、`overlook`（山腰观湖台）、`pavilion`（雨湖旧避雨亭），均标准化为 1672×941 PNG 与 `cwebp -q 94` 运行副本。
2. **真实反向「回头看」与独立深夜实拍过渡（`cinema/lens.js` + `cinema/audio.js` + `game.js`）**：`BACK_VIEWS` 将 `dock`/`oldpier`/`road`/`woods` 的「回头看」升级为真实反向实景切换并自动对齐空间声场；`Camera.draw` 为含 `nightKey` 的纯风景点在入夜→深夜平滑叠化独立深夜实拍底图并按比例衰减叠加压暗，避免夜景发闷。
3. **两处新地点与 11 地标手机地图（`cinema/lens.js` + `cinema/audio.js` + `cinema/phone.js` + `cinema/bag.js`）**：接入 `overlook`（高处山风、远望营地暖灯）与 `pavilion`（新增 `tile` 青瓦屋檐雨滴声与半封闭木亭回响），升级手机离线地图至 11 地标并扩展背包组合装备使用场景；修正竖屏 390×844 下 `#observe` 与两行路径栏的纵向避让。

## 关键文件与验收

- 核心改动：`cinema/lens.js`、`cinema/audio.js`、`cinema/phone.js`、`cinema/bag.js`、`game.js`、`index.html`、`package.json`、`v14.test.mjs`、`v16.test.mjs`、8 组新 PNG 与 WebP 资源、`README.md`、`HANDOVER.md`、`GEMINI_HANDOVER.md`。
- 单文件产物：`play.html` 与 `docs/index.html` 逐字节一致（`23,040,716` 字节，SHA-256：`FC954218EA1DA666BB04B6FD3F20E9472BEB4EC76A6CF2BC64B670F8D89731FE`）。
- 自动化回归：`npm test` 依次运行全部 10 套离线 Chrome 回归（`test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10`–`v16.test.mjs`，全部退出码 `0`）。
- 无剧透实机图位于 `shots/v16/`（`dock-back1440.jpg`、`dock-night1440.jpg`、`road-night1440.jpg`、`overlook1440.jpg`、`pavilion1440.jpg`、`overlook-mobile390.jpg`）。

---

# 雨湖序章 V1.5 交接

本轮基于 V1.4 提交 bfb7a99，完成 V1.0–V1.5 全路线图收官打磨。保持原 14 幅 + V1.4 新增 4 幅共 18 幅写实场景、原片、剧情分支与旧存档键 `rainlake.cinema.5` 完全兼容。对外报告和截图仅限标题页档案、开场营地与调查记录。

## 本轮做了什么

1. **跨周目「往日手记」与多分支记忆回响（`cinema/echoes.js` + `game.js` + `index.html`）**：新增独立跨周目档案 `rainlake.archive.1`（重开新游戏不丢失），记录 3 处雨夜终章解锁进度（未解锁严格隐藏）与 5 项露营/探索印记；跨版本选择（露营日常、手机群聊/录音、家人陪伴、4 处新区域踏查与背包组合装备）汇入调查记录「记忆回响」与终章尾声段落，并支持二周目开场与营地闲聊的细微呼应。
2. **家人跨版本动态联动（`cinema/family.js`）**：林岚、宁溪与小满的实时状态与营地闲聊扩展至对 V1.4 环湖公路/旧码头/山林探索及组合装备（防雨松脂火绒等）的自然回应，以及二周目微弱既视感闲聊。
3. **完整声音、拟音与可选中文语音打磨（`cinema/audio.js` + `index.html` + `game.js`）**：新增克制的 D-Dorian 生成式雨湖轻配乐（深夜暴雨阶段自动退场让位给纯粹自然声场）、快门/手电开关/翻页拟音，以及 `#atmo` 面板「配乐 / 朗读」独立开关（浏览器中文 Web Speech API，默认关闭，`acoustics` 字段向下兼容旧档）。

## 关键文件与验收

- 核心改动：`cinema/echoes.js`、`cinema/audio.js`、`cinema/family.js`、`game.js`、`index.html`、`package.json`、`v15.test.mjs`、`README.md`、`HANDOVER.md`、`GEMINI_HANDOVER.md`。
- 单文件产物：`play.html` 与 `docs/index.html` 逐字节一致（`17,934,660` 字节，SHA-256：`1FDADCE417143EBBF8120B109AF0E6E6EA46FE8BDC521F00054E7EE19EB16C53`）。
- 自动化回归：`npm test` 依次运行全部 9 套离线 Chrome 自动化回归（`test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10`–`v15.test.mjs`，全部退出码 `0`，覆盖 1440×810、390×844、844×390、568×320）。
- 无剧透实机图位于 `shots/v15/`（`archive1440.jpg`、`atmo1440.jpg`、`journal-echo1440.jpg`、`mobile390.jpg`）。

## 限制与后续建议

未在实体手机与 Safari 实测；浏览器中文语音朗读音色取决于终端系统自带语音包。V1.0–V1.5 既定路线图已全部落地，后续可按需接入专业配音音频文件或扩展第二章新实景章节。

---

# 雨湖序章 V1.4 交接

本轮基于 V1.3 提交 08c6f21。保持原 14 幅写实场景、原片、剧情分支、V1.0 昼夜天气、V1.1 智能手机、V1.2 家庭系统、V1.3 物理水体与空间声场，以及旧存档键 `rainlake.cinema.5` 完全兼容。对外报告和截图仅限开场日常与扩建探索环境。

## 本轮做了什么

1. **4 处新写实实景地图扩建（总计 18 场景）**：生成并标准化入库 1672×941 写实 PNG 与 `cwebp -q 94` 运行副本：`oldpier`（废弃码头）、`road`（环湖公路）、`steps`（旧石阶）、`woods`（山林深处）；在 `cinema/lens.js`、`cinema/audio.js` 与 `cinema/phone.js` 中补全连续水面轮廓、路灯/滴水/湿润区、湿沥青/湿青石/松针/朽木材质声学及 9 地标离线手机地图。
2. **连续路径穿行与通用回头观察（`game.js` + `cinema/lens.js` + `cinema/audio.js`）**：建立营地与 4 处扩建区域的双向路径图（`#paths` 与场景直接点按前行），切换时带步态轻推镜与地形脚步声；新增通用「回头看」（快捷键 `B`），同步倒转耳机左右声场与手机指南针 180° 并给出对应回望观察轻提示。
3. **随身背包、拾取与组合使用（`cinema/bag.js` + `game.js` + `index.html`）**：新增 `FieldBag` 模块与 `#bagBtn`（快捷键 `I`）/ `#pack` 抽屉，支持 4 处新区域 6 件环境物件拾取、检视、两两组合为 3 件实用露营/调查装备（防雨松脂火绒、防雾擦镜包、林间折返路标）并在对应场景使用。
4. **弱化指引模式与存档兼容**：`#atmo` 面板新增「指引（标准 / 弱化）」（快捷键 `H`），弱化后隐藏任务菱形、操作提示与拾取提示；`bag` 与 `explore` 状态写入 `rainlake.cinema.5`，旧档缺字段自动回退为空背包与标准指引。

## 关键文件与验收

- 核心改动：`cinema/bag.js`、`cinema/lens.js`、`cinema/audio.js`、`cinema/phone.js`、`game.js`、`index.html`、`package.json`、`v14.test.mjs`、`cinema/{oldpier,road,steps,woods}.png`、`cinema/web/{oldpier,road,steps,woods}.webp`、`cinema/web/sources.json`、`README.md`、`HANDOVER.md`、`GEMINI_HANDOVER.md`。
- 单文件产物：`play.html` 与 `docs/index.html` 逐字节一致（`17,920,106` 字节，SHA-256：`BE7895E8C5A4E489DA4D1BFD04DE252AABD99A240C2AE94ACB788A2E0B852A1B`）。
- 自动化回归：`npm test` 依次运行 `test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10.test.mjs`、`v11.test.mjs`、`v12.test.mjs`、`v13.test.mjs`、`v14.test.mjs`（全部退出码 `0`，覆盖 1440×810、390×844、844×390、568×320）。
- 无剧透实机图位于 `shots/v14/`（`road1440.jpg`、`steps1440.jpg`、`woods1440.jpg`、`oldpier1440.jpg`、`pack1440.jpg`、`mobile390.jpg`）。

## 限制与下一步

未在实体手机与 Safari 实测。下一步可按路线图推进收官阶段 **V1.5（剧情深度、多分支记忆回响、重玩价值与完整声音打磨）**。

---

# 雨湖序章 V1.3 交接

本轮基于 V1.2 提交 3e694a1。保持原 14 幅写实场景、原片、剧情分支、V1.0 昼夜天气、V1.1 智能手机、V1.2 家庭系统与旧存档键 `rainlake.cinema.5` 完全兼容。对外报告和截图仅限开场日常与湖岸环境氛围。

## 本轮做了什么

1. **湖泊物理质感与深水光学折射层（`cinema/water.js` + `cinema/lens.js`）**：为 8 处涉水写实场景建立连续无接缝水面轮廓，新增 `drawLakeSurface`（透视压缩风动细波与暗涌、上下羽化的菲涅尔天光/暮色/闪电反射、深水光学吸收与缓慢水下暗流、波纹切分的马灯倒影、浅滩卵石微弱折射光纹与纸船细浪），同步增强水体深度光学层次；扩展多处湖岸点按击水涟漪与水花飞沫效果。
2. **三维空间声场与材质声学引擎（`cinema/audio.js` + `game.js` + `index.html`）**：抽离并升级为独立 `Soundscape` 模块——双声道去相关雨声与湖浪声场、随镜头拖动实时旋转的立体声像、按水岸远近衰减的高频滤波与深水低频水压层、室内（帐内/车厢）与户外低通隔声及早期反射差异、按材质分层的雨点（帆布/水面/玻璃/树叶）与移动脚步声（湿木板/碎石/松针/帐篷/车门）、左右声道定位的落水声与远山回声滚雷。
3. **面板与存档兼容（`index.html` + `game.js`）**：`#atmo` 面板新增「声场（立体 / 平衡）」切换与当前场景声学状态只读提示，写入 `rainlake.cinema.5` 的 `acoustics` 字段，旧档缺字段自动回退为 `spatial: true`。

## 关键文件与验收

- 核心改动：`cinema/water.js`、`cinema/lens.js`、`cinema/audio.js`、`game.js`、`index.html`、`package.json`、`v13.test.mjs`、`README.md`、`HANDOVER.md`、`GEMINI_HANDOVER.md`。
- 单文件产物：`play.html` 与 `docs/index.html` 逐字节一致（`14,646,535` 字节，SHA-256：`0CA0ADDB0FDAED80816358090B228F24B968F2115833EA67BD07C4F32F72BE2E`）。
- 自动化回归：`npm test` 依次运行 `test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10.test.mjs`、`v11.test.mjs`、`v12.test.mjs`、`v13.test.mjs`（全部退出码 `0`，覆盖 1440×810、390×844、844×390、568×320）。
- 无剧透开场实机图位于 `shots/v13/`（`dock-evening1440.jpg`、`dock-midnight1440.jpg`、`dock-atmo1440.jpg`、`shallow1440.jpg`、`dock-mobile390.jpg`）。

## 限制与下一步

未在实体手机与 Safari 实测。下一步可按路线图推进 **V1.4（地图扩建：废弃码头、环湖公路、旧石阶、山林深处，可接入新绘制的 16:9 写实原图，以及连续移动、背包与自由调查）**。

---

# 雨湖序章 V1.2 交接

本轮基于 V1.1 提交 2bcff95。保持原 14 幅写实场景、原片、剧情分支、V1.0 昼夜天气、V1.1 智能手机与旧存档键 `rainlake.cinema.5` 完全兼容。对外报告和截图仅限开场日常。

## 本轮做了什么

1. **家庭行为、状态与选择记忆模块（`cinema/family.js`）**：为林岚、宁溪、小满建立独立的实时状态、心情标签、环境搭话/打趣词库与多选项日常邀请，自动读取 V0.9 `outing`、V1.1 `handset` 与本轮互动标签并体现在后续台词中。
2. **自然镜头推近与手机群聊联动（`cinema/lens.js` + `cinema/phone.js` + `game.js`）**：`Camera.focusOn/clearFocus` 在与家人交谈时平滑推近对应人物构图；完成家人互动后通过 `Smartphone.pushFamilyMessage` 同步推送至「湖畔一家人 (4)」群聊并写入沿途随记。
3. **入口与存档兼容（`index.html` + `game.js`）**：左上角新增 `#kin`（快捷键 `C`），底部新增非遮挡式 `#banter` 主动闲聊与邀请条；`family` 状态写入 `rainlake.cinema.5`，旧档缺字段自动初始化。

## 关键文件与验收

- 核心改动：`cinema/family.js`、`cinema/lens.js`、`cinema/phone.js`、`game.js`、`index.html`、`package.json`、`v12.test.mjs`、`README.md`、`HANDOVER.md`。
- 自动化回归：`npm test` 依次运行 `test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10.test.mjs`、`v11.test.mjs`、`v12.test.mjs`（全部退出码 `0`，覆盖 1440×810、390×844、844×390、568×320）。
- 无剧透开场实机图位于 `shots/v12/`（`banter1440.jpg`、`kin1440.jpg`、`mobile390.jpg`）。

## 限制与下一步

未在实体手机与 Safari 实测。下一步可按路线图推进 **V1.3（湖泊物理、水体反射/波纹深度与空间音效升级）**，或接入用户后续绘制的写实新场景原图。

---

# 雨湖序章 V1.1 交接

本轮基于 V1.0 提交 885ac4d。保持原 14 幅写实场景、原片、剧情分支、V1.0 昼夜天气与旧存档键 `rainlake.cinema.5` 完全兼容。对外报告和截图仅限开场日常与夜色氛围。

## 本轮做了什么

1. **完整游戏内智能手机模块（`cinema/phone.js`）**：实现锁屏（时钟、日期、气温、通知、快捷手电）、状态栏（实时时间、随地点与夜雨衰减的信号、缓慢消耗的电量）及九宫格桌面（家庭群、通话、相机、录像、相册、录音机、天气、地图、指南针）。
2. **手机屏幕环境光联动（`cinema/lens.js`）**：开启手机时向周围实景投射柔和冷白 OLED 屏幕泛光（夜间尤明显），收起后平滑熄灭。
3. **工具栏与快捷操作（`index.html` + `game.js`）**：保留 `#phone`（`P` 键）一键进入相机取景器以完全兼容既有流程与测试，新增 `#smart`（`M` 键）唤出完整智能手机；新增拨号音/弱信号底噪/回放提示音合成；`handset` 状态写入 `rainlake.cinema.5`，旧档缺字段自动初始化。

## 关键文件与验收

- 核心改动：`cinema/phone.js`、`cinema/lens.js`、`game.js`、`index.html`、`package.json`、`v11.test.mjs`、`README.md`、`HANDOVER.md`。
- 自动化回归：`npm test` 依次运行 `test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10.test.mjs`、`v11.test.mjs`（全部退出码 `0`，覆盖 1440×810、390×844、844×390、568×320）。
- 无剧透开场实机图位于 `shots/v11/`（`lock1440.jpg`、`home1440.jpg`、`chat1440.jpg`、`map1440.jpg`、`mobile390.jpg`）。

## 限制与下一步

未在实体手机与 Safari 实测。下一步可按路线图推进 **V1.2（家庭行为、人物状态、对话扩充）**，或接入用户新绘制的写实场景原图。

---

# 雨湖序章 V1.0 交接

本轮基于 V0.9 提交 2d76d13。保持原 14 幅写实场景、原片、剧情分支与旧存档键 `rainlake.cinema.5` 完全兼容。对外报告和截图仅限开场日常与夜色氛围。

## 本轮做了什么

1. **实时四时段昼夜光影引擎（`cinema/lens.js`）**：为全部 14 个镜头建立傍晚、黄昏、入夜、深夜四档平滑过渡；黄昏叠加天际线暖光带，入夜与深夜通过 `multiply` 暗部压缩与湖畔孤立暗角保留写实层次，室内镜头（`inside` / `cabin`）保持内外光比反差。
2. **动态天气与雷电声场（`cinema/lens.js` + `game.js`）**：支持小雨、中雨、暴雨三档，雨丝密度、速度、阵风斜角、水面涟漪、车窗水流与屋檐滴水同步联动；中雨/暴雨有机触发双脉冲远山闪电，并按距离延迟 1.15–3.4 秒合成室内外差异化滚雷与风声。
3. **夜间照明与表面湿润度（`cinema/lens.js`）**：营灯随夜色扩大暖光晕并受阵风微晃；手电筒在夜间以柔边遮罩真实照亮底层实景细节；车前路灯与车内仪表补充夜色柔光；户外地面、湿木板、车身与帆布随湿润度呈现柔边水光与雨滴微溅。
4. **轻量环境调节与存档兼容（`index.html` + `game.js`）**：工具栏新增「天色」浮层（快捷键 T / G），默认「随剧情」自然推进，也支持手动切换四时段、三档雨势与闪电测试；`climate` 字段写入 `rainlake.cinema.5`，旧档缺字段自动回退为随剧情自然推进。

## 关键文件与验收

- 核心改动：`cinema/lens.js`、`game.js`、`index.html`、`package.json`、`v10.test.mjs`、`README.md`、`HANDOVER.md`。
- 自动化回归：`npm test` 依次运行 `test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10.test.mjs`，覆盖 1440×810、390×844、844×390 与 568×320，验证亮度对比、手电照亮、闪电触发、读档恢复与 0 报错。
- 无剧透开场实机图位于 `shots/v10/`（`evening1440.jpg`、`dusk1440.jpg`、`midnight1440.jpg`、`midnight-lamp1440.jpg`、`midnight-mobile390.jpg`、`car-night1440.jpg`）。

## 限制与下一步

未在实体手机与 Safari 实测。下一步可按路线图推进 **V1.1（完整游戏内手机系统：锁屏、家庭群聊、相册、录像、天气与指南针）**，或按需补充独立深夜实景原图替换/叠加关键湖岸镜头。

---

# 雨湖序章 V0.9 交接

本轮基于 V0.8 提交 e8e8027。后续每次更新都在文件顶部补充同样的交接栏目，保留历史记录。对外报告和截图只使用开场日常。

## 本轮做了什么

1. 将原图作为参照生成五幅新写实场景，原九幅与原片未替换。新增的 tea、shallow、inside、cabin、trail 均保留 PNG 原件和 WebP 运行副本。十四幅场景打入单文件。
2. 开场每个主地点都可按 V 或点左上按钮进入第二视角。E 或交互按钮打开生活选择，J 展开日记。五处都选过后生成当天的短文。重复选择允许更改，不重复计数。两处家庭镜头限早期阶段，其他镜头随主线开放。沿林径、在帐内和浅滩还可点远处地标直接切换地点。
3. 车内有玻璃流水、局部擦雾与简笔画。室内外雨声与湖水声有区别。按地点遮挡雨丝，增加暮色渐变。人物用新静帧体现动作，不具备连续动作或口型。
4. 保留原主线与调查玩法。旧键 rainlake.cinema.5 的 away 表示当前副视角，outing 保存五处选择。旧档缺字段时回退到主视角和空日记。开始新游戏会清空本轮记录。

## 关键文件与验收

- game.js 管理 detours、switchView、keepsake、diary 和存档。cinema/lens.js 管理画面、光照及车窗。index.html 为界面。day.test.mjs 为新增回归。shots/v09/ 保存无剧透实机截图。
- 安装 Node.js 24 与 Chrome 后运行 npm ci、npm run build、npm test。更新 PNG 才需要 cwebp 与 npm run encode。日常测试输出到 test-shots/，不覆盖历史截图。
- 验收项包括 1440×810 键鼠、390×844 与 844×390 触控模拟的五处进入和退出、不同选择、读档恢复、日记生成、返回主线。另跑原流程和相机专项，包括 568×320 小屏。测试脚本含路线，请勿向玩家展示。
- 单文件 play.html 与 docs/index.html 均为 14,546,942 字节，SHA-256 为 AE2D38133371F36B533B0E29DDDDDECEFCEDDFD457316F08FB999035294A1D56。发布目标为 GitHub main 与 Pages，最终提交号和线上核验见本轮交付记录。

## 限制与下一步

未在实体手机和 Safari 实测。生成静帧间可能存在面貌与营地相对位置差异。昼夜变化用分层调色与灯光表现，尚无独立深夜全套场景。后续优先完善跨镜头连续性、人物生活动作及真实移动端表现，再扩充新地点。每轮明确哪些内容已发布，哪些只做了本地验证。

---

# 雨湖序章 V0.8 交接

从 24adb27 继续开发。沿用 V0.7 九张写实场景和原片。人物仍是静帧。保持原主线、旧存档兼容与定点探索。

## 新增内容

- cinema/water.js 负责独立的水面和水下动画层。取景、变焦、运动节奏与暂停由 game.js 的 fieldwork 驱动，cinema/lens.js 在场景坐标内合成。新效果按进度开放。开场不显示后段内容。
- game.js 内的 assignment 和 collect 根据视野位置和倍率记录影集，notebook 提供三联明信片 JPEG 导出。缩略图按目标中心裁切。六张近期照片继续独立轮换。
- 沿用 rainlake.cinema.5，新增 collection。缺少字段的旧存档按空影集处理。存储空间不足时优先保留原主线进度。新游戏重置新增记录。影集、观察和航拍记录均为可选内容。
- 操作和打包见下方历史说明。运行 npm test 进行回归，test.mjs 已增加取景收录、导出、读档、悬停及直接通过的路径。camera.test.mjs 另测手机拍照、相册和旧存档。截图位于 shots/v08/。
- 本次构建 play.html 与 docs/index.html 各 11,065,093 字节。SHA-256 为 635973722BCAE6DD1F6F29A065B2EBF9623C2CD977B7F195920B7D1DA92433B3。

尚未实测实体手机及 Safari。后续重点复核触控跟随、长时游玩和强光环境下的水面可见度。展示进度仅使用开场图片，避免剧透。

---

# 雨湖序章 V0.7 交接

从 GitHub main 的 46dce4d（V0.6）继续。当前仓库公开，主角与家人仍采用写实静帧。原有九张 PNG、短片及任务流程保留。V0.7 重点是环境观察、拍照与加载性能。

## 使用和维护

- play.html 直接离线打开。docs/index.html 为相同构建产物。两者 SHA-256 均为 63870AAB6B083B6B24D0560DEA12ACA0F5093888E4CB1554FF54776213033CC4。
- Node.js 24 与 Chrome 下依次执行 npm ci、npm run build、npm test。原有 index.html 使用模块导入，需经构建。截图默认写入忽略的 test-shots/，仅选取开场画面交付，当前版本的实机图在 shots/v07/。
- 继续用 cinema/ 中 PNG 作为母版。cinema/web/ 存储同分辨率 WebP 与源图哈希。build.mjs 校验源图，若母版发生变化或压缩文件缺失则回退到原图。改图后可用本地 cwebp 执行 npm run encode 再构建，日常打包无需安装编码器。本次编码用 libwebp 1.2.2，质量 94，有损压缩。
- cinema/lens.js 维护世界坐标、雨丝遮挡、码头水纹、叶尖滴水、灯影、点按测光和横竖屏构图。game.js 负责地点音效、热点、沿途随记、取景、双指手势、相册和存档。index.html 管理布局，横屏小高度时相册左右排列。
- 相机使用取景框对应的实际画布像素，长边最多 1024 像素，不拍入 UI。照片按时间和地点标注。相册保留最新六张，可滑动、按键、下载 JPEG。存储键沿用 rainlake.cinema.5，photo 为最新一张，previous 存较早照片，moments 存随记。旧档可读。空间不足时先舍弃存盘的旧照片，再退到只存进度，界面有提示。跨域、移动离线文件或清理浏览器数据可能无法继续读档。

## 已测

- test.mjs 在断网 Chrome 下跑通 1440×810 键鼠、844×390 和 390×844 触控模拟，包括交互、工具、恢复、视频、分支及页面异常检查。
- camera.test.mjs 在上述三种尺寸及 568×320 通过。覆盖随记去重、测光变化、裁切比例、双指变焦、翻页、下载、重载、旧单张照片格式。另在电脑验证六张轮换与模拟存储配额不足。
- npm test 依次执行两套。构建结果从 36,060,009 字节降至 11,056,750 字节。运行 node benchmark.mjs 旧版HTML路径 可复测离线加载。390×844，DPR 3，CPU 四倍限速，每版交替开四个新上下文，从导航到开场可进入的毫秒数分别为 V0.6 的 4124、3333、2335、3403 和 V0.7 的 2155、1898、1810、1849。中位数约 3.37 秒降至 1.87 秒。此数据不含网络耗时，受设备负载影响。
- 未测试实体手机、Safari、真实低内存终端、硬件音量和长时间后台恢复。仍需真机检查系统返回与相册下载。游戏为定点探索，人物没有连续动画。本轮未增加章节。
