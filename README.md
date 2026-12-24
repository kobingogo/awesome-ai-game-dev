# Awesome AI Game Dev 🎮

**给 Codex、Claude Code 和其他编程 Agent 的中文小游戏开发工具包。**  
10 个开源项目 · 3 个开发提示词 · 1 个首玩测试 Skill · 微信真机验收表

AI 能读到金币的坐标，第一次玩的玩家能看出哪个东西值得捡吗？这里把「程序跑通」和「第一次玩就能上手」分开测。

[查工具](tools.md) · [复制提示词](prompts/start.md) · [拿走首玩 Skill](skills/game-first-play/SKILL.md) · [验收表](checklists/playtest.md) · [下载 ZIP](https://github.com/kobingogo/awesome-ai-game-dev/archive/refs/heads/main.zip)

## 先做一个能玩的版本

复制下面这段给能读取 GitHub 的 Agent。不能联网时，下载 ZIP 解压，把文件夹交给它。

```text
阅读 https://github.com/kobingogo/awesome-ai-game-dev 的 README.md、tools.md 和 prompts/start.md。
我想做一款竖屏微信小游戏《接住下班的星星》。单指左右拖动纸船接星星，避开雨滴，30 秒结算，点一下重开。
检查当前环境，挑一条最短开发路线，说明为什么选它。先列出依赖和验收方法。
在独立目录做原型，先用几何图形，不接广告和登录。缺少微信环境时先做浏览器原型并标明差异。
按 checklists/playtest.md 返回实测证据。没有跑过的项目写“未测”。
```

## 按手头的任务挑工具

| 任务 | 从这里开始 | 第一份交付物 |
|---|---|---|
| 微信 2D 小游戏 | Bootstrap Skill 或 DSH Game Studio | 一局能结束、能重开的工程 |
| 调试微信画布 | WeChat Dev MCP | 触控前后截图与异常日志 |
| 浏览器 3D | OpenAI Game Studio 或 Three.js Game Skills | 一段可移动、有目标的场景 |
| 动作手感与模型 | 归藏 Game Skill、MCP for Blender | 调整前后的对照画面 |
| 自动试玩 | Playwright MCP + 本仓库首玩 Skill | 第一次卡住的画面和操作记录 |
| 其他引擎 | GameDev Agent Skills、Godogen | 与现有引擎匹配的开发方案 |

[10 个项目的入口、用途与限制](tools.md)。第三方工具按需选择，本仓库不自动安装依赖，也不包含上述工具的源码。项目介绍来自文档及部分源码核查，未逐一联调。

## 已经有 Demo 了？

开一个新会话，给它[首玩 Skill](skills/game-first-play/SKILL.md) 和试玩入口，先别透露玩法。再把记录交给开发会话，按[验收表](checklists/playtest.md)复现。浏览器通过后，还要单独记录微信开发者工具和手机结果。

## 贡献与许可

欢迎在 [Issues](https://github.com/kobingogo/awesome-ai-game-dev/issues) 推荐项目。请附仓库地址、引擎版本、实际完成的任务和遇到的限制。请勿提交密钥、私有素材或带个人信息的截图。

作者 [Kobin](https://x.com/KobinFlow) · 灵感来自 [AYi](https://x.com/AYi_AInotes/status/2135582193573679614)、[MarkBaii](https://x.com/MarkBaii/status/2135318061641281725) 和 [double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)。

原创内容采用 [MIT](LICENSE)。链接项目、模型及素材各自遵循原许可。
