# 五条开发路线

先确定交付物，只走一条。下列第三方组合按文档与部分源码核查，未整套联调。Skill 给 Agent 工作方法，MCP 连接外部工具，引擎实际运行游戏。三者不能互相替代。命令在独立目录执行，核对包来源、版本与权限后再安装。模型调用、云端生成和分发费用取决于账户。

## 1 网页 3D 探索

**先装** Node.js 和 Git。新项目可用以下命令，已有工程沿用原有构建系统。

```sh
npm create vite@latest town -- --template vanilla
cd town
npm install three
npm run dev
```

这一步只启动网页脚手架。将 [Three.js Game Skills](https://github.com/majidmanzarpour/threejs-game-skills) 中的 threejs-game-director 交给 Agent，按上游 Install 选择对应客户端。也可以直接给它[提示词 01、03、04](prompts/3d.md)。先用方块搭街道和窄门，走得通再导 GLB。改模型才需要 Blender，可手动导入，无需立即接 MCP。

**验收**　背靠墙旋转镜头，能找回角色，走到终点再重开。按 [AYi 拆解](research/ayi/README.md) 查资产。成本主要是美术、模型生成与托管。第一版用几何体可省去生成费用。

## 2 第三人称动作

基于路线 1 已能移动的角色。先读[归藏战斗手感](https://github.com/op7418/guizang-game-skill/blob/main/references/combat-feel.md)，只取设计方法。需要物理时可在项目执行 `npm install @dimforge/rapier3d-compat`，让 Agent 先完成初始化再跑物理步进。已有物理世界时不要添加第二套。

**顺序**　一个固定木桩 → 单次挥击 → 受击反馈 → 闪避。用[提示词 06、07、08](prompts/3d.md)。验收挥空不扣血、单击只扣一次、闪避后能重新攻击。预算先留给动作与绑定。复制第三方代码或素材前单独查授权。

## 3 微信休闲游戏

先装微信开发者工具。模板路线按 [DSH 安装说明](https://github.com/ZSeven-W/dsh-game-studio/blob/main/INSTALL.md) 选 Codex 或 Claude Code，确认出现 game_studio_playtest 和 game_studio_export_wechat。纯 Canvas 2D 也可选择 [Bootstrap Skill](https://github.com/binyuli/wechat-minigame-bootstrap-skill)，无需两个都装。

**顺序**　模板试玩 → 导出小游戏目录 → 开发者工具导入 → 真机预览。触控有问题再按 [MCP 指南](https://github.com/jiawei686/wechat-dev-mcp/blob/main/docs/MINIGAME_GUIDE.md) 调试。验收时记录设备、触点、包体和冷启动。账号资格、广告、上架及平台费用以自己的后台为准。已有 Three.js 项目先做[迁移检查](prompts/3d.md)，别直接套 DSH 导出。

## 4 Godot 桌面独立游戏

从 [Godot](https://godotengine.org/download/) 选择系统对应的稳定版，先记录版本。按 [Godogen](https://github.com/htdt/godogen) 文档执行 `npx skills add htdt/godogen`，选当前项目与客户端。确认 Agent 能找到编辑器可执行文件。

**顺序**　创建主场景、输入映射和碰撞 → 编辑器运行 → 安装与编辑器版本匹配的导出模板 → 在目标系统打开导出包。验收脱离编辑器也能启动，切换窗口后输入正常。先用占位资产，单独估算商用素材和分发成本。

## 5 已有游戏，先诊断

只做诊断无需换引擎。让 Agent 读取 [Game Doctor](skills/game-doctor/SKILL.md)，选两项检查。需要网页自动回归再装 [Playwright 依赖](skills/game-doctor/references/run.md)。原生引擎或微信真机用画面、操作记录和性能面板取证。

**顺序**　复现 → 保存失败证据 → 只改一个变量 → 同条件复测 → 验证相邻操作。验收报告须包含失败和通过的依据。与其增加插件，优先预留真机测试和修复时间。
