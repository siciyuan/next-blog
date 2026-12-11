# 鳞游の博客 · Next.js 轻量博客

一个受 **Hexo NexT** 主题启发、基于 **Next.js 14（App Router）+ Tailwind CSS** 的轻量化个人博客。
纯静态导出，可直接托管到 Vercel / Cloudflare Pages / GitHub Pages 等。

## ✨ 功能特性

- **三种布局**：`muse`（居中紧凑）/ `mist`（宽幅极简）/ `pisces`（经典双栏）
- **主题模式**：亮色 / 暗色 / 跟随系统，顶栏一键切换并记忆
- **8 套配色模板**：经典橙、薄荷绿、海洋蓝、紫罗兰、玫瑰粉、森林绿、沙琥珀、午夜靛；访客可在顶栏「调色板」实时切换并记住选择
- **自定义配色**：在模板之上按 CSS 变量逐项覆盖（亮/暗同时生效）
- **统一的菜单透明度**：顶栏、移动端抽屉、主题/配色/语言下拉、搜索弹层共用同一套毛玻璃透明度，可配置
- **多语言 UI**：简体中文 / English，顶栏「语言」按钮即时切换（仅翻译界面文案，不翻译文章）
- **文章能力**：Markdown + GFM、代码语法高亮（多主题）、代码复制、行号、目录 TOC、阅读进度、上一篇/下一篇、封面、置顶
- **搜索**：`Ctrl/⌘ + K` 唤起，标题/摘要匹配，结果内**命中关键词高亮**
- **评论**：giscus / utterances / disqus / waline
- **访问统计**：不蒜子（busuanzi）/ Vercount / saobby
- **SEO**：canonical、Open Graph、Twitter Card、结构化数据（WebSite / Person / BlogPosting）、`sitemap.xml`、`robots.txt`、RSS
- **自定义注入**：在 `config.yml` 里配置外部脚本 / 内联脚本 / 原始 HTML，注入到每个页面并常驻
- 归档、分类、标签、友情链接、关于页

## 🚀 快速开始

```bash
npm install      # 安装依赖
npm run dev      # 本地开发 http://localhost:3000
npm run build    # 构建静态产物到 out/
```

> 项目使用 `output: 'export'` 静态导出，构建后 `out/` 可直接部署。

## 📁 目录结构

```
content/
  config.yml      # 站点配置（修改后重新构建生效）
  posts/          # 文章（.md）
  about.md        # 关于页正文
app/              # 页面路由（Next.js App Router）
components/       # 公共组件（可自由改造样式）
lib/
  config.ts       # 配置类型与默认值
  color-presets.ts# 配色模板定义
  highlight.ts    # 零依赖代码语法高亮器
  i18n.ts         # 多语言 Locale 定义
  seo.ts          # SEO / JSON-LD 工具
public/           # 静态资源（头像、favicon 等）
```

## ⚙️ 常用配置（content/config.yml）

### 主题与配色

```yaml
theme:
  layout: "muse"          # muse | mist | pisces
  scheme: "auto"          # light | dark | auto
  colorScheme: "ocean"    # next | mint | ocean | purple | rose | forest | sand | midnight

  # 自定义配色：叠加在所选模板之上，亮/暗模式同时生效
  colors:
    accent: "#fc6423"
    bg: "#f5f7f9"

  # 菜单透明度（0-100，越大越不透明）
  headerOpacity: 85       # 顶栏背景
  panelOpacity: 92        # 下拉菜单 / 移动端抽屉 / 搜索弹层
```

### 站点与多语言

```yaml
site:
  language: "zh-CN"       # 决定 <html lang> 与界面默认语言（zh-* / en-* 自动识别）
```

界面支持 **中文 / English**，访客在顶栏「语言」按钮切换，选择保存在本地，无需刷新。

### 搜索 / 评论 / 统计 / 文章

```yaml
search:
  enable: true
  hotkey: true

comments:
  enable: true
  provider: "giscus"      # giscus | utterances | disqus | waline

counter:
  enable: true
  provider: "vercount"    # busuanzi | vercount | saobby

post:
  showNav: true           # 上一篇/下一篇
  showWordCount: true
  showReadingTime: true
  showCopyButton: true
```

### 自定义全局脚本 / HTML

```yaml
custom:
  scripts:
    - src: "https://example.com/widget.js"
      async: true
      id: "my-widget"
    - inline: "console.log('hello')"
      defer: true
  html:
    - position: "bodyEnd"   # bodyStart | bodyEnd
      content: '<div id="my-widget"></div>'
```

## 🎨 自定义

- **配色**：优先用 `theme.colorScheme` + `theme.colors`；需要新增整套模板时编辑 `lib/color-presets.ts` 的 `variants`。
- **样式**：直接修改 `components/` 与 `app/globals.css`。
- **界面文案多语言**：在服务端组件用 `<T zh="中文" en="English" />`；客户端组件用 `useLocale()`。

## 🔍 SEO

- `config.yml` 的 `site.url` 会作为 `metadataBase`，自动生成绝对 canonical / OG 地址
- 自动生成 `sitemap.xml`、`robots.txt`、`rss.xml`
- 文章页输出 `BlogPosting` 结构化数据，首页/全站输出 `WebSite` + `Person`
- 建议在 `public/` 放置 1200×630 的社交分享图，并在 `site.avatar` / 文章 `cover` 中引用

## ☁️ 部署到 Vercel

1. 推送到 GitHub
2. 在 Vercel 导入该仓库
3. 每次 `git push` 自动构建部署（`npm run build` → `out/`）

## 📝 文章格式

```markdown
---
title: "文章标题"
date: 2024-01-15
updated: 2024-02-01        # 可选
tags: ["标签1", "标签2"]
categories: ["分类"]
cover: "/images/cover.jpg" # 可选，封面
sticky: true               # 可选，置顶
draft: false               # 可选，草稿
---

正文内容...
```

## ❓ 常见问题

- **顶栏/菜单背景透明、看不清？** 旧写法 `bg-[var(--bg-color)]/85` 在 hex 变量下不会生成 CSS（表现为完全透明）。现在统一使用 `.glass-header` / `.glass-panel`（`color-mix` + 毛玻璃），透明度由 `headerOpacity` / `panelOpacity` 控制。
- **代码没有语法高亮？** 确认 `post.showCopyButton` 与 `theme.codeTheme`（非 `none`）已开启；高亮由 `lib/highlight.ts` 在客户端按视口惰性执行，长文首屏外的代码块会在滚动到附近时高亮。
- **关于页头像不是圆形？** 头像需使用 `.avatar-frame.is-round > .avatar` 结构（`site.avatarRounded: true`），直接给 `.avatar` 加圆角类不会生效。
- **改了 `config.yml` 没变化？** 静态导出需重新 `npm run build`（Vercel 上需重新部署）。
