# 一个人，用 AI 做第一个小游戏 🎮

## [▶ 点击试玩《接住下班的星星》](https://kobingogo.github.io/awesome-ai-game-dev/)

手机左右拖动纸船，电脑也可以按 ← →。接星星加分，碰雨滴扣分，30 秒一局。无需下载或登录。

**先跑通一局，再决定装什么。** 这里有 10 个开源项目、一个可以直接改的网页小游戏，以及一套让 Agent 自己试玩、记录问题的方法。

[看工具长图](#工具长图)　·　[10 个项目直达](tools.md)　·　[下载完整工具包 ZIP](https://github.com/kobingogo/awesome-ai-game-dev/archive/refs/heads/main.zip)

## 万能提示词

用代码块右上角的复制按钮，把整段发给 Codex 或 Claude Code。只改最后一行就能开始。Agent 读不到 GitHub 时，下载 ZIP 解压，让它读本地文件夹。

```text
先读 https://github.com/kobingogo/awesome-ai-game-dev 的 README.md、tools.md 和 prompts/start.md。
如果我给了本地工具包，优先读本地。读不到就说明情况，别猜项目功能。

根据我的创意检查开发环境。已有工程就沿用，没有就新建独立目录。
只选当前用得上的 Skill 或 MCP，能不用额外工具就先不装。
先说清玩家做什么、怎样得分或过关、怎么重开，以及哪里可能收费。
只问会改变方案的关键问题。安装依赖、付费或对外发布前先告诉我并等确认。

先把一局做完整，给我启动方式。能操作画面就自己玩两轮，检查计分、结算和重开，
发现问题先复现再修复，附截图或日志。按 checklists/playtest.md 列出结果。
浏览器、微信开发者工具、手机真机分开写，没测过的别算通过。

我想做的游戏是：竖屏接星星，左右拖动纸船，接星星加分，碰雨滴扣分，30 秒结算。
```

## 工具长图

[点开高清原图](assets/game-tools.png) · [按项目找 GitHub 地址和使用限制](tools.md)

[![小游戏工作室的 10 个开源项目，按玩法与引擎、原型、模型与镜头、测试、微信调试分组](assets/game-tools.png)](assets/game-tools.png)

## 想先看效果？打开《接住下班的星星》

1. [直接在线玩](https://kobingogo.github.io/awesome-ai-game-dev/)。想改源码或离线玩？[下载 ZIP](https://github.com/kobingogo/awesome-ai-game-dev/archive/refs/heads/main.zip)，在电脑解压，双击 **examples/stars.html**。无需安装 Node、注册账号或填写 API Key。[查看源码](examples/stars.html)
2. 点击开始，先别动。第一颗星星会落在船上，分数应从 0 变成 1。然后左右拖动或按方向键躲雨滴。
3. 30 秒后点「再来一局」，检查分数归零、计时回到 30。网页样例不包含微信工程、联网排行或广告。

**第一次改游戏**，把下面这段交给 Agent。效果可以直接对照原版检查。

```text
复制 examples/stars.html 到独立文件 birthday.html，保留原版。
把标题改成「给小满的生日星空」，一局改为 15 秒。
满 5 分时结算页显示「小满，生日快乐！」，否则显示「还差 X 分」，X 用实际差值。
保留分数和重开按钮。验证 4 分、5 分、6 分三个边界，以及重开后祝福语不会残留。
告诉我改名字、时长和通关分数分别在哪里改。
```

## 接下来走哪条路？

| 你的目标 | 最小下一步 | 先验证什么 |
|---|---|---|
| 给朋友做定制网页 | 改上面的 HTML | 换台电脑离线打开，能玩完两局 |
| 从零做微信 2D | 选 Bootstrap Skill 或 DSH 自带模板 | 用开发者工具打开工程，检查触控和重开 |
| 已有网页，想迁到微信 | [复制迁移提示词](prompts/start.md#02-网页原型迁移到微信) | 找出依赖 DOM 的代码，单独适配输入与生命周期 |
| 想做网页 3D | [选 Three.js 工具](tools.md#已有网页游戏) | 先做一个能移动、能到达终点的场景 |
| 怀疑玩家看不懂 | 新会话只给[首玩指令](skills/game-first-play/SKILL.md)和游戏入口 | 不介绍规则，记录前十秒第一次卡在哪 |

**注意**　DSH 的模板导出能力不代表任意 HTML 都能直接转换成微信小游戏。读过玩法的 Agent 适合测试计分和重开。想看新手体验，请在没有项目上下文的会话里粘贴首玩指令，再找真人试一次。

[测试记录](checklists/results.md) · [空白验收表](checklists/playtest.md) · [更多开发提示词](prompts/start.md)

第三方项目根据文档与部分源码整理，未逐一安装联调。工具包不自动安装插件，第三方服务可能另行收费。

## 贡献与许可

欢迎在 [Issues](https://github.com/kobingogo/awesome-ai-game-dev/issues) 推荐项目。请附仓库地址、引擎版本、实际完成的任务和遇到的限制。请勿提交密钥、私有素材或带个人信息的截图。

作者 [Kobin](https://x.com/KobinFlow) · 灵感来自 [AYi](https://x.com/AYi_AInotes/status/2135582193573679614)、[MarkBaii](https://x.com/MarkBaii/status/2135318061641281725) 和 [double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)。

原创内容采用 [MIT](LICENSE)。链接项目、模型及素材各自遵循原许可。
