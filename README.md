# Kiwi 个人网站

GitHub Pages 静态站点。首页、案例详情和 sitemap 在本地生成，无需线上运行时。

## 更新内容

- 在 `src/projects.json` 维护项目资料。`featured` 决定独立案例，排列顺序决定首页和翻页顺序。`practice` 表示跨领域实践中的展示次序。
- 角色、实施范围与当前进度分别维护。企业项目不使用真实客户资料，产品截图仅使用虚构数据。
- `src/build.mjs` 包含页面模板，`assets/site.css` 和 `assets/site.js` 负责样式和交互，`assets/terrain.js` 绘制首页地形。
- 流程插图源文件为 `src/illustrations.mjs`，改图后运行 `node src/illustrations.mjs`。
- 发布时一起保留源文件和生成的静态页面。站点使用根路径，请通过 HTTP 打开。

## 构建和检查

在仓库根目录使用 Node.js 运行以下命令，无需安装依赖。

```sh
node src/build.mjs
node src/check.mjs
```

在本机从仓库根目录启动静态服务器即可预览。有 Python 环境时可使用 `python -m http.server 4187 --bind 127.0.0.1`。
