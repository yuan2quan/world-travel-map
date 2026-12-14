# 世界旅行地图

主页访问：[世界旅行地图](https://yuan2quan.github.io/world-travel-map/)

沿用 2026 年 9 月 8 日个人世界足迹分享版。

## 本地构建

```sh
npm ci
npm run build
```

构建结果在 `dist/`。通过 HTTP 静态服务器预览，或直接打开 `世界旅行地图.html` 分享版。

## 文件

- `src/`：React 页面、地图交互、文明分类与样式。
- `public/travel-data.json`：旅行记录。
- `public/world.json`：世界地图轮廓。
- `世界旅行地图.html`：独立分享版页面。
- `package.json` / `package-lock.json`：构建依赖与锁定版本。
- `.github/workflows/deploy.yml`：推送 main 后自动构建并部署 GitHub Pages。

在线版由源代码构建。修改旅行数据后推送 main 即可更新在线地图；独立 HTML 为保留的分享版快照。

地图数据来源：Natural Earth / https://github.com/datasets/geo-countries 。文明分类来源见页面底部引用。
