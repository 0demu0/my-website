const stage = document.getElementById("stage");
const normalPage = document.getElementById("normalPage");
const brand = document.getElementById("brand");
const topNav = document.getElementById("topNav");
const navTrigger = document.getElementById("navTrigger");
const navPrompt = document.getElementById("navPrompt");
const hint = document.getElementById("hint");
const backToTopBtn = document.getElementById("backToTopBtn");
const menuFullscreenBtn = document.getElementById("menuFullscreenBtn");

const panels = Array.from(document.querySelectorAll(".panel"));
const n = panels.length;
const texts = panels.map((p) => Array.from(p.querySelectorAll(".text")));

/* ---- Settings ---- */
const TEXT_TO_NEXT = 600;
const TEXT_TO_PIC = 500;
const DELAY = 30;
const TEXT_TIME = 1400;
const PIC_TIME = 1800;
const COOLDOWN = 180;
const NAV_TRIGGER_HEIGHT = 28;

document.documentElement.style.setProperty("--text-time", TEXT_TIME + "ms");
document.documentElement.style.setProperty("--pic-time", PIC_TIME + "ms");

panels.forEach((panel, i) => {
  panel.style.zIndex = n - i;
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function setText(el, state) {
  if (!el) return;
  el.classList.remove("show", "up");
  if (state) {
    el.classList.add(state);
  }
}

/* ---- Fullscreen Toggle Logic ---- */
if (menuFullscreenBtn) {
  menuFullscreenBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  });

  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) {
      menuFullscreenBtn.textContent = "✕ Vollbild beenden";
    } else {
      menuFullscreenBtn.textContent = "⛶ Vollbild";
    }
  });
}

/* ---- Menu Carousel (Photos 5 to 15) ---- */
const menuImages = [
  "assets/5.jpg",
  "assets/6.jpg",
  "assets/7.jpg",
  "assets/8.jpg",
  "assets/9.jpg",
  "assets/10.jpg",
  "assets/11.jpg",
  "assets/12.jpg",
  "assets/13.jpg",
  "assets/14.jpg",
  "assets/15.jpg"
];
let currentMenuIdx = 0;
let menuAnimating = false;

// Preload menu images
menuImages.forEach((src) => {
  const img = new Image();
  img.src = src;
});

const menuCarouselImg = document.getElementById("menuCarouselImg");
const menuPrevBtn = document.getElementById("menuPrevBtn");
const menuNextBtn = document.getElementById("menuNextBtn");
const menuCounter = document.getElementById("menuCounter");

function updateMenuSlide(newIdx, dir = 1) {
  if (!menuCarouselImg || menuAnimating) return;
  menuAnimating = true;

  currentMenuIdx = (newIdx + menuImages.length) % menuImages.length;

  menuCarouselImg.style.transition = "transform 0.24s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.22s ease";
  menuCarouselImg.style.opacity = "0";
  menuCarouselImg.style.transform = `translateX(${dir * -28}px) scale(0.985)`;

  setTimeout(() => {
    menuCarouselImg.src = menuImages[currentMenuIdx];
    menuCarouselImg.alt = `Menü Seite ${currentMenuIdx + 1}`;

    menuCarouselImg.style.transition = "none";
    menuCarouselImg.style.transform = `translateX(${dir * 28}px) scale(0.985)`;
    void menuCarouselImg.offsetWidth;

    menuCarouselImg.style.transition = "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease";
    menuCarouselImg.style.opacity = "1";
    menuCarouselImg.style.transform = "translateX(0) scale(1)";

    setTimeout(() => {
      menuAnimating = false;
    }, 360);
  }, 220);

  if (menuCounter) {
    menuCounter.textContent = `${currentMenuIdx + 1} / ${menuImages.length}`;
  }
}

if (menuPrevBtn) {
  menuPrevBtn.addEventListener("click", () => {
    updateMenuSlide(currentMenuIdx - 1, -1);
  });
}

if (menuNextBtn) {
  menuNextBtn.addEventListener("click", () => {
    updateMenuSlide(currentMenuIdx + 1, 1);
  });
}

/* ---- Menu Photo Fullscreen Mode on Click ---- */
if (menuCarouselImg) {
  menuCarouselImg.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      menuCarouselImg.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable image fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  });
}

/* ---- Number Count Up Animation ---- */
function animateCounter(counter) {
  const target = +counter.getAttribute('data-target');
  let current = 0;
  const duration = 1400;
  const startTime = performance.now();

  function updateCounter(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    const easeProgress = 1 - Math.pow(1 - progress, 3);

    current = Math.floor(easeProgress * target);
    counter.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      counter.textContent = target;
    }
  }

  requestAnimationFrame(updateCounter);
}

const observerOptions = {
  root: null,
  threshold: 0.2
};

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
    }
  });
}, observerOptions);

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('.count-up').forEach(counter => {
    counterObserver.observe(counter);
  });
});

/* ---- Update Brand Visibility & Compactness ---- */
function updateBrandVisibility() {
  if (!brand) return;
  brand.classList.add("show");
  if (p === 0 && t === 0 && !inNormalMode) {
    document.body.classList.remove("brand-compact");
  } else {
    document.body.classList.add("brand-compact");
  }
}

/* ---- Scroll Scale Effect ---- */
const growItems = Array.from(
  document.querySelectorAll(
    ".highlight-item, .story-block, .menu-carousel, .reservation-box, .maps-widget, .info-block"
  )
);

growItems.forEach((el) => el.classList.add("scroll-grow"));

function updateScrollGrow() {
  const viewHeight = window.innerHeight;
  const middleY = viewHeight * 0.5;
  const bottomY = viewHeight;

  growItems.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const itemCenter = rect.top + rect.height * 0.35;

    if (itemCenter <= middleY) {
      el.style.transform = "scale(1)";
      el.style.opacity = "1";
    } else if (itemCenter >= bottomY) {
      el.style.transform = "scale(0.84)";
      el.style.opacity = "0.55";
    } else {
      const progress = 1 - (itemCenter - middleY) / (bottomY - middleY);
      const scale = 0.84 + progress * 0.16;
      const opacity = 0.55 + progress * 0.45;
      el.style.transform = `scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
    }
  });
}

/* ---- Dynamic Opening Hours Checker ---- */
function updateOpeningStatus() {
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  if (!statusDot || !statusText) return;

  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const currentTime = hour * 60 + minute;

  let isOpen = false;
  if (day !== 1) {
    if (currentTime >= 690 && currentTime <= 1320) {
      isOpen = true;
    }
  }

  if (isOpen) {
    statusDot.className = "status-dot open";
    statusText.textContent = "Geöffnet • Schließt um 22:00";
    statusText.style.color = "#66bb6a";
  } else {
    statusDot.className = "status-dot closed";
    statusText.textContent =
      day === 1
        ? "Geschlossen • Öffnet Dienstag um 11:30"
        : "Geschlossen • Öffnet um 11:30";
    statusText.style.color = "var(--fire-red)";
  }
}

updateOpeningStatus();
setInterval(updateOpeningStatus, 60000);

/* ---- Strict Intro Visibility Logic ---- */
function updatePromptsVisibility() {
  const atAbsoluteStart = (p === 0 && t === 0 && !inNormalMode);

  if (navPrompt) {
    if (atAbsoluteStart) {
      navPrompt.classList.add("visible");
    } else {
      navPrompt.classList.remove("visible");
    }
  }
  if (hint) {
    if (atAbsoluteStart) {
      hint.classList.remove("hidden");
      hint.classList.add("visible");
    } else {
      hint.classList.add("hidden");
      hint.classList.remove("visible");
    }
  }
}

function showNav() {
  topNav.classList.add("visible");
  document.body.classList.add("nav-is-visible");
}

function hideNav() {
  topNav.classList.remove("visible");
  document.body.classList.remove("nav-is-visible");
}

navTrigger.addEventListener("pointerenter", showNav);

window.addEventListener("pointermove", (e) => {
  if (e.clientY <= NAV_TRIGGER_HEIGHT) {
    showNav();
  }
});

topNav.addEventListener("pointerenter", showNav);
topNav.addEventListener("pointerleave", () => {
  hideNav();
});
navTrigger.addEventListener("touchstart", showNav, { passive: true });

/* ---- Progress dots setup ---- */
const dotsBox = document.getElementById("dots");
const offsets = [];
let total = 0;

panels.forEach((_, k) => {
  offsets.push(total);
  total += Math.max(1, texts[k].length);
});

for (let i = 0; i < total; i++) {
  dotsBox.appendChild(document.createElement("i"));
}

const dots = Array.from(dotsBox.children);

const lineThumb = document.createElement("i");
lineThumb.className = "line-thumb";
dotsBox.appendChild(lineThumb);

/* ---- State ---- */
let p = 0;
let t = 0;
let busy = false;
let inNormalMode = false;

function updateDots() {
  if (inNormalMode) return;
  dots.forEach((d, i) => {
    d.style.display = "block";
    d.classList.toggle("active", i === offsets[p] + t);
  });
  lineThumb.style.display = "none";
}

function updateScrollLine() {
  if (!inNormalMode) return;
  const maxScroll = normalPage.scrollHeight - normalPage.clientHeight;
  const scrollPercent = maxScroll > 0 ? normalPage.scrollTop / maxScroll : 0;

  const travelRange = 90;
  lineThumb.style.transform = `translateY(${scrollPercent * travelRange}px)`;
}

function isAtStart() {
  return !inNormalMode && p === 0 && t === 0;
}

/* ---- Smooth Eased Scroll Inside Normal Page ---- */
let creamCurrentScroll = 0;
let creamTargetScroll = 0;
let creamAnimId = null;

function smoothScrollNormalPageTo(targetY, duration = 900) {
  if (creamAnimId) {
    cancelAnimationFrame(creamAnimId);
    creamAnimId = null;
  }

  const startY = normalPage.scrollTop;
  const maxScroll = normalPage.scrollHeight - normalPage.clientHeight;
  const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
  const diff = clampedTarget - startY;
  const startTime = performance.now();

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    const nextPos = startY + diff * ease;
    normalPage.scrollTop = nextPos;
    creamCurrentScroll = nextPos;
    creamTargetScroll = nextPos;
    updateScrollLine();
    updateScrollGrow();

    if (progress < 1) {
      creamAnimId = requestAnimationFrame(step);
    } else {
      creamAnimId = null;
    }
  }

  creamAnimId = requestAnimationFrame(step);
}

/* ---- Enter & Exit Normal Scroll Page ---- */
async function enterNormalPage(scrollToSectionId = null) {
  if (busy) return;

  if (inNormalMode) {
    hideNav();
    if (scrollToSectionId) {
      const targetEl = document.getElementById(scrollToSectionId);
      if (targetEl) {
        smoothScrollNormalPageTo(targetEl.offsetTop - 70, 950);
      }
    } else {
      smoothScrollNormalPageTo(0, 950);
    }
    return;
  }

  busy = true;
  updatePromptsVisibility();

  const cur = texts[p][t];
  if (cur && cur.classList.contains("show")) {
    setText(cur, "up");
    await wait(TEXT_TO_PIC);
  }

  let initialScroll = 0;
  if (scrollToSectionId) {
    const targetEl = document.getElementById(scrollToSectionId);
    if (targetEl) {
      initialScroll = Math.max(0, targetEl.offsetTop - 70);
    }
  }

  normalPage.scrollTop = initialScroll;
  creamCurrentScroll = initialScroll;
  creamTargetScroll = initialScroll;
  updateScrollGrow();

  stage.classList.add("above");
  brand.classList.add("dark-ui");
  dotsBox.classList.add("dark-ui");

  hideNav();

  dots.forEach((d) => (d.style.display = "none"));
  lineThumb.style.display = "block";
  dotsBox.classList.add("line-mode");

  normalPage.querySelectorAll('.count-up').forEach(counter => {
    animateCounter(counter);
  });

  await wait(PIC_TIME);

  inNormalMode = true;
  updateScrollLine();
  updateScrollGrow();

  await wait(COOLDOWN);
  busy = false;
}

async function exitNormalPage() {
  if (busy || !inNormalMode) return;
  busy = true;

  stage.classList.remove("above");
  brand.classList.remove("dark-ui");
  dotsBox.classList.remove("dark-ui");

  dotsBox.classList.remove("line-mode");
  lineThumb.style.display = "none";
  inNormalMode = false;
  updateDots();
  updateBrandVisibility();
  updatePromptsVisibility();

  await wait(PIC_TIME);

  const cur = texts[p][t];
  if (cur) {
    await wait(DELAY);
    setText(cur, "show");
    await wait(TEXT_TIME);
  }

  await wait(COOLDOWN);
  busy = false;
}

/* ---- Direct navigation ---- */
async function jumpTo(targetP, targetT) {
  if (busy) return;

  if (
    targetP < 0 ||
    targetP >= n ||
    targetT < 0 ||
    targetT >= texts[targetP].length
  ) {
    return;
  }

  if (!inNormalMode && p === targetP && t === targetT) {
    showNav();
    return;
  }

  busy = true;
  hideNav();

  if (inNormalMode) {
    stage.classList.remove("above");
    brand.classList.remove("dark-ui");
    dotsBox.classList.remove("dark-ui");
    dotsBox.classList.remove("line-mode");
    lineThumb.style.display = "none";
    inNormalMode = false;
  }

  panels.forEach((panel, i) => {
    panel.classList.toggle("above", i < targetP);
  });

  texts.forEach((list) => {
    list.forEach((el) => setText(el, null));
  });

  p = targetP;
  t = targetT;
  updateDots();
  updateBrandVisibility();
  updatePromptsVisibility();

  await wait(PIC_TIME);

  await wait(DELAY);
  setText(texts[p][t], "show");

  await wait(TEXT_TIME);
  await wait(COOLDOWN);

  busy = false;

  if (isAtStart()) {
    showNav();
  }
}

topNav.addEventListener("click", (e) => {
  if (e.target.id === "navMenuBtn") {
    e.preventDefault();
    if (!inNormalMode) {
      p = n - 1;
      t = Math.max(0, texts[p].length - 1);
      panels.forEach((panel, i) => {
        panel.classList.toggle("above", i < p);
      });
    }
    enterNormalPage("menuSection");
    updateBrandVisibility();
    return;
  }

  if (e.target.id === "navNormalBtn") {
    e.preventDefault();
    if (!inNormalMode) {
      p = n - 1;
      t = Math.max(0, texts[p].length - 1);
      panels.forEach((panel, i) => {
        panel.classList.toggle("above", i < p);
      });
    }
    enterNormalPage();
    updateBrandVisibility();
    return;
  }

  const link = e.target.closest("[data-panel][data-text]");
  if (!link) return;

  e.preventDefault();
  jumpTo(Number(link.dataset.panel), Number(link.dataset.text));
});

if (backToTopBtn) {
  backToTopBtn.addEventListener("click", () => {
    jumpTo(0, 0);
  });
}

/* ---- Slide Navigation ---- */
async function go(direction) {
  if (busy) return;

  const list = texts[p];
  const lastText = Math.max(0, list.length - 1);

  let target;

  if (direction === 1) {
    if (t < lastText) {
      target = "text";
    } else if (p < n - 1) {
      target = "picture";
    } else {
      enterNormalPage();
      updateBrandVisibility();
      return;
    }
  } else {
    if (t > 0) {
      target = "text";
    } else if (p > 0) {
      target = "picture";
    }
  }

  if (!target) return;

  busy = true;
  updatePromptsVisibility();

  if (direction === 1) {
    hideNav();
  }

  if (target === "text") {
    const nextT = t + direction;

    if (direction === 1) {
      setText(list[t], "up");
    } else {
      setText(list[t], null);
    }

    await wait(TEXT_TO_NEXT);

    setText(list[nextT], "show");
    t = nextT;
    updateDots();
    updateBrandVisibility();
    updatePromptsVisibility();

    await wait(TEXT_TIME);
  } else {
    const nextP = p + direction;
    const nextList = texts[nextP];
    const cur = list[t];

    if (cur && cur.classList.contains("show")) {
      setText(cur, direction === 1 ? "up" : null);
      await wait(TEXT_TO_PIC);
    }

    if (direction === 1) {
      panels[p].classList.add("above");
    } else {
      panels[nextP].classList.remove("above");
    }

    await wait(PIC_TIME);

    p = nextP;
    t = direction === 1 ? 0 : Math.max(0, nextList.length - 1);
    updateDots();
    updateBrandVisibility();
    updatePromptsVisibility();

    if (nextList[t]) {
      await wait(DELAY);
      setText(nextList[t], "show");
      await wait(TEXT_TIME);
    }
  }

  await wait(COOLDOWN);
  busy = false;

  if (isAtStart()) {
    showNav();
  }
}

/* ---- Inertia Smooth Scrolling for Cream Page ---- */
function runCreamScrollAnimation() {
  const diff = creamTargetScroll - creamCurrentScroll;
  if (Math.abs(diff) < 0.5) {
    creamCurrentScroll = creamTargetScroll;
    normalPage.scrollTop = creamCurrentScroll;
    updateScrollLine();
    updateScrollGrow();
    cancelAnimationFrame(creamAnimId);
    creamAnimId = null;
    return;
  }
  creamCurrentScroll += diff * 0.08;
  normalPage.scrollTop = creamCurrentScroll;
  updateScrollLine();
  updateScrollGrow();
  creamAnimId = requestAnimationFrame(runCreamScrollAnimation);
}

normalPage.addEventListener("scroll", () => {
  if (inNormalMode) {
    updateScrollLine();
    updateScrollGrow();
  }
});

window.addEventListener("resize", () => {
  if (inNormalMode) {
    updateScrollGrow();
  }
});

/* ---- Wheel Handler ---- */
let scrollAccumulator = 0;
let scrollTimeout = null;
const SCROLL_THRESHOLD = 30;

window.addEventListener(
  "wheel",
  (e) => {
    if (inNormalMode) {
      if (e.deltaY < 0 && normalPage.scrollTop <= 0) {
        e.preventDefault();
        exitNormalPage();
        return;
      }

      e.preventDefault();

      if (!creamAnimId) {
        creamCurrentScroll = normalPage.scrollTop;
        creamTargetScroll = creamCurrentScroll;
      }

      creamTargetScroll += e.deltaY * 1.1;

      const maxScroll = normalPage.scrollHeight - normalPage.clientHeight;
      creamTargetScroll = Math.max(0, Math.min(creamTargetScroll, maxScroll));

      if (!creamAnimId) {
        creamAnimId = requestAnimationFrame(runCreamScrollAnimation);
      }
      return;
    }

    e.preventDefault();

    scrollAccumulator += e.deltaY;

    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      scrollAccumulator = 0;
    }, 150);

    if (Math.abs(scrollAccumulator) >= SCROLL_THRESHOLD) {
      const dir = scrollAccumulator > 0 ? 1 : -1;
      scrollAccumulator = 0;
      go(dir);
    }
  },
  { passive: false }
);

/* ---- Keyboard ---- */
window.addEventListener("keydown", (e) => {
  if (inNormalMode) {
    if (["ArrowUp", "PageUp"].includes(e.key) && normalPage.scrollTop <= 0) {
      e.preventDefault();
      exitNormalPage();
    }
    if (e.key === "ArrowLeft") {
      updateMenuSlide(currentMenuIdx - 1, -1);
    }
    if (e.key === "ArrowRight") {
      updateMenuSlide(currentMenuIdx + 1, 1);
    }
    return;
  }

  if (["ArrowDown", "PageDown", " "].includes(e.key)) {
    e.preventDefault();
    go(1);
  }

  if (["ArrowUp", "PageUp"].includes(e.key)) {
    e.preventDefault();
    go(-1);
  }
});

/* ---- Touch ---- */
let touchStartY = 0;

window.addEventListener("touchstart", (e) => {
  touchStartY = e.touches[0].clientY;
});

window.addEventListener(
  "touchmove",
  (e) => {
    if (!inNormalMode) {
      e.preventDefault();
    }
  },
  { passive: false }
);

window.addEventListener("touchend", (e) => {
  const diff = touchStartY - e.changedTouches[0].clientY;

  if (inNormalMode) {
    if (diff < -15 && normalPage.scrollTop <= 0) {
      exitNormalPage();
    }
    return;
  }

  if (Math.abs(diff) < 15) return;
  go(diff > 0 ? 1 : -1);
});

/* ---- Initial setup ---- */
updateDots();
updateScrollGrow();

setTimeout(() => {
  setText(texts[0][0], "show");
  updateBrandVisibility();
  showNav();
  updatePromptsVisibility();
}, 300);
