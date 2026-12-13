# 计算机1101 · 个人官网

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-online-00e5ff?style=for-the-badge&logo=github)](https://computer1101.github.io/)

Apple 液态玻璃（liquid glass）风格单页官网，支持浅色/深色切换，数据来自 B 站公开 API（快照时间：2026-12-13）。

## 🌐 在线访问
**GitHub Pages：** https://computer1101.github.io/
**源码仓库：** https://github.com/Computer1101/Computer1101.github.io

## 打开方式
直接双击 `index.html` 即可在浏览器打开（纯静态，无需安装依赖）。
若要通过本地服务器访问：
```
python -m http.server 8099 --directory <本目录>
```
然后浏览器访问 http://127.0.0.1:8099

## 部署说明
本仓库为 `Computer1101.github.io`，GitHub Pages 已从 `main` 分支根目录自动发布。
推送到 `main` 后约 1 分钟即可在 https://computer1101.github.io/ 看到更新。
根目录的 `.nojekyll` 用于禁用 Jekyll，确保 `assets/` 等文件原样发布。

## 页面结构
- 首页 Hero：渐变主视觉、头像光环、等级/勋章、实时时钟、B站/GitHub/粉丝群入口
- 关于：身份元数据、玻璃质感技能卡片
- 作品：32 个视频，按播放量排序，支持分类筛选（赤石科技/卡服机/其他）
- 数据：粉丝/获赞/作品/关注计数器 + TOP5 播放量排行榜（玻璃图表）
- 履历：仿 GitHub 仓库提交样式的投稿热力图 + Contribution activity 列表（年份可切换）
- 联络：B站/GitHub 按钮 + 真实粉丝群二维码图片

## 文件说明
- `index.html` — 页面结构
- `style.css` — 全部样式、液态玻璃质感、浅色/深色主题与响应式设计
- `app.js` — 交互逻辑（主题切换、投稿热力图、滚动、筛选、动画、计数器）
- `data.js` / `data.json` — 站点数据（B站资料 + 32 条视频）
- `assets/` — 头像、空间背景图、32 张视频封面与粉丝群二维码（已本地化）

## 更新数据
编辑 `data.json` 后，把 `data.js` 中的 `window.SITE_DATA = ...` 同步为相同的 JSON 内容，再提交推送即可。