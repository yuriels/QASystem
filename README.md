# 量子飞升系统 | Quantum Ascension System

![Version](https://img.shields.io/badge/版本-V2.0-blue)
![License](https://img.shields.io/badge/许可证-MIT-green)
![Tech](https://img.shields.io/badge/技术-HTML5%20CSS3%20JavaScript-orange)

一款融合东方修仙意境与赛博仪表美学的网页动态壁纸。V2.0「观星台」改版以 **4K 实景摄影壁纸** 为画面主角，HUD 退为克制的细线玻璃仪表：中央是轨道环时钟，左右各四块核心面板，其余功能可按需开启。适配 Wallpaper Engine / Lively Wallpaper。

---

## ✨ V2.0 更新亮点

- **6 张 4K 壁纸**：云海仙山、山水夜境、赛博夜城、长城破晓、璀璨星河、雪岭云峰（均为 CC0 公共领域素材，见下方「壁纸来源」），双层交叉淡入 + 缓慢推镜
- **壁纸与色调联动**：每张壁纸带一个推荐色调，切换时自动匹配；也可在「色调主题」中单独改回
- **观星台 HUD 重做**：取消切角和霓虹描边，改为墨色玻璃 + 1px 细线 + 菱形印章；时钟拆为「主时间 / 秒 / AM·PM」三段，外围是带 60 刻度的轨道环
- **默认精简面板**：左栏仅「个人修为 / 灵力运转 / 识海容量 / 丹田负荷」，右栏仅「天象仪 / 神行符 / 音律阵 / 今日法语 + 折叠的系统设置」，其余 15 块面板在设置中一键开启
- **氛围特效改为叠加层**：新增「星尘」，其余特效全部改为透明画布叠加在壁纸上，不再铺不透明底色；默认关闭
- 旧版设置自动迁移（`layoutVersion: 2`）：首次加载 V2.0 会重置一次面板显隐为精简默认，并把旧的「网格」特效映射为「无」

---

## ✨ 功能特性

### 核心显示

| 功能     | 描述                                 |
| -------- | ------------------------------------ |
| 壁纸时钟 | HH:MM + 独立秒数 + 12/24 小时制（12H 时显示 AM/PM） |
| 双历系统 | 农历（浏览器内置中国历法，含闰月）+ 公历 |
| 系统监控 | CPU / RAM / GPU 能量条与心电图波形（各自对应 天青 / 辅色 / 月白） |
| 电池状态 | 优先读取真实电量与充电状态，不支持时平滑模拟 |
| 温度显示 | 鼎火温度（模拟）                     |
| 天气显示 | Open-Meteo 实时天气，默认北京，可手动定位 |
| 加密货币 | 灵石市场跑马灯（离线演示行情）       |
| 网络信息 | 在线状态（真实）、延迟/带宽（估算）  |
| 音乐律动 | Wallpaper Engine 系统音频 + 本地音乐频谱 |

### 视觉效果

- **4K 实景壁纸** - 双图层交叉淡入，52 秒缓慢推镜（Ken Burns），左右暗角遮罩保证 HUD 可读
- **观星台 HUD** - 墨色玻璃面板（`backdrop-filter`）+ 1px 细线 + 左上角强调线，悬停轻微 3D 倾斜
- **轨道环时钟** - SVG 同心细环、60 分钟刻度（每 5 格加长）、四方菱形标记
- **5 套色调** - 天青（cyber）/ 翠微（matrix）/ 霓虹（neon）/ 紫微（void）/ 鎏金（plasma）
- **启动画面** - 旋转太极 + 书法「量子飞升」+ 进度细线
- **氛围特效** - 7 种（无 / 星尘 / 八卦阵 / 赛博地脉 / 数据飞升 / 星云 / 量子波纹），全部叠加在壁纸之上，速度与密度可调
- **专注模式** - 点击时间区域隐藏侧边栏并放大时钟（Esc 退出）
- **虚空模式** - 面板退至 10% 透明度，悬停/聚焦恢复

### 修炼系统

- **境界划分** - 共 60 重境界：凡人 → 练气 → 筑基 → 金丹 → 元婴 → 化神 → 练虚 → 合体 → 大乘 → 渡劫 → 仙人 → 圣人 → 道祖
- **自动修炼** - 按真实时间积累修为，自动突破并弹出提示
- **手动设置** - 在「个人信息」中设置道号、境界、当前修为
- **持久化** - 修为进度保存在本地，跨刷新保留

### 实用工具

- **背景壁纸** - 6 张 4K 壁纸缩略图选择，切换即预加载并淡入
- **神行符** - 快捷方式导航（添加 / 编辑 / 删除，仅允许 http/https 链接）
- **今日法语** - 每日一句（hitokoto API，每日缓存，失败时使用本地名句）
- **灵力积累** - 点击计数器
- **闭关修炼** - 番茄钟（入定 25 分 / 调息 5 分 / 冥想 15 分），基于时间戳计时
- **音律阵** - 本地音频播放列表（多选上传、上一首/下一首、频谱可视化）
- **黄历** - 当月日历，标注周末、今日与农历初一
- **炼金阵** - 单位换算（支持大整数进制转换）+ 安全计算器
- **天网** - 公网 IP / 地区 / 运营商（ipwho.is，失败自动切换 ipapi.co）
- **灵符** - 备忘录（自动保存，Ctrl/Cmd + S 手动保存）
- **天象仪** - 天气详情 + 手动定位 / 刷新

---

## 🖼 壁纸来源

所有壁纸均来自 Wikimedia Commons，授权为 **CC0 1.0（公共领域贡献）**，可自由使用、修改与分发，无需署名（此处仍列出作者以示感谢）。
文件已统一处理为 3840×2160（JPEG q82，单张约 0.6–2 MB）并生成 480×270 缩略图，存放在 `assets/images/backgrounds/`。

| 壁纸 | 推荐色调 | 原始作品 | 作者 | 来源 |
| ---- | -------- | -------- | ---- | ---- |
| 云海仙山 `cloudsea` | 天青 | Clouds over a meandering river (Unsplash) | Redd Angelo | [Commons](https://commons.wikimedia.org/wiki/File:Clouds_over_a_meandering_river_(Unsplash).jpg) |
| 山水夜境 `guilin` | 鎏金 | Guilin in September 2025 | Renek78 | [Commons](https://commons.wikimedia.org/wiki/File:Guilin_in_September_2025.jpg) |
| 赛博夜城 `neon` | 霓虹 | Hong Kong in the night | Wilfredo Rodríguez (Wilfredor) | [Commons](https://commons.wikimedia.org/wiki/File:Hong_Kong_in_the_night.jpg) |
| 长城破晓 `greatwall` | 翠微 | Great Wall of China at Jinshanling in September 2026 06 | Renek78 | [Commons](https://commons.wikimedia.org/wiki/File:Great_Wall_of_China_at_Jinshanling_in_September_2026_06.jpg) |
| 璀璨星河 `starfield` | 紫微 | Night sky unsplash | Federico Beccari | [Commons](https://commons.wikimedia.org/wiki/File:Night_sky_unsplash.jpg) |
| 雪岭云峰 `peaks` | 天青 | Picos de Europa mountains in clouds (Unsplash) | Francisco Moreno | [Commons](https://commons.wikimedia.org/wiki/File:Picos_de_Europa_mountains_in_clouds_(Unsplash).jpg) |

> 注：`neon` 原图 3521×2037，放大裁切至 3840×2160；其余原图宽度均 ≥ 3998px。

---

## 🚀 快速开始

### 方法一：本地直接打开

双击 `index.html` 即可（推荐使用 Chrome / Edge 100+）。

也可以启动一个本地服务器：

```bash
python -m http.server 8000
# 访问 http://localhost:8000/index.html
```

> 浏览器无法直接读取真实磁盘容量，可在「系统设置 → 磁盘配置」手动填写，或在控制台执行 `configureDisk(1024, 512)`。
> 定位功能需要安全上下文（`https://` 或 `http://localhost`）；直接双击 `file://` 打开时浏览器可能拒绝定位，天气会继续显示默认城市（北京），其余功能不受影响。

### 方法二：Wallpaper Engine

1. 打开 Wallpaper Engine 编辑器
2. 创建新壁纸 → 选择"网页壁纸"
3. 选择 `index.html` 文件
4. 根据需要调整显示设置

### 方法三：其他平台

- **Windows**: 可使用"Lively Wallpaper"等软件
- **macOS**: 浏览器全屏 Kiosk 模式
- **Linux**: 配合 Variety 或浏览器全屏模式

---

## 📁 项目结构

```
QASystem/
├── index.html                  # 入口页面（仅结构与语义化标签）
├── LICENSE
├── README.md
└── assets/
    ├── css/
    │   ├── base.css            # 设计变量、5 套色调、壁纸图层、启动画面、Toast、对话框
    │   ├── effects.css         # 氛围特效画布叠加层
    │   ├── layout.css          # 三栏布局、面板排序、玻璃面板、轨道环时钟
    │   ├── panels.css          # 侧栏数据面板（波形、能量条、修为、六边形、温度计、黄历等）
    │   ├── widgets.css         # 设置（壁纸/色调/特效/字体/神行符）、播放器、番茄钟、天气、工具
    │   └── components.css      # 空状态、校验提示、矮屏与窄屏响应式（最后加载）
    ├── images/
    │   └── backgrounds/        # 6 张 4K 壁纸 + 6 张缩略图（CC0）
    └── js/
        ├── core.js             # DOM 构建器、安全存储、fetch 封装、事件总线、Toast/确认框
        ├── data.js             # 静态数据：壁纸表、境界、天气码、默认设置、面板映射
        ├── settings.js         # 全局设置读写、v1→v2 迁移、色调/壁纸/字体/面板显隐/氛围特效
        ├── wallpaper.js        # 壁纸双图层预加载与交叉淡入
        ├── effects.js          # 氛围特效画布 + 三路灵力波形（共用 rAF）
        ├── clock.js            # 时钟、农历与轨道环刻度
        ├── cultivation.js      # 修炼系统
        ├── monitors.js         # 系统监控（能量条、进程、磁盘、电池、温度、网络）
        ├── shortcuts.js        # 神行符管理
        ├── weather.js          # 天气与定位
        ├── audio.js            # 音律阵播放器与频谱
        ├── pomodoro.js         # 闭关修炼计时
        ├── tools.js            # 法语、天网、时长、灵符、换算、计算器
        ├── ambient.js          # 跑马灯、黄历、点击计数、专注/虚空模式、鼠标交互、启动画面
        └── app.js              # 启动入口
```

所有脚本均为普通 `<script defer>`（非 ES Module），无需构建工具，可直接在 `file://` 下运行。

---

## 🔒 安全说明

V1.0 重构时修复了以下安全问题（V2.0 保持并延续同样约束）：

| 问题 | 修复方式 |
| ---- | -------- |
| 计算器使用 `eval()` 执行表达式 | 替换为递归下降表达式解析器，仅支持数字与 `+ - * / ( )` |
| 神行符名称 / 链接通过 `innerHTML` 拼接，可被本地存储注入 XSS | 全部改用 DOM API + `textContent` 渲染，图标与链接经校验 |
| 神行符可写入 `javascript:` / `data:` 等危险协议 | `safeHttpUrl()` 仅放行 `http/https`，外链以 `noopener,noreferrer` 打开 |
| 内联 `onclick` 事件处理器 | 移除全部内联事件，改为 `addEventListener` + 事件委托 |
| 本地存储 JSON 未校验，篡改数据可导致越界 / 崩溃 | 所有读写经校验与归一化（修为、设置、壁纸 ID、神行符、磁盘配置、字体名） |
| 无内容安全策略 | 在 `index.html` 中加入 CSP：脚本仅限本站，外部连接仅限 4 个数据接口 |
| 第三方请求附带来源信息 | 统一 `credentials: 'omit'`、`referrerPolicy: 'no-referrer'`，页面增加 `no-referrer` |
| 用户输入被拼入 CSS（字体名） | 自定义字体名由程序生成并用白名单正则校验 |
| 定位在页面打开时立即弹窗授权 | 改为点击「定位」按钮后按需请求，拒绝授权不影响默认天气 |

V2.0 新增的壁纸路径全部来自 `data.js` 静态白名单，不接受任何外部输入；壁纸图片为同源本地资源。

### 隐私与外部请求

页面只会在以下场景发起外部请求，均可在界面中关闭对应面板：

| 目标 | 用途 | 触发时机 |
| ---- | ---- | -------- |
| `fonts.googleapis.com` / `fonts.gstatic.com` | 字体 | 页面加载 |
| `api.open-meteo.com` | 天气数据 | 加载、每 10 分钟、手动刷新 |
| `nominatim.openstreetmap.org` | 经纬度反查城市名 | 仅点击「定位」后 |
| `v1.hitokoto.cn` | 今日法语 | 每日一次 |
| `ipwho.is`（备用 `ipapi.co`） | 公网 IP 信息 | 「天网」面板可见时，30 分钟缓存 |

不包含任何统计、跟踪脚本；所有设置与个人数据仅保存在浏览器 `localStorage` 中。

---

## ⚡ 性能优化

- 壁纸：首屏默认壁纸由 `<link rel="preload">` + 首层内联背景直接加载；切换时先 `Image()` 预加载再淡入，避免闪白；未展示图层暂停推镜动画
- 氛围特效、三路波形、音频频谱、鼠标交互各自只使用一个 `requestAnimationFrame` 循环；默认不启用任何氛围特效
- 隐藏面板中的波形画布跳过绘制；鼠标倾斜只计算当前悬停的面板
- 背景画布按 `devicePixelRatio`（上限 2）渲染，粒子发光改为预渲染精灵，避免每帧创建大量渐变
- 支持系统「减少动态效果」偏好：自动停用循环动画、推镜、涟漪、准星与倾斜
- 定时器按整秒对齐 / 基于时间戳计算，后台标签页被节流后不会走慢

---

## 🎨 自定义

### 修改色调主题

色调定义在 `assets/css/base.css` 的 `:root[data-theme="..."]` 中，修改主色 / 辅色及对应的 RGB 三元组即可让所有组件与画布特效同步变色：

```css
:root {
    --void: #05070D;         /* 最底层深色 */
    --deep: #0A0F1C;         /* 面板/控件深色 */
    --ink: #F3F6FD;          /* 月白文字 */
    --accent: #8FD4FF;       /* 主色（天青） */
    --accent-rgb: 143, 212, 255;
    --accent-2: #F0C987;     /* 辅色（鎏金） */
    --accent-2-rgb: 240, 201, 135;
}
```

旧的 `--cyan` / `--gold` / `--purple` 变量名保留为别名，指向 `--accent` / `--accent-2`。

### 更换 / 添加壁纸

1. 把 3840×2160 的 JPEG 放入 `assets/images/backgrounds/`
2. 在 `assets/js/data.js` 的 `WALLPAPERS` 中追加一条 `{ id, name, en, file, thumb, tone, position }`
3. 在 `index.html` 的 `#wallpaperOptions` 中加一个 `<label class="wallpaper-option">`（缩略图 + 名称 + `name="wallpaper"` 单选框）

### 氛围特效

在「系统设置 → 氛围特效」中选择：无、星尘、八卦阵、赛博地脉、数据飞升、星云、量子波纹。速度（0.5x–2x）与密度（1–3）实时生效并自动保存；选择「无」时滑杆自动禁用。

### 面板显隐

「系统设置 → 左侧面板 / 右侧面板」可自由组合 23 块面板。排序固定为：右侧核心四块（天象仪 → 神行符 → 音律阵 → 今日法语）在前，可选面板随后，系统设置始终垫底。

### 数据存放

| 功能 | localStorage 键 |
| ---- | --------------- |
| 全局设置 | `qaSettings`（含 `wallpaper`、`layoutVersion`；首次启动会自动迁移旧版分散的键与 v1 布局） |
| 修为 | `cultivationData` |
| 神行符 | `customShortcuts` |
| 磁盘配置 | `userDiskConfig` |
| 灵符 | `spiritNotes` |
| 点击计数 | `clickCount` |
| 天气位置 / 缓存 | `qaWeatherLocation` / `qaWeatherCache` |
| 每日法语 / IP 缓存 | `qaDailyQuote` / `qaIpCache` |
| 自定义字体 | `customFontData` / `customFontName`（上限 1.5 MB） |

---

## 🔧 技术详情

### 技术栈

- **HTML5** - 语义化标签结构（header / aside / main / section / footer）
- **CSS3** - Grid / Flexbox / 动画 / `backdrop-filter` / CSS 变量主题
- **原生 JavaScript** - 无框架无依赖，IIFE 模块化（`window.QA` 命名空间）
- **Web Audio API** - 本地音频频谱可视化
- **Intl.DateTimeFormat** - 中国农历历法

### 浏览器支持

| 浏览器  | 最低版本 |
| ------- | -------- |
| Chrome  | 90+（推荐 105+，选中态高亮完整） |
| Edge    | 90+（推荐 105+） |
| Firefox | 88+（推荐 121+） |
| Safari  | 15+（推荐 15.4+） |

> 选项选中态同时提供 `:has()` 与 `.is-checked`（由脚本维护）两套样式，旧版 Chromium（如部分 Wallpaper Engine 内嵌 CEF）也能正常高亮。

### 性能

- 壁纸与缩略图共约 6.4 MB；脚本与样式约 150 KB，按需加载、职责分离
- 60fps 流畅动画，支持低动态模式

---

## 📜 许可证

MIT 许可证 - 欢迎使用、修改和分发。
壁纸图片为 CC0 公共领域贡献，详见「壁纸来源」。

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**量子飞升系统 | Quantum Ascension System**

*以山河星汉为壁，以金石仪表为纹*
