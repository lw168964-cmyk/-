# 苏培创 · 电力电子硬件工程师作品集网站

零依赖纯静态个人主页（HTML + CSS + 原生 JavaScript），已针对 **GitHub Pages** 优化，支持手机与桌面端访问，无外部 CDN 阻塞依赖。

## 目录结构
- `index.html` — 主页面（含三大核心硬件项目、交互式示波器、扩展作品、技能矩阵、教育荣誉、简历与联系方式）
- `styles.css` — 实验室暗色示波器主题（默认）+ 数据手册浅色主题（一键切换）
- `app.js` — 实时示波器波形动画、300W PFC+LLC 实测 SVG 曲线与数据表、波特图对比切换、大图 Lightbox、一键复制
- `assets/images/` — 优化压缩后的实物板卡、原理图、波形、功率分析仪截屏与正向证书图片
- `assets/SuPeichuang_PowerElectronics_Resume.pdf` — 原版简历 PDF（支持在线预览与下载）
- `.nojekyll` — 告知 GitHub Pages 跳过 Jekyll 处理

## 发布到 GitHub Pages（3 步）

1. 登录 GitHub，新建一个 **Public（公开）** 仓库：
   - 推荐命名：`<你的GitHub用户名>.github.io`（地址最简洁：`https://<你的GitHub用户名>.github.io/`）
   - 也可以命名任意名称，例如 `power-electronics-portfolio`
2. 在本目录（`portfolio-site`）下关联远程仓库并推送：
   ```bash
   git remote add origin https://github.com/<你的GitHub用户名>/<仓库名>.git
   git push -u origin main
   ```
3. 在 GitHub 仓库页面打开 **Settings → Pages**：
   - **Source** 选择 `Deploy from a branch`
   - **Branch** 选择 `main` / `/ (root)`，点击 **Save**
   - 等待约 1 分钟即可通过分配的 `github.io` 链接公开访问。

## 本地预览
直接用浏览器打开 `index.html`，或在目录中运行：
```bash
npx --yes serve .
```
