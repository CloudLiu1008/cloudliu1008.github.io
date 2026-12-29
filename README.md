# Kiwi 个人网站

GitHub Pages 静态站点。首页、案例详情和 sitemap 在本地生成，无需线上运行时。

## 更新内容

- 在 `src/projects.json` 维护项目资料。`featured` 决定独立案例，排列顺序决定首页和翻页顺序。`practice` 表示跨领域实践中的展示次序。
- 角色、实施范围与当前进度分别维护。企业项目不使用真实客户资料，产品截图仅使用虚构数据。
- `src/build.mjs` 包含页面模板，`assets/site.css` 和 `assets/site.js` 负责样式和交互。首页单独加载 `assets/terrain.js` 绘制地形，`assets/swarm.js` 控制协作光标、重绘顺序与动画暂停。
- 流程插图源文件为 `src/illustrations.mjs`，改图后运行 `node src/illustrations.mjs`。
- 发布时一起保留源文件和生成的静态页面。站点使用根路径，请通过 HTTP 打开。

## 首页动效

首页在各屏幕宽度下默认使用 24 个光标和 0.75× 速度，首屏绘制约 11.2 秒。直接打开作品等内容的锚点链接时跳过开场。可在地形下方选择 6、8、12、18 或 24 个光标，并切换 0.5×、0.75×、1× 或 1.5×。调整速度会直接影响进行中的首屏绘制。

首次进入时，向下滚动就会自动绘制代表作品、跨领域实践、项目档案等内容。作品配图和文字分别在进入视口时绘制一次。多个光标沿图像边缘或文字分行协作，按当前光标数量分配给可见内容，移动时留下同色渐隐轨迹。点击「重绘页面」可以从头回放，按 Esc 或点击「结束重绘」可退出。系统开启「减少动态效果」时默认静止，主动退出重绘后恢复原来的暂停状态。

修改脚本或样式后请重新构建。生成的页面使用文件内容摘要作为资源版本号，发布时需同步提交更新后的 HTML。

交互灵感来自 Joel Califa 的 [Swarm](https://califa.github.io/swarm-site/)、Dhvanil Patel 的 [Swarm Rebuild](https://github.com/DhvanilPatel/swarm-cursors) 和 [Joel Bastone Lopez 的版本](https://github.com/JoelBastoneLopez/swarm-rebuild)。本站使用独立编写的 Canvas 与 Web Animations 代码，直接在现有页面元素上绘制，无需浏览器扩展、截图权限或外部脚本。

## 构建和检查

在仓库根目录使用 Node.js 运行以下命令，无需安装依赖。

```sh
node src/build.mjs
node src/check.mjs
```

在本机从仓库根目录启动静态服务器即可预览。有 Python 环境时可使用 `python -m http.server 4187 --bind 127.0.0.1`。
