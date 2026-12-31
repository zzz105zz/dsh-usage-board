<div align="center">

# DSH Usage Board · 用量看板

**DeepSeek Harness 的本地用量看板插件：跨会话统计 Token、缓存命中、趋势与活跃日历。零依赖、零上传、只读会话。**

[![License](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)
[![Node](https://img.shields.io/badge/node-%E2%89%A522.5-339933)](package.json)
[![Tests](https://img.shields.io/badge/tests-22%20passing-16a34a)](#开发与测试)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0ea5e9)](#工作原理)
[![Telemetry](https://img.shields.io/badge/telemetry-none-8b5cf6)](#隐私与数据边界)

[English](README.en.md) · 简体中文

![浅色主题](docs/screenshot-light.png)

</div>

---

## 目录

- [为什么做这个](#为什么做这个)
- [功能](#功能)
- [截图](#截图)
- [安装与启用](#安装与启用)
- [指标口径](#指标口径)
- [快捷键](#快捷键)
- [工作原理](#工作原理)
- [隐私与数据边界](#隐私与数据边界)
- [开发与测试](#开发与测试)
- [项目结构](#项目结构)
- [常见问题](#常见问题)
- [Roadmap](#roadmap)
- [致谢](#致谢)
- [License](#license)

## 为什么做这个

DeepSeek Harness 的会话列表里看不到「这个月一共花了多少 Token」「缓存复用得怎么样」「哪天、哪个模型最重」。跨会话拉一张表，只能自己去翻 `~/.dsh/sessions` 下的压缩日志。

`ccusage`、`Claude-Code-Usage-Monitor` 这类工具已经证明：用量看板是编码代理用户最常用的刚需之一。但它们要么是终端 CLI，要么面向 Claude Code / Codex，并没有嵌进 Harness 的界面里。

**这个插件补的就是 Harness 界面里缺的那一块**：

- 直接读取 Harness 自己的 `sessionQuery` 服务，不解析半成品文件、不复制数据库；
- 以原生上报的用量字段为准，缺失、畸形、溢出的报告**不补算、不推算**，单独列进「数据质量」；
- 所有计算在本地完成，不发网络请求，不调用模型，不写回会话日志；
- 最后呈现为一块跟宿主明暗主题一致的看板，支持中英文。

## 功能

**统计**
- 总 Token / 输入 / 缓存读取 / 缓存写入 / 输出，四项构成一目了然；总 Token 恒等于四项之和。
- **KPI 卡片**：活跃日均、单次平均、缓存命中率、峰值日，各带一条迷你趋势线。
- **环比**：自动取紧邻的等长周期作对照（同模型 / 会话筛选），显示百分比变化与命中率百分点变化。
- 已上报次数、会话数、模型数；「全部历史」直接按记录数据的真实跨度统计。

**图表**
- **每日趋势**：堆叠柱（输入 / 缓存读 / 缓存写 / 输出）+ 7 日均线叠加；悬停高亮、点击筛选当天，筛选后仍保留完整序列作上下文。
- **分时分布**：24 小时柱状图，悬停显示数值，点击联动筛选小时。
- **用量构成**：比例条 + 四色明细 + 缓存命中率 / 占比数字卡。
- **活跃日历**：GitHub 贡献图风格的热力格，按周排列、带月份与星期标注，颜色深浅表示用量，点击筛选当天；旁边自动给出活跃日、最长连续、最活跃星期。
- **用量洞察**：缓存复用、高峰时段、主力模型、最重会话四张卡片，全部由当前范围在本地归纳。
- **模型 / 会话排行**：占比条 + 数量 + 百分比，点击聚焦。
- **用量明细**：原生报告逐条列出（时间、会话、模型、四项 Token、合计），支持分页加载与 CSV 导出。

**交互**
- 日期预设（近 7 / 30 / 90 天 / 全部历史）与自定义起止日期；日、小时、模型、会话筛选互相联动，一键清空。
- **复制摘要**：把当前范围整理成一段 Markdown，直接粘贴到聊天或周报。
- **CSV 导出**：带 BOM、公式注入防护（`= + - @` 前缀转义）、UTF-8 编码，Excel 可直接打开。
- 键盘快捷键、加载骨架屏、空态 / 错误态 / 提示 toast 全部覆盖；浅色与深色主题自动跟随宿主。

**工程**
- 零运行时依赖，无打包器：`build.mjs` 把 `style.css`、语言包、`lib/client-runtime.js`、`lib/client-view.js` 拼成 `client.js`，重复构建字节一致（CI 会校验）。
- 22 个自动化测试：纯函数统计、时区 / 夏令时、缓存与损坏恢复、增量扫描复用、Cordis 注册契约、无头渲染（中英文）、缓存先行渲染、切换区间不重扫、短区间紧凑趋势图、快捷键与过期上下文提示，以及用真实会话压缩日志做的回放校验。
- 只读审计：会话日志逐帧 zstd 解码的探针工具（`test/native-log.mjs`）仅用于测试。

## 截图

| 深色主题 | 完整页面 |
| --- | --- |
| ![深色主题](docs/screenshot-dark.png) | 打开 [`docs/screenshot-full.png`](docs/screenshot-full.png) 查看从概览到数据质量的全页长图。 |

## 安装与启用

本插件以 Harness 的 **本地 bundle** 方式挂载，不需要发布到 npm。

1. 把仓库放到任意目录，例如 `~/plugins/dsh-usage-board`（Windows 可以用 `D:/plugins/dsh-usage-board`）；下面 `link:` 里的路径要换成你本机的绝对路径。
2. 编辑 Harness 当前 profile 的 `package.json`（Windows：`%USERPROFILE%\.dsh\profiles\desktop\package.json`，macOS / Linux：`~/.dsh/profiles/desktop/package.json`）：

   ```json
   {
     "name": "dsh-profile-desktop",
     "private": true,
     "dependencies": {
       "@dsh-community/usage-board": "link:/absolute/path/to/dsh-usage-board"
     },
     "dsh": {
       "profile": {
         "bundles": [
           "@deepseek-ai/dsh-base",
           "@deepseek-ai/dsh-web-app",
           "@deepseek-ai/dsh-desktop-host",
           "@dsh-community/usage-board"
         ]
       }
     }
   }
   ```

3. **完全退出** DeepSeek Harness（托盘退出，或结束全部 `DeepSeek Harness.exe` 进程，含后台的 `--expose-internals ... dsh-desktop-host`）后重新打开。
4. 左侧栏会出现「用量看板」入口。首次打开会扫描历史会话并生成缓存 `~/.dsh/profiles/desktop/usage-board-cache.json`，之后按需刷新。

> 仅修改插件代码（`client.js` / `style.css`）时，重新打开看板即可；修改 `index.js` 或首次启用必须完整重启宿主，因为 Node 会缓存已加载的插件模块。

## 指标口径

| 指标 | 定义 |
| --- | --- |
| 总 Token | `输入 + 缓存读取 + 缓存写入 + 输出`，只累计状态为 `ready` 的原生用量报告 |
| 已上报次数 | 有效 `assistant/message` 报告条数（`assistant/attempt` 不计） |
| 缓存命中率 | `缓存读取 ÷（输入 + 缓存读取 + 缓存写入）` |
| 活跃日 | 区间内至少有一条有效报告的日期数 |
| 日均 Token | `总 Token ÷ 活跃日` |
| 单次平均 | `总 Token ÷ 已上报次数` |
| 峰值日 | 区间内总 Token 最高的一天 |
| 较上期 | 当前区间与紧邻的等长区间对比；模型 / 会话筛选保留，日 / 小时筛选不参与上期 |
| 数据质量 | 缺失（无 usage 字段）、格式异常、数值溢出、报告冲突、无效时间、不可读会话；这些报告**只计数、不补算** |

统计按客户端本地时区切分日期与小时；夏令时按事件瞬时换算。时间范围单次最多 366 天（「全部历史」按数据实际起止日统计）。

## 快捷键

| 按键 | 动作 |
| --- | --- |
| `R` | 刷新用量（重新扫描会话） |
| `C` | 复制当前范围的 Markdown 摘要 |
| `E` | 导出当前筛选范围内的明细 CSV |
| `1` `2` `3` `4` | 切换区间：近 7 天 / 近 30 天 / 近 90 天 / 全部历史 |

焦点位于输入框时快捷键不触发。

## 工作原理

```
~/.dsh/sessions/**/session.v4.jsonl.zstd
        │  只读；运行时经 Harness 的 sessionQuery 服务读取
        ▼
sessionQuery (filterSessions / readSession / readTitle)
        │
        ▼
lib/usage.js   parseLog → aggregate → filtered      纯函数：解析、聚合、筛选
        │
        ▼
lib/core.js    UsageBoard                            校验、缓存、环比、分页
        │      usage-board-cache.json（原子写入，不含提示词正文）
        ▼
/usage-board RPC    attach / scan / view
        │  经 ctx.inject(['connection','webServer']) 注册
        ▼
client.js        宿主提供 React，无打包器；样式由 style.css 注入
```

几个关键设计：

- **缓存只缓存数字**：`usage-board-cache.json` 里只有 provider / model / 四项计数 / 时间戳 / 标题，不保存消息正文；启动时严格校验结构（`validCache`），损坏时另存为 `.invalid` 并重建。
- **RPC 挂载必须注入 `webServer`**：`connection.rpc.handle` 会把 `this.ctx` 绑定到调用方 scope，未声明 `webServer` 会抛 `RPC channels require a WebServer`，HTTP 表现为 405。
- **原生报告边界**：只统计归属当前会话的事件（`inheritedEventCount` 之前的继承前缀不计）；同一 `seq` 报告内容不一致时整条剔除并记入「报告冲突」。
- **图表上下文不坍缩**：选中某天或某小时后，趋势图、热力图保留完整区间序列并高亮选中项；KPI 与合计则按当前范围收敛。
- **缓存优先 + 增量扫描**：打开面板先渲染上次的缓存快照（一次往返），再在后台校验磁盘日志；会话文件（size + mtime）没变就直接复用已解析的行，不再 `readSession` / 解压 / 解析，只有 `live` 会话和改过的文件会重读。
- **时区格式化只做一次**：`Intl.DateTimeFormat` 与每个时间戳的本地日期 / 小时结果按会话缓存，`filtered` 单遍耗时从 ~160 ms 降到 ~4 ms。

本机实测（5 个会话、1383 条报告、约 7 MB 压缩日志）：全量冷扫描 ~0.2 s，增量扫描 ~20 ms，`view` 查询 ~4 ms，新开面板加载缓存 ~20 ms。可用 `npm run bench` 复现。

## 隐私与数据边界

- 不发起任何网络请求，不调用模型，不采集遥测。
- 不修改、不移动、不重命名任何会话日志；所有读取都是只读。
- 导出的 CSV 与复制的摘要只包含屏幕上已经展示的统计数字。
- 缓存写入本地 profile 目录，可随时删除；删除后下次打开会重新扫描。
- 统计摘要发送给谁由你决定：插件只负责放进剪贴板。

## 开发与测试

需要 Node ≥ 22.5（使用内置 `node:test` 与 zstd 解码）。

```bash
npm run build                      # 从 style.css + lib/*.js + locale/*.js 生成 client.js
npm test                           # 22 个测试：统计、宿主契约、无头渲染、快捷键
npm run bench                      # 真实会话基准：冷扫描 / 增量扫描 / view 耗时
node test/preview.mjs zh           # 用样例数据把真实视图渲染成静态 HTML
node test/preview.mjs en           # 英文版；同时输出 light/dark/selected/empty/loading/notice/copied 状态
```

可视化回归不依赖浏览器自动化库：`test/preview.mjs` 产出的 `test/preview-*.html` 用任意浏览器打开即可对照。测试里另有读取真实会话的回放用例：

```bash
DSH_USAGE_SESSION=/path/to/session.v4.jsonl.zstd node --test test/usage.test.js
```

测试清单：

| 文件 | 覆盖 |
| --- | --- |
| `test/usage.test.js` | 计数与总计、继承前缀、畸形 / 溢出 / 冲突报告、时区与夏令时、筛选与分页、模型 / 会话筛选、缓存生命周期、增量扫描复用、环比 / 全历史 / 日小时上下文、真实会话回放 |
| `test/host.test.mjs` | Cordis 服务注入与 `webServer` 约束、apply 阶段同步注册、attach/scan/view 完整链路 |
| `test/client.test.mjs` | 无头渲染（中英文）、结构类名、占位符不泄漏、缓存先行渲染顺序、切换区间不重扫、短区间紧凑趋势、快捷键、失败提示与 busy 复位 |
| `test/bench.mjs` | 本机会话基准：冷扫描、增量扫描、各种 `view` 查询耗时 |
| `test/preview.mjs` | 真实组件 + 样例数据 → 静态 HTML，供截图和视觉走查 |

## 项目结构

```
dsh-usage-board/
├─ index.js              宿主入口：Cordis 插件、/usage-board RPC 注册
├─ client.js             构建产物（由 build.mjs 生成，勿手改）
├─ build.mjs             零依赖构建脚本；把源码拼成浏览器模块
├─ style.css             全部样式；颜色由宿主主题变量派生，自动适配明暗
├─ locale/               board-zh.js / board-en.js（124 个文案键）
├─ lib/
│  ├─ usage.js           统计核心：parseLog / aggregate / filtered（纯函数）
│  ├─ core.js            UsageBoard：扫描、缓存、视图查询、环比
│  ├─ payload.js         载荷辅助
│  ├─ client-entry.js    浏览器模块外壳（侧栏入口 + 主面板注册）
│  ├─ client-runtime.js  数据获取、筛选状态、复制 / 导出 / 快捷键
│  └─ client-view.js     视图组件：KPI、趋势、热力图、洞察、明细表……
├─ test/                 测试、探针与预览生成器
├─ docs/                 README 截图
└─ package.json          DSH bundle 声明
```

## 常见问题

| 症状 | 原因 | 解决 |
| --- | --- | --- |
| 界面提示 `transport failure ... HTTP 405` / 宿主未加载插件 | 宿主进程缓存了旧版 `index.js`，或未完整重启 | 完全退出 Harness（含后台 host 进程）后重新打开；界面会显示「重启 DeepSeek Harness」提示 |
| 打开看板一直显示读取中 | 历史会话很多，首轮扫描较慢 | 等待状态点恢复；完成后会写入缓存，之后秒开 |
| 数字为空但确认有用量 | 所选区间没有有效报告 | 点「全部历史」或放宽日期范围；查看「数据质量」面板是否有被排除的报告 |
| 某些会话显示「不可读会话」 | 原生日志结构不完整或版本字段异常 | 只影响该会话，其余统计不受影响；对应日志未被修改 |
| 缓存警告 | `usage-board-cache.json` 损坏或时区不一致 | 插件会自动备份为 `.invalid` 并重建，无需手动处理 |
| 选了 366 天以上区间 | 单次查询上限 366 天 | 用「全部历史」查看完整跨度，或分段查看 |

## Roadmap

- [ ] 成本估算（按模型价格表换算等值 API 费用），保持价格可离线更新
- [ ] 周 / 月维度对比视图与滚动累计曲线
- [ ] 按会话的逐轮上下文曲线（结合每轮缓存命中与上下文大小）
- [ ] 导出 PNG / 分享卡片
- [ ] 可选的「每日预算」提醒
- [ ] 插件市场发布模板与一行安装

欢迎提 Issue 或 PR；新增图表时请同时在 `test/preview.mjs` 补一个状态并跑一遍 `npm test`。

## 致谢

设计上参考了这些优秀的开源项目，功能取舍与视觉方向都受益于它们：

- [ccusage](https://github.com/ccusage/ccusage)：多来源、多时间粒度的 Token 统计与报告口径
- [Claude-Code-Usage-Monitor](https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor)：限额预测与「数据可信度」标注的思路
- [token-tracker](https://github.com/pepperonas/token-tracker)：看板信息架构、多标签图表与成本归因
- [tokenglass](https://github.com/replikduplik/tokenglass)：菜单栏视角下的「今天 / 本周 / 节奏 / 为什么」叙事

## License

[MIT](LICENSE)
