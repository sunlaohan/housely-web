import { mountHowCarousel } from "./how-carousel.js";

(() => {
  const root = document.querySelector("#main");
  if (!root) return;

  const english = document.documentElement.lang === "en";
  const assets = "/assets/housely/";
  const labels = {
    home: ["资料首页（示例资料）", "Record list with sample household records"],
    empty: ["资料首页的空状态", "Empty record list"],
    editor: ["添加记忆与拍照上传", "Add a record and upload a photo"],
    draft: ["记忆编辑与识别草稿（示例）", "Edit a record and review an OCR draft"],
    category: ["选择分类（示例分类）", "Category picker with sample categories"],
    search: ["记忆详情和文内查找（示例资料）", "Record detail with highlighted sample search results"],
  };

  function icon(name, className = "") {
    return `<img class="mini-icon ${className}" src="${assets}${name}.svg" alt="">`;
  }

  function header(title, options = {}) {
    const { back = false, panel = false } = options;
    return `<div class="mini-nav${panel ? " mini-nav--panel" : ""}">
      ${back ? icon("arrow-left", "mini-back") : ""}
      <b>${title}</b>
      ${panel ? "" : '<span class="mini-capsule"><i></i><i></i></span>'}
    </div>`;
  }

  function tabs() {
    return `<div class="mini-tab-bar">
      <span><img src="${assets}mini-home-active.png" alt="">家</span>
      <span><img src="${assets}mini-profile.png" alt="">我的</span>
    </div>`;
  }

  function record(title, description, withCover = false) {
    return `<div class="mini-record">
      ${withCover ? `<span class="mini-cover-icon">${icon("photograph")}</span>` : ""}
      <div><div class="mini-record-title"><strong>${title}</strong><i></i></div>
      <p>${description}</p></div>
    </div>`;
  }

  function home(empty) {
    return `${header("家物小记")}
      <div class="mini-home">
        <div class="mini-search mini-placeholder">${icon("search")}<span>请输入搜索关键词</span></div>
        <div class="mini-home-toolbar">
          <b>${icon("description")}记忆列表 (${empty ? "0" : "3"})</b>
          ${empty ? "" : `<div><span class="mini-batch">${icon("passed")}批量操作</span>
            <span class="mini-add">${icon("plus")}</span></div>`}
        </div>
        ${empty ? `<div class="mini-empty">
          <img src="${assets}empty-illustration.png" alt="">
          <span>我的家空无一物</span><b class="mini-dark">添加</b>
        </div>` : `<div class="mini-category-tabs"><b>全部</b><span>家电</span><span>票据</span><span>物业</span>
          ${icon("wap-nav")}</div>
          <div class="mini-records">
            <h4>家电</h4>
            ${record("热水器说明书", "安装说明、使用注意事项与保修信息", true)}
            <h4>票据</h4>
            ${record("用电缴费票据", "缴费日期和家庭用电户号", true)}
            <h4>物业</h4>
            ${record("车位资料", "车位编号与物业办理信息")}
          </div>`}
      </div>${tabs()}`;
  }

  function paper() {
    return '<div class="mini-paper"><b>使用说明</b><i></i><i></i><i></i><i></i></div>';
  }

  function editor(withDraft) {
    return `${header(withDraft ? "编辑" : "添加", { back: true })}
      <div class="mini-editor">
        <div class="mini-field">
          <span>拍照/上传图片</span>
          <div class="mini-upload"><span>${icon("photograph")}</span>
            ${withDraft ? `<span class="mini-source">${paper()}<i>封面</i></span>` : ""}
          </div>
          ${withDraft ? `<small>已选择 1 / 9 张图片</small><div class="mini-recognize">${icon("scan")}再次识别内容</div>` : ""}
        </div>
        <div class="mini-field"><span><em>*</em>记忆名称</span>
          <span class="${withDraft ? "" : "mini-placeholder"}">${withDraft ? "热水器说明书" : "例如：小米空调说明书"}</span></div>
        <div class="mini-field mini-category-row"><span><em>*</em>选择分类</span>
          <span>${withDraft ? "家电" : "未分类"} <i></i></span></div>
        <div class="mini-field mini-description"><span>描述/识别内容</span>
          <span class="${withDraft ? "" : "mini-placeholder"}">${withDraft ?
            "请核对适用型号。保修服务请保留购买凭证，具体条款以原厂说明为准。" : "上传图片后的识别文本会显示在这里"}</span></div>
      </div>
      <b class="mini-dark mini-confirm">${withDraft ? "保存修改" : "确定"}</b>`;
  }

  function categories() {
    return `<div class="mini-category-sheet">
      <div class="mini-sheet-header"><span>×</span><b>选择分类</b><span>新增</span></div>
      <div class="mini-sheet-notice">${icon("info-o")}左滑可编辑/删除分类，未分类不支持</div>
      <div class="mini-sheet-option"><b>未分类</b><i></i></div>
      <div class="mini-sheet-option">家电</div>
      <div class="mini-sheet-option">票据</div>
      <div class="mini-sheet-option">物业</div>
    </div>`;
  }

  function detail(panel) {
    return `${header("记忆详情", { back: !panel, panel })}
      <div class="mini-detail">
        <div class="mini-detail-search"><div class="mini-search">
          ${icon("search-detail")}<span>保修</span><i>×</i></div><span>取消</span></div>
        <div class="mini-detail-source">${paper()}</div>
        <div class="mini-detail-card">
          <h4>热水器说明书</h4>
          <b>安装与使用</b><p>使用前请先核对机身铭牌上的适用型号。</p>
          <b><mark>保修</mark>说明</b><p>申请<mark>保修</mark>服务时，请准备购买凭证和产品型号。具体期限请以原厂随附的<mark>保修</mark>卡为准。</p>
          <b>日常维护</b><p>清洁和维护请遵循原厂使用说明。</p>
        </div>
      </div>`;
  }

  const phone = '.framer-XBttl > [data-framer-name="Screen"]';
  const searchPanel = '[data-framer-name="Section AI Reflections"] [data-framer-name="Chat Mockup"]';

  function screenType(target) {
    if (target.matches(searchPanel)) return "search";
    if (target.closest('[data-framer-name="CTA Phones"]') && target.parentElement.dataset.framerName === "Insights") return "empty";
    return { Today: "home", Entry: "editor", Insights: "search" }[target.parentElement.dataset.framerName];
  }

  function createPreview(type, panel = false) {
    const rendering = {
      home: () => home(false),
      empty: () => home(true),
      editor: () => editor(false),
      draft: () => editor(true),
      category: categories,
      search: () => detail(panel),
    };
    const preview = document.createElement("div");
    preview.className = `mini-preview${panel ? " mini-preview--panel" : ""}`;
    preview.lang = "zh-CN";
    preview.dataset.previewScreen = type;
    preview.setAttribute("role", "img");
    preview.setAttribute("aria-label", labels[type][english ? 1 : 0]);
    preview.innerHTML = rendering[type]();
    return preview;
  }

  function mountPreview(target) {
    if (target.shadowRoot || target.closest("#how")) return;
    const type = screenType(target);
    if (!type) return;
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = assets + "mini-preview.css";
    target.attachShadow({ mode: "open" }).append(
      style, document.createElement("slot"), createPreview(type, !target.matches(phone)),
    );
  }

  const targets = [phone, searchPanel].join(",");
  let howHost;
  let unmountHow;
  function renderPreviews() {
    for (const target of root.querySelectorAll(targets)) mountPreview(target);
    const host = root.querySelector('#how > [data-framer-name="Content"]');
    if (host === howHost) return;
    unmountHow?.();
    unmountHow = host ? mountHowCarousel(host, createPreview, english) : undefined;
    howHost = host;
  }

  let pending = false;
  const observer = new MutationObserver((records) => {
    if (pending || !records.some((record) => record.addedNodes.length)) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      renderPreviews();
    });
  });

  renderPreviews();
  observer.observe(root, { childList: true, subtree: true });
})();
