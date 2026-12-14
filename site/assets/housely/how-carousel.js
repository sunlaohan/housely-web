const interval = 6_000;
const assets = "/assets/housely/";
const steps = [
  { screen: "editor", icon: "photograph" },
  { screen: "draft", icon: "scan" },
  { screen: "category", icon: "wap-nav" },
  { screen: "search", icon: "search-detail" },
];

function stylesheet(filename) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = assets + filename;
  return link;
}

export function mountHowCarousel(host, createPreview, english) {
  const cards = steps.map((step, index) => {
    const section = host.querySelector(`[data-framer-name="Card Step ${index + 1}"]`) ??
      host.querySelector(`[data-framer-name="How Body"] [data-framer-name="Step ${index + 1}"]`);
    const title = section?.querySelector("h3");
    const copy = section?.querySelectorAll('[data-framer-name="Step Text"] p');
    const description = copy?.[copy.length - 1];
    if (!title || !description) return null;
    return {
      ...step,
      title: title.textContent.trim(),
      description: description.textContent.trim(),
    };
  });
  if (cards.some((card) => !card)) return;

  const strings = english ? {
    group: "How it works",
    indicators: "Choose a step",
    pause: "Pause automatic rotation",
    play: "Start automatic rotation",
  } : {
    group: "如何使用",
    indicators: "选择步骤",
    pause: "暂停自动轮播",
    play: "开始自动轮播",
  };

  const carousel = document.createElement("div");
  carousel.className = "how-carousel";
  carousel.setAttribute("role", "region");
  carousel.setAttribute("aria-label", strings.group);
  carousel.innerHTML = `
    <div class="how-cards"></div>
    <p class="how-mobile-summary"></p>
    <div class="how-indicators" role="group">
      <button class="how-toggle" type="button"></button>
    </div>
    <div class="how-visuals"></div>
  `;

  const cardsHost = carousel.querySelector(".how-cards");
  const visualsHost = carousel.querySelector(".how-visuals");
  const indicators = carousel.querySelector(".how-indicators");
  const toggle = carousel.querySelector(".how-toggle");
  const summary = carousel.querySelector(".how-mobile-summary");
  indicators.setAttribute("aria-label", strings.indicators);
  const controls = new AbortController();
  const { signal } = controls;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let selected = 0;
  let paused = motion.matches;
  let visible = false;
  let timer;

  const views = cards.map((card, index) => {
    const id = `how-panel-${index + 1}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "how-card";
    button.setAttribute("aria-controls", id);
    button.innerHTML = `
      <span class="how-card-icon"><img src="${assets}${card.icon}.svg" alt=""></span>
      <span class="how-card-copy">
        <span class="how-card-number" aria-hidden="true">0${index + 1}</span>
        <strong></strong>
        <span class="how-card-description"></span>
      </span>
    `;
    button.querySelector("strong").textContent = card.title;
    button.querySelector(".how-card-description").textContent = card.description;
    button.addEventListener("click", () => select(index), { signal });
    button.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % cards.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index + cards.length - 1) % cards.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = cards.length - 1;
      else return;
      event.preventDefault();
      select(next);
      views[next].button.focus();
    }, { signal });
    cardsHost.append(button);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "how-dot";
    dot.setAttribute("aria-label", card.title);
    dot.setAttribute("aria-controls", id);
    dot.addEventListener("click", () => select(index), { signal });
    toggle.before(dot);

    const visual = document.createElement("div");
    visual.id = id;
    visual.className = "how-visual";
    visual.dataset.screen = card.screen;
    if (card.screen === "category") {
      const sheet = document.createElement("div");
      sheet.className = "how-sheet";
      sheet.append(createPreview(card.screen, true));
      visual.append(sheet);
    } else {
      const phone = document.createElement("div");
      phone.className = "how-phone";
      phone.innerHTML = `<div class="how-status" aria-hidden="true">
        <span>9:41</span><i></i><span class="how-status-icons"><b></b><b></b></span>
      </div>`;
      phone.append(createPreview(card.screen));
      visual.append(phone);
    }
    visualsHost.append(visual);
    return { button, dot, visual };
  });

  function schedule() {
    window.clearTimeout(timer);
    if (visible && !paused && !document.hidden) {
      timer = window.setTimeout(() => select((selected + 1) % cards.length), interval);
    }
  }

  function select(index) {
    selected = index;
    carousel.dataset.step = String(index + 1);
    summary.textContent = cards[index].description;
    for (const [position, view] of views.entries()) {
      const active = position === index;
      view.button.setAttribute("aria-pressed", String(active));
      view.dot.setAttribute("aria-current", active ? "step" : "false");
      view.visual.setAttribute("aria-hidden", String(!active));
    }
    schedule();
  }

  function updatePlayback() {
    const label = paused ? strings.play : strings.pause;
    toggle.dataset.paused = String(paused);
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    schedule();
  }

  toggle.addEventListener("click", () => {
    paused = !paused;
    updatePlayback();
  }, { signal });
  motion.addEventListener("change", (event) => {
    paused = event.matches;
    updatePlayback();
  }, { signal });
  document.addEventListener("visibilitychange", schedule, { signal });

  const shadow = host.attachShadow({ mode: "open" });
  shadow.append(stylesheet("mini-preview.css"), stylesheet("how-carousel.css"), document.createElement("slot"), carousel);
  select(0);
  updatePlayback();

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .25;
    schedule();
  }, { threshold: .25 });
  observer.observe(carousel);

  return () => {
    controls.abort();
    observer.disconnect();
    window.clearTimeout(timer);
  };
}
