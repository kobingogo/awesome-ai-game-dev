# 给 Agent 的小游戏开发工具单｜Kobin
2026-12-24 · 按任务选用。先读文档并列出所需权限，未经确认不安装、不上传、不发布。以下为文档和部分源码核查，未做跨工具联调。

## 新建微信小游戏
- [DSH Game Studio](https://github.com/ZSeven-W/dsh-game-studio) / 2D 收集、3D 体素模板，浏览器自动试玩，导出微信工程。自动试玩依赖游戏暴露状态。不要假设任意 Three.js 工程都能直接导入。[试玩源码](https://github.com/ZSeven-W/dsh-game-studio/blob/main/src/playtest.ts) · [微信导出](https://github.com/ZSeven-W/dsh-game-studio/blob/main/src/wechat.ts)
- [微信小游戏 Bootstrap Skill](https://github.com/binyuli/wechat-minigame-bootstrap-skill) / 从 Canvas 2D 起步，含屏幕适配、安全区、游戏循环。与 DSH 二选一。
- [WeChat Dev MCP](https://github.com/jiawei686/wechat-dev-mcp/blob/main/docs/MINIGAME_GUIDE.md) / 第三方。微信开发者工具导入工程后，确认 compileType 为 game，按指南连接调试端点，测试画布触控、截图和 FPS。若无法连接，记录阻塞，不以浏览器结果代替。

## 已有网页游戏
- [OpenAI Game Studio](https://github.com/openai/plugins/tree/main/plugins/game-studio) / 选 Phaser 或 Three.js 路线，规划玩法和界面。[独立验收清单](https://github.com/openai/plugins/blob/main/plugins/game-studio/references/playtest-checklist.md)
- [Three.js Game Skills](https://github.com/majidmanzarpour/threejs-game-skills) / 3D 浏览器游戏的镜头、画面、调试与试玩。
- [归藏 Game Skill](https://github.com/op7418/guizang-game-skill/blob/main/references/combat-feel.md) / 动作游戏的前摇、命中停顿和闪避。复用代码前核对 AGPL 条款。
- [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) / 让 Agent 操作 Blender 场景，先在工程副本上检查比例和材质。
- [Playwright MCP](https://github.com/microsoft/playwright-mcp) / 浏览器输入与截图。Canvas 内物体未必出现在无障碍树里，需结合截图验证。

## 其他引擎
- [GameDev Agent Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) / 根据项目现有引擎挑选专项技能。
- [Godogen](https://github.com/htdt/godogen) / 需要 Godot 工作流时查看。

## 复制给 Agent 的验收指令
先判断现有项目技术栈，不要重建项目。使用已有工具，缺依赖先说明。做两轮独立测试。
1. 白盒回归。允许读取状态。记录开始、首次得分、失败、重开后分数和生命值是否重置。每步附截图或日志。
2. 黑盒首玩。新开会话，仅提供游戏画面与输入，不读源码、内部状态或目标坐标。前 10 秒记录每次操作、画面反馈和首次得分时间。卡住就保留截图，不要切回白盒。
3. 分开列出浏览器、微信开发者工具和手机真机的结果。没有运行的填未测。找真人首玩验证可理解性。给出影响最大的一个问题与最小修复方案，待确认再改。

参考 https://x.com/MarkBaii/status/2135318061641281725 · https://x.com/double_burger_2/status/2128762823241277481
