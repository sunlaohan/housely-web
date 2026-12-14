# 家物小记 · Housely

[简体中文](#简体中文) · [English](#english)

## 简体中文

家物小记是一个帮助你记录和查找家中物品的微信小程序。这个仓库包含它的产品介绍站，提供功能指南、产品动态和隐私说明。简体中文版位于 `/`，英文版位于 `/en/`。

### 本地运行

在项目根目录使用 Node.js 20 或更新版本运行以下命令。项目无需安装 npm 依赖。

```sh
npm run dev
```

访问 `http://127.0.0.1:4174/`。可用 `npm run dev -- --port 4176` 指定端口。修改文案或素材后，重新运行 `npm run build` 并刷新页面。

### 构建与预览

```sh
npm run build
npm run preview
```

构建会生成完整的静态站点到 `dist/`，并检查两个语言版本页面中直接引用的本地资源。预览服务器会为缺失页面返回对应语言的 404 页面。

### 内容与素材

- `content/copy.tsv` 的三列依次为模板原文、简体中文和英文。
- `site/assets/housely/` 保存产品插画、头像、图标和小程序体验码。`product.js` 管理行动按钮、体验气泡和语言切换。
- `mini-preview.js` 和 `mini-preview.css` 根据微信开发者工具中的首页、添加页和分类弹层，以及详情页源码绘制手机预览。预览中的文档是示例资料，界面文字沿用小程序原版中文。
- `site/` 保存参考模板和站点素材。构建时将产品内容写入输出目录，沿用模板布局、响应式样式和动效。运行 `npm run reference` 后，可在 `http://127.0.0.1:4175/` 查看参考模板。

版式和动效源自 [Margin Journal 的 Framer Remix 模板](https://margin-journal.framer.website/)。

## English

Housely is a WeChat Mini Program for keeping track of things at home and finding them later. This repository contains its product website, including the guide, product notes, and privacy notice. The Simplified Chinese site is at `/`, and the English site is at `/en/`.

### Run locally

From the project root, run the following command with Node.js 20 or later. No npm dependencies are required.

```sh
npm run dev
```

Open `http://127.0.0.1:4174/`. To use a different port, run `npm run dev -- --port 4176`. After changing copy or assets, run `npm run build` again and refresh the page.

### Build and preview

```sh
npm run build
npm run preview
```

The build writes the complete static site to `dist/` and checks local assets referenced directly by pages in both languages. The preview server returns a localized 404 page for missing pages.

### Content and assets

- `content/copy.tsv` contains the original template copy, Simplified Chinese copy, and English copy, in that order.
- `site/assets/housely/` contains product illustrations, avatars, icons, and the Mini Program QR code. `product.js` controls the action buttons, Mini Program popovers, and language switching.
- `mini-preview.js` and `mini-preview.css` follow the home, editor, and category screens checked in WeChat DevTools and the record detail page source. The previews use sample records and retain the Mini Program’s original Chinese UI labels.
- `site/` contains the reference template and site assets. The build writes the product content to the output directory while retaining the template's layout, responsive styles, and animations. Run `npm run reference` and open `http://127.0.0.1:4175/` to view the reference template.

The layout and animations are based on the [Margin Journal Framer Remix template](https://margin-journal.framer.website/).
