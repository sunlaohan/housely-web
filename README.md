# 家物小记 · Housely

家物小记微信小程序的双语介绍站。默认简体中文，英文版位于 `/en/`。功能指南、产品动态和隐私说明都有对应语言路由。

## 本地运行

需要 Node.js 20 或更新版本，无需安装依赖。

```sh
npm run dev
```

默认打开 `http://127.0.0.1:4174/`。可用 `npm run dev -- --port 4176` 指定端口。修改文案或资源后重新运行 `npm run build`，再刷新页面。

```sh
npm run build
npm run preview
```

`dist/` 包含完整静态站点。构建会检查两个语言版本的页面和直接资源引用。本地服务器为缺失页面返回对应语言的 404。

## 内容与素材

- `content/copy.tsv` 的三列分别是模板原文、中文与英文。CTA、体验气泡和语言开关在 `site/assets/housely/product.js`。
- `site/assets/housely/` 包含小程序工程中的品牌插画、头像和线性图标。小程序体验码使用随任务提供的原始 JPG。
- `site/` 保存参考模板的复刻版本。运行 `npm run reference` 可在 `http://127.0.0.1:4175/` 单独对照。构建在输出目录中替换产品内容，沿用模板的布局、响应式样式和动效。

参考来源：[Margin Journal 的 Framer Remix 模板](https://margin-journal.framer.website/)
