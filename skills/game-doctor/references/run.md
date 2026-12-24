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
