# 一个人，用 AI 做 3D 游戏

**[在线体检你的 GLB 模型 →](https://kobingogo.github.io/awesome-ai-game-dev/)**　·　[体验 Three.js 镜头实验](https://kobingogo.github.io/awesome-ai-game-dev/lab/)　·　[查看 Game Doctor 报告](https://kobingogo.github.io/awesome-ai-game-dev/report.html)

把一个或多个 GLB 拖进 **Model Inspector**，按贴图、面数或索引可省量排序。点文件名看诊断，复制针对该模型的优化提示词，或导出 JSON。无需登录，模型留在浏览器。没有模型？先看内置的雪松与钟楼。**离线使用**：下载下方 ZIP，解压后双击 `Model-Inspector.html`。离线文件支持体检，3D 实验室和报告走在线入口。

这里有 **5 条开发路线、12 段可复制提示词、10 个工具项目**，以及可以在自己项目里复用的诊断脚本。

[下载完整工具包](https://github.com/kobingogo/awesome-ai-game-dev/archive/refs/heads/main.zip) · [挑工具](tools.md) · [看长图](assets/game-tools.png) · [直接拿提示词](prompts/3d.md)

## 你现在卡在哪一步？

| 我想做什么 | 先打开 | 做完能检查什么 |
|---|---|---|
| 从零搭一个 3D 小镇 | [网页探索路线](routes.md#1-网页-3d-探索) | 穿过窄门，靠墙转身，角色还在画面里 |
| 做动作游戏 | [战斗路线](routes.md#2-第三人称动作) | 一次命中只扣一次血 |
| 做微信小游戏 | [微信路线](routes.md#3-微信休闲游戏) | 本地预览、触控和重开 |
| 用 Godot 做桌面游戏 | [桌面路线](routes.md#4-godot-桌面独立游戏) | 脱离编辑器能启动 |
| 已有游戏，想找问题 | [Game Doctor](skills/game-doctor/SKILL.md) | 用同一操作复现故障，再确认修好 |

## 原创工具 · Game Doctor

**角色消失，到底是模型丢了，还是镜头站在墙后？** 在[雾灯岛](https://kobingogo.github.io/awesome-ai-game-dev/lab/)里切换两个镜头，同一个角色、同一面墙，只调整相机位置。

| 原镜头 | 防遮挡 |
|---|---|
| ![角色被墙挡住](tests/3d/before.png) | ![角色可见](tests/3d/after.png) |

[Three.js 实测与复跑](tests/3d/README.md) · [窄屏触控案例](tests/doctor/README.md) · [八张诊断卡](skills/game-doctor/references/probes.md) · [自动化脚本使用说明](skills/game-doctor/references/run.md)

在自己的项目目录中为 Codex 安装单个 Skill（需要 Node 和网络，按 CLI 提示确认）。安装后打开新会话。自动采样还需要单独准备 Playwright 和浏览器。

```sh
npx skills@1.12.2 add kobingogo/awesome-ai-game-dev --skill game-doctor -a codex
```

**直接使用**　把工具包和你的工程交给 Agent，复制下段。也可以把整个 [game-doctor](skills/game-doctor) 目录放进支持 SKILL.md 的客户端技能目录，保留 references 和 scripts。只想手工诊断时不用安装 Playwright。

```text
使用 $game-doctor，或读工具包的 skills/game-doctor/SKILL.md。先不要改我的游戏。
我最担心的是：手机上靠近建筑转身时，角色会消失。
固定路线、视口和输入，做一个失败样例和一个正常对照。
告诉我操作步骤、现象、证据位置、能推翻你判断的实验和最小修复建议。
如果没有复现，列出测试条件，别编造结果。
```

## 技术拆解 · 一棵雪松为什么比整座钟楼还大？

[拆开 AYi 公开网页版的 26 个模型](research/ayi/README.md)，逐个读了顶点、索引和贴图。雪松少了 3,668 个三角面，却多了 13,077 条顶点记录。

我们还给这 26 个文件换了索引宽度，分别重打包。**GLB 合计缩小 8.01%，两组各自 gzip 后只差 0.35%。** 要省本地字节和要缩短首屏加载，值得先测的指标不同。

[26 项排名 CSV](research/ayi/models.csv) · [只读分析脚本](research/ayi/audit.py) · [重打包对照数据](research/ayi/experiment.csv)

## 万能提示词 · 改最后一行即可

复制给 Codex 或 Claude Code。Agent 无法联网时，下载工具包解压，提供本地目录。

```text
阅读 https://github.com/kobingogo/awesome-ai-game-dev 的 routes.md、tools.md 和 prompts/3d.md。
有本地工具包就优先读取本地。读不到请说明，不要猜测插件能力。

根据我的创意检查现有工程和开发环境，选一条最短路线。已有引擎就沿用。
先说清玩家做什么、何时过关、怎样重开、哪里可能收费。只问真正影响方案的问题。
只选必要的工具，安装依赖、付费、上传或发布前先确认。

在独立目录先用几何体完成一局，再加正式素材。
给我启动方式，检查角色移动、镜头遮挡、触控、结算和重开。
能运行就按 Game Doctor 保存前后截图或日志，不能运行就明确写未测。
浏览器、模拟器、真机的结果分开报告。

我的游戏是：第三人称探索小镇，找到两盏灯再回车站，靠近墙壁时仍能看清角色。
```

## 10 个项目按需选

[![按任务查找游戏开发工具](assets/game-tools.png)](tools.md)

[项目入口与限制](tools.md) · [无攻略首玩](skills/game-first-play/SKILL.md) · [验收表](checklists/playtest.md) · [通用提示词](prompts/start.md)

**验证范围**　Game Doctor 已运行浏览器触控样本和 Three.js 镜头实验。[本地构建和测试](site/README.md)。模型分析使用固定版本文件。第三方组合未逐一联调，未验证微信真机性能。这个仓库提供开发方法和工具，没有附带可直接发行的 3D 成品。

欢迎在 [Issues](https://github.com/kobingogo/awesome-ai-game-dev/issues) 附上引擎版本、复现步骤和脱敏截图。请勿提交密钥和私有素材。

作者 [Kobin](https://x.com/KobinFlow) · 灵感来自 [AYi](https://x.com/AYi_AInotes/status/2135582193573679614)、[MarkBaii](https://x.com/MarkBaii/status/2135318061641281725) 和 [double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)。

原创内容采用 [MIT](LICENSE)。链接项目和素材各自遵循原许可。
