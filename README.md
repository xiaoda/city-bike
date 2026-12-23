# 南市漫游

上海老城厢的交互地图，支持三维沙盘、平面地图、街区漫游、地点档案和本地收藏。

## 本地运行

安装 Node.js 22.12 或以上版本后运行：

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

打开终端显示的本地地址。首页为地图，地址后加 `#nanshi` 可直达南市中心。旧版 `/atlas/` 链接会保留定位并跳转到首页。

## 构建

运行 `npm run build`，将 `dist/` 部署到站点根目录。仓库已包含处理后的地图数据和模型，运行与构建不依赖 Blender、Python 或原始地图响应。

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，依 ODbL 1.0 提供。参见[复原依据与重建说明](docs/复原依据.md)。历史影像出处见地点档案。
