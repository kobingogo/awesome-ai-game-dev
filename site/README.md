# 本地构建和测试

## 只用模型体检

打开仓库根目录的 Model-Inspector.html 即可。文件在 Web Worker 里逐个读取，统计不依赖网络服务。内置示例只打包统计表，不包含第三方模型。分析未知来源大文件时留意内存；手机内存紧张请先试小文件。切换示例、刷新或关闭网页可清空当前显示。导出的 JSON 带文件名，给别人前请检查。

- 导入 GLB 2.0 的独立二进制文件。多文件按体积排序，点击行名后可切换。
- 三角面按网格图元统计，三角带/扇按候选三角数计，未扣除退化面。顶点按 POSITION accessor 去重。属性含形变目标。不同分类不重复累加同一视图。
- 压缩网格和外部资源等不支持的布局会给出错误提示。为避免传出数据，不会下载外部贴图。工具不替代 glTF 验证器。
- 只需重建离线 HTML 时，在仓库根目录执行 `python3 site/build.py public`。public/index.html 应与 Model-Inspector.html 完全相同。

## 完整站点

需要 Python 3.9+、Node 20+、npm。下列命令均在仓库根目录执行，首次安装会访问 npm 和浏览器下载服务。请用新的输出目录。Three.js 以 MIT 许可发布，构建脚本一同复制 LICENSE。

```sh
npm install --no-save --package-lock=false three@0.187.0 playwright
npx playwright install chromium
python3 site/build.py public node_modules/three
python3 -m http.server 8764 --bind 127.0.0.1 --directory public
```

另开终端执行以下命令。已有 Chrome 可用环境变量 CHROME_CHANNEL=chrome 代替下载 Chromium。报告链接在生成报告后生效。

```sh
node tests/inspector.cjs
node tests/doctor/visibility.cjs
python3 tests/doctor/replay.py
node skills/game-doctor/scripts/probe.cjs http://127.0.0.1:8764/lab/ tests/3d/plan.json my-run
python3 site/build.py public node_modules/three my-run/report.html
node tests/site.cjs
```

如有[固定版本的 26 个模型](../research/ayi/README.md)，可运行 `node tests/inspector.cjs town/models` 对比 CSV。合成样本测试包含共享视图、无索引、越界、截断、外部图片与不支持的压缩结构。可见性测试包含故意构造的隐藏文字和增长计数。站点测试用桌面和模拟手机视口检查导入、导出、复制、布局、3D 镜头与报告，模型导入过程不应产生 HTTP 请求。

站点目录仅包含体检页、实验室、报告、原有 stars/ 入口和 .nojekyll。不要发布本地测试日志或自己的模型。
