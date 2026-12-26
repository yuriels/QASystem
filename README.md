# 量子飞升系统 | Quantum Ascension System

![Version](https://img.shields.io/badge/版本-V1.0-blue)
![License](https://img.shields.io/badge/许可证-MIT-green)
![Tech](https://img.shields.io/badge/技术-HTML5%20CSS3%20JavaScript-orange)

一款融合东方修仙美学与赛博硬科幻视觉效果的网页动态壁纸。集成实时系统监控、音乐可视化、修炼系统等多功能 HUD 界面，适配 Wallpaper Engine。

![Preview](https://img.shields.io/badge/分辨率-1920%20x%201080-blue)

---

## ✨ 功能特性

### 核心显示

| 功能     | 描述                                 |
| -------- | ------------------------------------ |
| 实时时钟 | HH:MM:SS 格式，支持 12/24 小时制切换 |
| 双历系统 | 农历（浏览器内置中国历法，含闰月）+ 公历 |
| 系统监控 | CPU、RAM、GPU 能量条与心电图波形     |
| 电池状态 | 优先读取真实电量与充电状态，不支持时平滑模拟 |
| 温度显示 | 鼎火温度（模拟）                     |
| 天气显示 | Open-Meteo 实时天气，默认北京，可手动定位 |
| 加密货币 | 灵石市场跑马灯（离线演示行情）       |
| 网络信息 | 在线状态（真实）、延迟/带宽（估算）  |
| 音乐律动 | Wallpaper Engine 系统音频 + 本地音乐频谱 |

### 视觉效果

- **玻璃拟态 HUD** - 切角玻璃面板 + 边框流光 + 悬停 3D 倾斜
- **发光效果** - 基于主题变量的霓虹配色，5 套主题（赛博 / 矩阵 / 霓虹 / 虚空 / 等离子）
- **启动序列** - "SYSTEM INITIALIZING" 动画启动画面
- **背景特效** - 6 种背景效果（网格、八卦阵、赛博地脉、数据飞升、星云、量子波纹），速度与密度可调
- **专注模式** - 点击时间区域隐藏侧边栏（Esc 退出）
- **虚空模式** - 面板半透明，悬停恢复

### 修炼系统

- **境界划分** - 共 58 重境界：凡人 → 练气 → 筑基 → 金丹 → 元婴 → 化神 → 练虚 → 合体 → 大乘 → 渡劫 → 仙人 → 圣人 → 道祖
- **自动修炼** - 按真实时间积累修为，自动突破并弹出提示
- **手动设置** - 在「个人信息」中设置道号、境界、当前修为
- **持久化** - 修为进度保存在本地，跨刷新保留

### 实用工具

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

## 🚀 快速开始

### 方法一：本地直接打开

双击 `index.html` 即可（推荐使用 Chrome / Edge 90+）。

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
    │   ├── base.css            # 设计变量、5 套主题、重置、Toast、对话框
    │   ├── effects.css         # 背景网格与画布特效样式
    │   ├── layout.css          # 三栏布局、玻璃面板、标题、时钟
    │   ├── panels.css          # 侧栏数据面板样式（能量条、六边形、修为等）
    │   ├── widgets.css         # 设置、播放器、番茄钟、天气、神行符、工具
    │   └── components.css      # 状态样式、响应式与细节修正（最后加载）
    └── js/
        ├── core.js             # DOM 构建器、安全存储、fetch 封装、事件总线、Toast/确认框
        ├── data.js             # 静态数据：境界、天气码、默认设置、面板映射
        ├── settings.js         # 全局设置读写、主题/字体/面板显隐/背景特效
        ├── effects.js          # 背景画布特效 + 三路灵力波形（共用 rAF）
        ├── clock.js            # 时钟与农历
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

本次重构修复了以下安全问题：

| 问题 | 修复方式 |
| ---- | -------- |
| 计算器使用 `eval()` 执行表达式 | 替换为递归下降表达式解析器，仅支持数字与 `+ - * / ( )` |
| 神行符名称 / 链接通过 `innerHTML` 拼接，可被本地存储注入 XSS | 全部改用 DOM API + `textContent` 渲染，图标与链接经校验 |
| 神行符可写入 `javascript:` / `data:` 等危险协议 | `safeHttpUrl()` 仅放行 `http/https`，外链以 `noopener,noreferrer` 打开 |
| 内联 `onclick` 事件处理器 | 移除全部内联事件，改为 `addEventListener` + 事件委托 |
| 本地存储 JSON 未校验，篡改数据可导致越界 / 崩溃 | 所有读写经校验与归一化（修为、设置、神行符、磁盘配置、字体名） |
| 无内容安全策略 | 在 `index.html` 中加入 CSP：脚本仅限本站，外部连接仅限 4 个数据接口 |
| 第三方请求附带来源信息 | 统一 `credentials: 'omit'`、`referrerPolicy: 'no-referrer'`，页面增加 `no-referrer` |
| 用户输入被拼入 CSS（字体名） | 自定义字体名由程序生成并用白名单正则校验 |
| 定位在页面打开时立即弹窗授权 | 改为点击「定位」按钮后按需请求，拒绝授权不影响默认天气 |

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

- 背景特效、三路波形、音频频谱、鼠标交互各自只使用一个 `requestAnimationFrame` 循环
- 隐藏面板中的波形画布跳过绘制；鼠标倾斜只计算当前悬停的面板
- 背景画布按 `devicePixelRatio`（上限 2）渲染，粒子发光改为预渲染精灵，避免每帧创建大量渐变
- 支持系统「减少动态效果」偏好：自动停用循环动画、涟漪、准星与倾斜
- 定时器按整秒对齐 / 基于时间戳计算，后台标签页被节流后不会走慢

---

## 🎨 自定义

### 修改颜色 / 主题

主题定义在 `assets/css/base.css` 的 `:root[data-theme="..."]` 中，修改对应的 RGB 三元组变量即可让所有组件与画布特效同步变色：

```css
:root {
    --void: #02040A;      /* 深空背景 */
    --deep: #050A14;      /* 深色背景 */
    --cyan: #00F0FF;      /* 主霓虹青色 */
    --gold: #FFD700;      /* 点缀金色 */
    --purple: #bc13fe;    /* 紫色点缀 */
    --cyan-rgb: 0, 240, 255;
    --gold-rgb: 255, 215, 0;
    --purple-rgb: 188, 19, 254;
}
```

### 背景特效

在设置面板中选择：网格、八卦阵、赛博地脉、数据飞升、星云、量子波纹。速度（0.5x–2x）与密度（1–3）实时生效并自动保存。

### 数据存放

| 功能 | localStorage 键 |
| ---- | --------------- |
| 全局设置 | `qaSettings`（首次启动会自动迁移旧版分散的键） |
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
- **CSS3** - Grid / Flexbox / 动画 / 滤镜 / CSS 变量主题
- **原生 JavaScript** - 无框架无依赖，IIFE 模块化（`window.QA` 命名空间）
- **Web Audio API** - 本地音频频谱可视化
- **Intl.DateTimeFormat** - 中国农历历法

### 浏览器支持

| 浏览器  | 最低版本 |
| ------- | -------- |
| Chrome  | 90+      |
| Firefox | 88+      |
| Safari  | 15+      |
| Edge    | 90+      |

### 性能

- 资源总量与旧版单文件相当，但按需加载、职责分离，便于维护
- 60fps 流畅动画，支持低动态模式

---

## 📜 许可证

MIT 许可证 - 欢迎使用、修改和分发。

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**量子飞升系统 | Quantum Ascension System**

*赛博修仙，东方美学与硬科幻的融合*
