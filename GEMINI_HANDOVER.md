# 《潜龙在渊·雨湖序章》开发交接文档

版本 V1.7（电影镜感与真机手感精修版） · 无剧透版 · 可直接作为新会话上下文

## 01　新会话接手原则

- **工程目录**：`D:\Codex\2026-12-25\https-chatgpt-com-c-6b2e2170-3cc4\work\rainlake`
- **远端仓库**：`https://github.com/yiyayoh/rainlake`（`main` 分支，GitHub Pages 从 `/docs` 发布至 `https://yiyayoh.github.io/rainlake/`）
- **核心边界**：
  1. 全程保持**电影感写实定点探索**（以 `cinema/home.png` 为视觉基准），不退回卡通 3D 建模或夸张五官循环动画。
  2. 保留原有 14 幅写实原图 + V1.4/V1.6 新增 12 幅扩建/反向/深夜实拍原图（共 26 场景）、原片 `assets/lake.mp4`、剧情分支与旧存档键 `rainlake.cinema.5` 完全兼容。
  3. **严格零剧透**：所有对玩家可见的说明、日志、截图和文件名仅限开场日常与环境氛围，不得透露任何后段台词、谜底、选项后果或水下/巨物具体表现。
  4. 每次迭代同步维护 `play.html`、`docs/index.html`、`README.md`、`HANDOVER.md`，实跑 `npm run build` 与全套 `npm test` 并目检无剧透实机图。

## 02　当前版本架构（V1.7）

- `cinema/lens.js`：26 场景构图（14 原场景 + 4 扩建区 + 4 真实反向「回头看」视角 + 2 独立深夜暴雨实拍图 + 山腰观湖台/旧避雨亭）、独立深夜底图平滑叠化、精确水面轮廓、步态轻推镜转场、平滑镜头推近/复位与克制手持呼吸微漂、四时段昼夜调光、动态暴雨雷电、挡风玻璃离屏柔边擦雾与自然回雾、湿润高光与水花、营灯/车光/阻尼柔边手电实景照亮及光锥雨丝微光、手机屏幕环境光。
- `cinema/water.js`：独立物理水面渲染层与水下动态光学层。
- `cinema/audio.js`：三维空间声场与语音引擎（含青瓦雨声 `tile`、反向实景声像同步、地形脚步声、快门/手电/翻页拟音、生成式轻配乐与可选中文朗读）。
- `cinema/bag.js` / `cinema/echoes.js` / `cinema/phone.js` / `cinema/family.js`：随身背包拾取组合、跨周目「往日手记」与多分支记忆回响、11 地标离线手机地图与完整智能手机、自主家庭生活互动。
- `game.js` / `index.html` / `build.mjs`：主流程、影院纯观景模式（`U` / `#cinemaExit`）、云台柔和滑动惯性、双击推镜复位、静音键 `N`、内嵌视频离线 `Blob` URL 转换与自适应帧率调度、单文件双输出构建（`play.html` 与 `docs/index.html` 逐字节一致，当前 `23,046,523` 字节）。

## 03　自动化验收基线

`npm test` 依次运行全部 11 套离线 Chrome 自动化回归（覆盖 `1440×810`、`390×844`、`844×390`、`568×320`）：
`test.mjs`、`camera.test.mjs`、`day.test.mjs`、`v10.test.mjs`、`v11.test.mjs`、`v12.test.mjs`、`v13.test.mjs`、`v14.test.mjs`、`v15.test.mjs`、`v16.test.mjs`、`v17.test.mjs`。

## 04　后续扩展方向（V1.7 之后）

- 可按需补齐更多无人物纯风景点的独立深夜实拍底图（如山腰观湖台、旧避雨亭、废弃码头、旧石阶、山林深处）、接入真人录制中文配音包，或开启第二章全新分章实景篇章。
