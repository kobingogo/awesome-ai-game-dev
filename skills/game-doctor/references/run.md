# 可复现实验

手工使用只需把 SKILL.md 和检查卡交给能操作画面的 Agent。脚本为可选项，需要 Node 20+、Playwright 和 Chromium。只加载信任的本地游戏，页面仍能向外请求。日志和截图先留在本地。

在本仓库根目录运行。已有依赖时跳过安装，第二行会下载浏览器。若系统已有 Chrome，可改为设置环境变量 CHROME_CHANNEL=chrome。
```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node skills/game-doctor/scripts/probe.cjs tests/doctor/index.html tests/doctor/phone.json run-1
```

第三行是故意留有问题的样本。查看 run-1/report.json、00.png 和对应的步骤图片。换用自己的本地 HTML 文件或 localhost 地址，另建一份 JSON，输出目录每次换新。需要 URL 参数时使用本机 HTTP 服务。

- viewport 用 CSS 像素。touch 开启时可 tap。click 和 drag 使用鼠标，drag 的终点是 toX 和 toY。key 使用 key 和按住毫秒数 ms，wait 用 ms。
- check 按 selector 读可见文本与 text 精确比较。异步 UI 在检查前加 wait。纯 Canvas 不要对内部物体使用 DOM 断言，保留输入前后截图人工比对。
- 退出码 1 表示断言失败或页面报错，2 表示流程受阻，0 只表示脚本无错误。没有断言时状态为 needs-review。只证明被检查的内容。

## 只复制了技能目录？

在技能目录内准备 Playwright，按下例自建 plan.json。把地址、坐标和成功文本改成自己的。示例仅适合具有可见 DOM 状态文本的页面。不要在客户端的全局依赖目录里安装。

```json
{
  "viewport": {"width": 390, "height": 800},
  "touch": true,
  "steps": [
    {"op":"tap", "x":195, "y":560},
    {"op":"wait", "ms":250},
    {"op":"check", "selector":"#status", "text":"城门已开"}
  ]
}
```

```sh
node scripts/probe.cjs http://127.0.0.1:5173/ plan.json attempt-01
```

若输出 blocked，先查地址、浏览器安装、选择器和超时；若输出 failed，检查 errors 与各个 check 的 actual。若文字通过但截图仍然看不见目标，报告视觉遮挡，不要只引用退出码。

## 自动生成 HTML 报告

每次正常启动浏览器后，结果目录包含 report.json、可离线打开的 report.html 和逐步 PNG。报告嵌入截图，分享前检查隐私。计划可填写 title、notes、ready（等待可见的选择器）。每步 label 会作为报告小标题。

check 只检查一个匹配元素，要求 CSS 可见、位于视口、九个采样点中至少一个可命中，最后比较去除首尾空白的 innerText。对于不接收事件的 HUD，同步临时调整 pointer-events 再恢复。该方法只能筛掉常见误判，不能证明文字没有被部分遮住，无法穿透画布识别物体。动态状态可在断言前添加 wait。不要用内部变量替代玩家画面。

## 采集帧时间和重开趋势

在 steps 中加入以下步骤，ms 范围为 500 至 30000。第一次预热，正式结果建议用固定路径多测几轮。

```json
{"op":"sample","label":"重开后第 1 轮","ms":10000,"series":"同一镜位"}
```

脚本采样 requestAnimationFrame 的回调间隔，报告 FPS、P50、P95 和超过 50 ms 的次数。切到后台将中断采样。它不测 GPU 渲染耗时，页面即使停止绘制也可能有正常回调。

在**自己的开发版本**里，如需额外记录 Three.js 计数，将以下只读函数放在 renderer 初始化后。结束后移除。未接入时只报告帧间隔。多通道渲染应明确 renderer.info 的重置时机。

```js
window.__gameDoctor = () => ({
  render: {...renderer.info.render},
  memory: {...renderer.info.memory}
});
```

相同 series 的样本会比较几何和纹理计数，连续至少三次严格增长才给出提示。先排除每轮新加载的资源与正常缓存增长。几何和纹理稳定也不能排除其他内存泄漏。建议在相同镜位重开 5 次，与不重开的对照比较。查看 [3D 样例与操作计划](https://github.com/kobingogo/awesome-ai-game-dev/tree/main/tests/3d)。
