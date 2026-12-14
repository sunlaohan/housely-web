(() => {
  const english = document.documentElement.lang === "en";
  const code = "/assets/housely/wechat-mini-program.jpg";
  const text = english ? {
    language: "中文",
    switchLabel: "切换到简体中文",
    button: "Scan with WeChat",
    title: "Try Housely in WeChat",
    hint: "Scan with WeChat, or save the image and select it in WeChat Scan.",
    image: "Housely WeChat mini program experience code",
    save: "Save mini program code",
    close: "Close",
    scanActions: ["Scan with WeChat", "Scan to try it", "Scan the WeChat code"],
  } : {
    language: "EN",
    switchLabel: "Switch to English",
    button: "扫码体验",
    title: "微信扫码体验家物小记",
    hint: "打开微信扫一扫。同一部手机可保存小程序码，再从微信相册选取。",
    image: "家物小记微信小程序体验码",
    save: "保存体验码",
    close: "关闭",
    scanActions: ["微信扫码", "扫码体验", "微信扫码体验"],
  };

  function alternatePage() {
    const { pathname, search, hash } = window.location;
    const path = english ? pathname.replace(/^\/en(?=\/|$)/, "") || "/" : "/en" + pathname;
    return path + search + (hash === "#experience" ? "" : hash);
  }

  document.body.insertAdjacentHTML("beforeend", `
    <a id="housely-language" aria-label="${text.switchLabel}" hreflang="${english ? "zh-CN" : "en"}"></a>
    <button id="housely-experience-trigger" type="button" popovertarget="housely-experience"
      aria-controls="housely-experience" aria-expanded="false">
      <img class="housely-scan-icon" src="/assets/housely/scan.svg" alt="" width="29" height="29">
      ${text.button}
    </button>
    <div id="housely-experience" popover="auto" role="dialog"
      aria-labelledby="housely-experience-title" aria-describedby="housely-experience-hint">
      <button type="button" class="housely-popover-close" popovertarget="housely-experience"
        popovertargetaction="hide" aria-label="${text.close}">×</button>
      <h2 id="housely-experience-title">${text.title}</h2>
      <p id="housely-experience-hint">${text.hint}</p>
      <img class="housely-experience-code" src="${code}" width="430" height="430" alt="${text.image}">
      <a class="housely-experience-save" href="${code}" download="housely-wechat-mini-program.jpg">${text.save}</a>
    </div>
  `);

  const language = document.querySelector("#housely-language");
  language.href = alternatePage();
  language.textContent = text.language;
  language.addEventListener("click", (event) => {
    language.href = alternatePage();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.location.assign(language.href);
  });

  const bubble = document.querySelector("#housely-experience");
  const trigger = document.querySelector("#housely-experience-trigger");
  const close = bubble.querySelector(".housely-popover-close");
  const experienceHashes = new Set(["#experience", "#download"]);
  let returnFocus = trigger;

  bubble.addEventListener("toggle", (event) => {
    const open = event.newState === "open";
    trigger.setAttribute("aria-expanded", String(open));
    if (!open && bubble.contains(document.activeElement)) returnFocus.focus({ preventScroll: true });
  });

  document.addEventListener("click", (event) => {
    const anchor = event.target.closest?.("a");
    if (!anchor || anchor === language) return;
    const label = anchor.getAttribute("aria-label") || anchor.innerText.trim();
    if (!experienceHashes.has(anchor.hash) && !text.scanActions.includes(label)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    returnFocus = anchor;
    bubble.showPopover();
    close.focus({ preventScroll: true });
  }, { capture: true });

  trigger.addEventListener("click", () => { returnFocus = trigger; });
  function showFromAddress() {
    if (experienceHashes.has(window.location.hash)) bubble.showPopover();
  }
  window.addEventListener("hashchange", showFromAddress);
  showFromAddress();
})();
