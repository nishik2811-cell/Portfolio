// ---------------------------------------------------------------------------
// Content rendering, reads PORTFOLIO_DATA (data.js) into the DOM.
// ---------------------------------------------------------------------------

function renderEducation() {
  const root = document.getElementById("educationList");
  root.innerHTML = PORTFOLIO_DATA.education
    .map(
      (e, i) => `
      <div class="education__item reveal" style="--stagger-index: ${i}">
        <span class="education__period">${e.period}</span>
        <div class="education__body">
          <h3 class="education__institution">${e.institution}</h3>
          <p class="education__degree">${e.degree}</p>
          <span class="education__score">${e.score}</span>
        </div>
      </div>`
    )
    .join("");
}

function renderStack() {
  const root = document.getElementById("stackList");
  root.innerHTML = PORTFOLIO_DATA.techStack
    .map(
      (group, i) => `
      <div class="stack__group reveal" style="--stagger-index: ${i}">
          <span class="stack__index" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        <span class="stack__category">${group.category}</span>
        <ul class="stack__items">
          ${group.items
            .map(
              (item) => `
            <li>
              <span class="stack__item" tabindex="0">
                ${item.name}<span class="stack__note">${item.note}</span>
              </span>
            </li>`
            )
            .join("")}
        </ul>
      </div>`
    )
    .join("");
}

function notes(p) {
  const contribution = [p.myPart, p.aiDirection].filter(Boolean).map(text => `<p>${text}</p>`).join("");
  if (!contribution && !p.security) return "";
  return `<dl class="project__notes">
    ${contribution ? `<dt>My contribution</dt><dd>${contribution}</dd>` : ""}
    ${p.security ? `<dt>Security</dt><dd>${p.security}</dd>` : ""}
  </dl>`;
}

function renderProjects() {
  const root = document.getElementById("projectsList");
  const dialog = document.getElementById("projectDialog");
  const detail = document.getElementById("projectDetail");
  const prev = document.getElementById("projectsPrev");
  const next = document.getElementById("projectsNext");
  const projects = PORTFOLIO_DATA.projects;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const projectNumber = i => String(i + 1).padStart(2, "0");
  function cardMarkup(p, i, copy) {
    const tag = copy ? "div" : "button";
    // The small inset photo previews the first photo of the detail view.
    const preview = (p.detailPhotos?.[0] || p.gallery?.[0])?.image;
    const attributes = copy ? 'aria-hidden="true"' : `type="button" aria-haspopup="dialog" aria-label="View project ${projectNumber(i)}, ${p.name}"`;
    return `<${tag} class="project" data-project="${i}" ${attributes}>
      <span class="project__card">
        <span class="project__art">
          ${p.image ? `<img src="${p.image}" draggable="false" alt="" loading="lazy" />` : ""}
          ${preview ? `<img class="project__preview" src="${preview}" draggable="false" alt="" loading="lazy" />` : ""}
          <span class="project__open" aria-hidden="true">↗</span>
        </span>
        <span class="project__number" aria-hidden="true">${projectNumber(i)}</span>
        <span class="project__name">${p.name}</span>
        <span class="project__stack">${p.tech.slice(0, 2).join(" · ")}</span>
      </span>
    </${tag}>`;
  }
  // Only the middle set participates in keyboard and screen-reader navigation.
  root.innerHTML = [true, false, true].map(copy => projects.map((p, i) => cardMarkup(p, i, copy)).join("")).join("");
  const cards = root.querySelectorAll("button.project");
  if (!cards.length) return;
  const slider = document.getElementById("projectPosition");
  const ticks = document.getElementById("projectTicks");
  slider.max = cards.length - 1;
  slider.disabled = cards.length < 2;
  ticks.innerHTML = projects.map((_, i) => `<span>${projectNumber(i)}</span>`).join("");

  let activeTick;
  function syncPosition(x) {
    const position = Math.round(x / band * cards.length * 100) / 100;
    const offset = (position % cards.length + cards.length) % cards.length;
    slider.value = Math.min(offset, cards.length - 1);
    const index = Math.round(slider.valueAsNumber);
    if (activeTick === ticks.children[index]) return;
    activeTick?.removeAttribute("data-current");
    activeTick = ticks.children[index];
    activeTick.setAttribute("data-current", "");
    slider.setAttribute("aria-valuetext", `${index + 1} of ${cards.length}, ${projects[index].name}`);
  }
  function seek(value) {
    if (!band) return;
    root.scrollTo({ left: band + value * band / cards.length, behavior: "instant" });
    syncPosition(root.scrollLeft);
  }
  slider.addEventListener("input", () => seek(slider.valueAsNumber));
  slider.addEventListener("keydown", event => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    seek(Math.max(0, Math.min(cards.length - 1, Math.round(slider.valueAsNumber) + step)));
  });
  let band = 0;
  let lastX = 0;
  let lastTime = 0;
  let settle;
  function measure() {
    const newBand = cards[0].offsetLeft - root.firstElementChild.offsetLeft;
    if (!newBand || newBand === band) return;
    const index = band ? root.scrollLeft / band - 1 : 0;
    band = newBand;
    lastX = band * (1 + index);
    root.scrollTo({ left: lastX, behavior: "instant" });
    syncPosition(root.scrollLeft);
  }
  measure();
  new ResizeObserver(measure).observe(root);
  // Phones: jumping the scroll position mid-swipe kills the fling and
  // stutters, so on touch screens the loop only wraps once the swipe has
  // settled (or right at the very ends), and the speed tilt is off, since a
  // fling made the cards wobble.
  const touchScreen = window.matchMedia("(pointer: coarse)");
  let wrapLater;
  function wrap() {
    const x = root.scrollLeft;
    if (x >= band / 2 && x <= band * 1.5) return x;
    const wrapped = x + (x < band ? band : -band);
    root.scrollTo({ left: wrapped, behavior: "instant" });
    return wrapped;
  }
  root.addEventListener("scroll", () => {
    if (!band) return;
    let x = root.scrollLeft;
    const now = performance.now();
    const speed = (x - lastX) / Math.max(16, now - lastTime);
    if (touchScreen.matches) {
      clearTimeout(wrapLater);
      const atEnd = x < 40 || x > root.scrollWidth - root.clientWidth - 40;
      if (atEnd) x = wrap();
      else wrapLater = setTimeout(() => { lastX = wrap(); syncPosition(lastX); }, 160);
    } else {
      x = wrap();
    }
    if (!reducedMotion.matches && !touchScreen.matches) {
      root.style.setProperty("--lean", Math.max(-7, Math.min(7, -speed * 5)) + "deg");
      clearTimeout(settle);
      settle = setTimeout(() => root.style.removeProperty("--lean"), 90);
    }
    syncPosition(x);
    lastX = x;
    lastTime = now;
  }, { passive: true });
  function advance(direction) {
    root.scrollBy({ left: direction * band / projects.length, behavior: reducedMotion.matches ? "instant" : "smooth" });
  }
  prev.onclick = () => advance(-1);
  next.onclick = () => advance(1);

  let drag = null;
  let dragged = false;
  root.addEventListener("pointerdown", event => {
    dragged = false;
    if (event.pointerType !== "mouse") root.classList.remove("has-mouse-hover");
    if (event.pointerType === "mouse" && event.button === 0) drag = { x: event.clientX };
  });
  root.addEventListener("pointermove", event => {
    if (!drag) {
      const card = event.target.closest("[data-project]");
      if (event.pointerType === "mouse" && card && !reducedMotion.matches) {
        root.classList.add("has-mouse-hover");
        const rect = card.getBoundingClientRect();
        const fraction = (event.clientX - rect.left) / rect.width;
        card.style.setProperty("--hover-tilt", (fraction - .5) * 8 + "deg");
      }
      return;
    }
    const distance = drag.x - event.clientX;
    if (!dragged && Math.abs(distance) < 5) return;
    dragged = true;
    root.classList.add("is-dragging");
    root.setPointerCapture(event.pointerId);
    root.scrollBy({ left: distance, behavior: "instant" });
    drag.x = event.clientX;
  });
  root.addEventListener("pointerleave", () => {
    root.classList.remove("has-mouse-hover");
    if (!dragged) drag = null;
  });
  function endDrag() {
    drag = null;
    root.classList.remove("is-dragging");
  }
  root.addEventListener("pointerup", endDrag);
  root.addEventListener("pointercancel", endDrag);

  let opener;
  let motion = [];
  let closing = false;
  function finishClose() {
    dialog.close();
    for (const animation of motion) animation.cancel();
    motion = [];
    closing = false;
    opener?.focus({ preventScroll: true });
  }
  function dismiss(event) {
    event.preventDefault();
    if (closing) return;
    if (reducedMotion.matches || !motion.length) { finishClose(); return; }
    closing = true;
    for (const animation of motion) animation.reverse();
    motion[0].finished.then(finishClose, () => {});
  }
  dialog.querySelector("form").addEventListener("submit", dismiss);
  dialog.addEventListener("cancel", dismiss);

  const viewer = document.getElementById("projectPhoto");
  const fullPhoto = viewer.querySelector("img");
  const caption = document.getElementById("photoCaption");
  const sizeButton = document.getElementById("photoSize");
  function setPhotoSize(actual) {
    viewer.classList.toggle("is-actual-size", actual);
    sizeButton.textContent = actual ? "Fit to screen" : "Actual size";
  }
  sizeButton.addEventListener("click", () => setPhotoSize(!viewer.classList.contains("is-actual-size")));
  let photoButton;
  detail.addEventListener("click", event => {
    const button = event.target.closest(".project-dialog__photo");
    if (!button || closing) return;
    photoButton = button;
    const thumbnail = button.querySelector("img");
    fullPhoto.src = thumbnail.currentSrc || thumbnail.src;
    viewer.classList.toggle("is-sprite", button.classList.contains("is-sprite"));
    caption.textContent = thumbnail.alt;
    setPhotoSize(false);
    viewer.showModal();
  });
  viewer.addEventListener("click", event => {
    if (event.target === viewer || event.target.matches(".photo-viewer__stage")) viewer.close();
  });
  viewer.addEventListener("close", () => photoButton?.focus({ preventScroll: true }));

  // A short write-up next to three tall screenshots leaves a gap, so drop
  // photos that would start below the end of the text, from the end but
  // skipping any marked keep (and always the first). Only when they sit
  // side by side.
  const sideBySide = window.matchMedia("(min-width: 780px)");
  async function fitPhotos() {
    const media = detail.querySelector(".project-dialog__media");
    const copy = detail.querySelector(".project-dialog__copy");
    if (!sideBySide.matches || !media || !copy) return;
    await Promise.all([...media.querySelectorAll("img")].map(img => img.decode().catch(() => {})));
    const textEnd = copy.getBoundingClientRect().bottom;
    while (media.children.length > 1 && media.lastElementChild.getBoundingClientRect().top >= textEnd) {
      const removable = [...media.children].slice(1).filter(figure => !figure.hasAttribute("data-keep")).pop();
      if (!removable) break;
      removable.remove();
    }
  }

  root.addEventListener("click", (event) => {
    const card = event.target.closest("[data-project]");
    if (!card || (dragged && event.detail)) return;
    opener = cards[Number(card.dataset.project)];
    const p = projects[Number(card.dataset.project)];
    const links = [[p.github, "GitHub"], [p.demo, p.demoLabel || "Live site"], [p.download?.url, p.download?.label], [p.androidApk, "Download for Android"]];
    detail.innerHTML = `
      <div class="project-dialog__media" aria-label="Project screenshots">
        ${(p.detailPhotos || [{ image: p.image, caption: p.name + " overview" }, ...(p.gallery || [])]).filter(photo => photo.image).map(photo =>
          `<figure${photo.keep ? " data-keep" : ""}>
            <button type="button" class="project-dialog__photo${photo.sprite ? " is-sprite" : ""}" aria-haspopup="dialog" aria-label="Enlarge ${photo.caption}">
              <img src="${photo.image}" alt="${photo.caption}" /><span aria-hidden="true">⛶</span>
            </button>
            <figcaption>${photo.caption}</figcaption>
          </figure>`).join("")}
      </div>
      <div class="project-dialog__copy">
        <span class="project-dialog__number" aria-hidden="true">${projectNumber(Number(card.dataset.project))}</span>
        <h3 id="projectTitle">${p.name}</h3>
        <p>${p.description}</p>
        ${p.stats?.length ? `<dl class="project-dialog__stats">${p.stats.map(([value, label]) =>
          `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>` : ""}
        <div class="project-dialog__links">${links.filter(([url]) => url).map(([url, label]) =>
          `<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join("")}</div>
        ${notes(p)}
        <ul class="project__tech">${p.tech.map((t) => `<li>${t}</li>`).join("")}</ul>
      </div>`;
    dialog.style.setProperty("--project-color", getComputedStyle(card).getPropertyValue("--project-color"));
    dialog.showModal();
    dialog.scrollTop = 0;
    fitPhotos();
    if (!reducedMotion.matches) {
      const timing = { duration: 620, easing: "cubic-bezier(.55,.05,.25,1)", fill: "both" };
      const wipe = dialog.animate([
        { clipPath: "circle(0 at 6% 7%)" },
        { clipPath: "circle(150vmax at 6% 7%)" }
      ], timing);
      const panels = [...detail.children].map((element, i) => element.animate([
        { opacity: 0, transform: "translateY(18px)" },
        { opacity: 0, transform: "translateY(18px)", offset: i === 0 ? .26 : .47 },
        { opacity: 1, transform: "translateY(0)" }
      ], timing));
      motion = [wipe, ...panels];
    }
  });

}

function renderCurrent() {
  const root = document.getElementById("currentList");
  root.innerHTML = PORTFOLIO_DATA.currentlyWorking
    .map((c, i) => {
      const tag = c.github ? "a" : "div";
      const linkAttrs = c.github ? ` href="${c.github}" target="_blank" rel="noopener"` : "";
      return `
      <${tag} class="current__item reveal" style="--stagger-index: ${i}"${linkAttrs}>
        ${c.image ? `<img class="current__image" src="${c.image}" alt="${c.title} screenshot" loading="lazy" />` : ""}
        <div class="current__item-head">
          <span class="current__number">${c.number}</span>
          <span class="current__status">${c.status}</span>
        </div>
        <h3 class="current__title">${c.title}</h3>
        <span class="current__category">${c.category}</span>
        <p class="current__desc">${c.description}</p>
        ${notes(c)}
        ${
          c.tech && c.tech.length
            ? `<ul class="project__tech">${c.tech.map((t) => `<li>${t}</li>`).join("")}</ul>`
            : ""
        }
      </${tag}>`;
    })
    .join("");
}

function renderExperience() {
  const root = document.getElementById("experienceList");
  root.innerHTML = PORTFOLIO_DATA.experience
    .map((e, i) => {
      const tag = e.url ? "a" : "div";
      const linkAttrs = e.url ? ` href="${e.url}" target="_blank" rel="noopener"` : "";
      return `
      <${tag} class="experience__item reveal" style="--stagger-index: ${i}"${linkAttrs}>
        <span class="experience__period">${e.period}</span>
        <div class="experience__body${e.image ? ` experience__body--media${e.imageWide ? " experience__body--wide" : ""}` : ""}">
          <h3 class="experience__role">${e.role}</h3>
          <p class="experience__desc">${e.description}</p>
          ${e.image ? `<img class="experience__image" src="${e.image}" alt="${e.imageAlt}" width="1080" height="720" loading="lazy" />` : ""}
        </div>
        <span class="experience__org">${e.org}</span>
      </${tag}>`;
    })
    .join("");
}

function renderContact() {
  const root = document.getElementById("contactLinks");
  const { email, github, linkedin } = PORTFOLIO_DATA.contact;
  root.innerHTML = `
    <a href="mailto:${email}">${email}</a>
    <a href="${github}" target="_blank" rel="noopener">GitHub</a>
    <a href="${linkedin}" target="_blank" rel="noopener">LinkedIn</a>
  `;

  const emailBtn = document.getElementById("contactEmailBtn");
  if (emailBtn) emailBtn.href = `mailto:${email}`;
}

// "Copy profile for AI": puts llms.txt (the whole profile as plain text) on
// the clipboard. Fetched up front so the copy happens inside the click itself,
// which Safari requires; if copying fails, the text opens in a new tab.
const profileText = fetch("llms.txt").then((r) => (r.ok ? r.text() : null)).catch(() => null);
let profileCache = null;
profileText.then((t) => (profileCache = t));
document.querySelectorAll("[data-copy-profile]").forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(profileCache ?? (await profileText));
      // Hold the button's width so the buttons beside it don't shift.
      btn.style.minWidth = `${btn.offsetWidth}px`;
      btn.textContent = "Copied ✓";
      setTimeout(() => (btn.textContent = label), 2500);
    } catch {
      window.open("llms.txt", "_blank", "noopener");
    }
  });
});

renderEducation();
renderStack();
renderProjects();
renderCurrent();
renderExperience();
renderContact();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------------------
// Cinematic section depth, scale/translate/opacity driven by scroll
// position, for browsers that don't yet support the native CSS
// `animation-timeline: view()` (see .section / .interlude in styles.css,
// which handles this with zero JS wherever it's supported). Only runs at
// all when that native path is unavailable, and never when reduced motion
// is requested. No blur: it read as a rendering glitch rather than depth,
// so scale/position/opacity carry the whole effect (matches the CSS path).
// ---------------------------------------------------------------------------

(function initSectionDepthFallback() {
  if (window.CSS && CSS.supports && CSS.supports("(animation-timeline: view()) and (animation-range: entry 15% entry 95%)")) return;
  if (prefersReducedMotion) return;

  const targets = document.querySelectorAll(".section, .interlude");
  if (!targets.length) return;

  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight;

    targets.forEach((el) => {
      const strong = el.classList.contains("interlude");
      const isContact = el.classList.contains("contact");
      // These sections share the document's offset parent. Layout coordinates
      // stay stable while the previous frame's transform changes visual bounds.
      const top = el.offsetTop - window.scrollY;
      const height = el.offsetHeight;
      const crossing = Math.min(vh, height);
      const inset = strong ? 0 : crossing * 0.15;
      const ramp = strong ? (vh + height) * 0.4 : crossing * 0.8;
      const enter = Math.min(1, Math.max(0, (vh - top - inset) / ramp));
      const leave = isContact ? 1 : Math.min(1, Math.max(0, (top + height - inset) / ramp));
      const progress = Math.min(enter, leave);
      const sign = enter < leave ? 1 : -1; // still entering vs. leaving

      const minScale = strong ? 0.65 : 0.68;
      const minOpacity = strong ? 0.15 : 0.28;
      const maxShift = strong ? 8 : 6;

      const scale = minScale + progress * (1 - minScale);
      const opacity = minOpacity + progress * (1 - minOpacity);
      const shift = (1 - progress) * maxShift * sign;

      // Pivot on the edge that's on screen (see the keyframes in styles.css).
      el.style.transformOrigin =
        sign > 0 ? "50% min(50%, 50vh)" : "50% max(50%, calc(100% - 50vh))";
      el.style.transform = `scale(${scale.toFixed(3)}) translateY(${shift.toFixed(2)}vh)`;
      el.style.opacity = opacity.toFixed(3);
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
})();

// ---------------------------------------------------------------------------
// Navigation, solid background on scroll, active-section indicator, mobile
// menu toggle.
// ---------------------------------------------------------------------------

const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navMobile = document.getElementById("navMobile");

function updateNavSolidity() {
  nav.classList.toggle("is-solid", window.scrollY > 40);
}
updateNavSolidity();
window.addEventListener("scroll", updateNavSolidity, { passive: true });

function closeMobileNav() {
  navMobile.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
}

navToggle.addEventListener("click", () => {
  const isOpen = navMobile.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

navMobile.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", closeMobileNav)
);

// Section-driven state, one IntersectionObserver doing two jobs:
//   1. Highlight the nav link for whichever section is centered in the
//      viewport.
//   2. Set body[data-scene="..."] so CSS (see styles.css) can smoothly
//      adjust the shared video's overlay opacity/brightness per section.
// Both are event-driven, not scroll listeners, nothing runs between
// section crossings, which is the main reason this replaced the old
// scroll-scrubbed version: there is no per-scroll-pixel work left at all.
const desktopNavLinks = document.querySelectorAll(".nav__links a");
const sceneForSection = {
  home: "hero",
  about: "about",
  education: "education",
  interlude: "interlude",
  stack: "stack",
  projects: "projects",
  current: "current",
  experience: "experience",
  contact: "contact",
};

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      document.body.dataset.scene = sceneForSection[id] || "";
      desktopNavLinks.forEach((a) => {
        a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
      });
    });
  },
  { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
);
Object.keys(sceneForSection).forEach((id) => {
  const el = document.getElementById(id);
  if (el) sectionObserver.observe(el);
});

// ---------------------------------------------------------------------------
// Reveal-on-scroll, one subtle fade/slide-in per element, first time only.
// Also covers the section-label accent lines (.reveal-line draws its width
// instead of fading; see styles.css) via the same observer/class toggle.
// ---------------------------------------------------------------------------

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
);

document
  .querySelectorAll(".reveal, .reveal-line, .word-reveal")
  .forEach((el) => revealObserver.observe(el));

// ---------------------------------------------------------------------------
// Atmosphere, a handful of CSS-only twinkling stars, plus a few larger
// slow-drifting "motes" of light. Generated once here, then left entirely to
// CSS keyframes/transitions; no per-frame JS cost.
// ---------------------------------------------------------------------------

(function initStars() {
  const container = document.getElementById("stars");
  if (!container) return;
  const count = window.innerWidth < 640 ? 26 : 55;
  for (let i = 0; i < count; i++) {
    const isMote = i % 6 === 0;
    const star = document.createElement("span");
    star.className = isMote ? "star star--mote" : "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDelay = `${(Math.random() * 6).toFixed(2)}s`;
    star.style.animationDuration = `${(isMote ? 10 + Math.random() * 6 : 5 + Math.random() * 4).toFixed(2)}s`;
    if (!isMote) {
      const size = (1.5 + Math.random() * 1.8).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
    }
    container.appendChild(star);
  }
})();

// ---------------------------------------------------------------------------
// Fine-pointer-only interactive layer: custom cursor, pointer-reactive
// background light, magnetic buttons, and per-card cursor-follow light on
// project cards. Nothing here is created on touch devices, matchMedia
// gates the whole block, so touch pays zero cost for it.
// ---------------------------------------------------------------------------

if (window.matchMedia("(pointer: fine)").matches) {
  const core = document.createElement("div");
  core.className = "cursor-core";
  const aura = document.createElement("div");
  aura.className = "cursor-aura";
  aura.innerHTML = '<span class="cursor-aura__label">View</span>';
  const spark = document.createElement("div");
  spark.className = "cursor-spark";
  document.body.append(core, aura, spark);
  document.documentElement.classList.add("has-custom-cursor");

  const bgLight = document.getElementById("bgLight");
  const starsLayer = document.getElementById("stars");
  if (bgLight) bgLight.classList.add("is-active");

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let coreX = targetX;
  let coreY = targetY;
  let auraX = targetX;
  let auraY = targetY;
  let sparkX = targetX;
  let sparkY = targetY;
  let cursorTicking = false;

  function renderCursor() {
    if (prefersReducedMotion) {
      coreX = targetX;
      coreY = targetY;
      auraX = targetX;
      auraY = targetY;
      sparkX = targetX;
      sparkY = targetY;
    } else {
      // Core tracks tightly; the aura settles in a beat behind it; the
      // spark lags furthest, three fixed elements, no per-frame allocation,
      // reading as a small trailing afterimage rather than a rigid dot.
      coreX += (targetX - coreX) * 0.55;
      coreY += (targetY - coreY) * 0.55;
      auraX += (targetX - auraX) * 0.18;
      auraY += (targetY - auraY) * 0.18;
      sparkX += (targetX - sparkX) * 0.09;
      sparkY += (targetY - sparkY) * 0.09;
    }

    core.style.transform = `translate3d(${coreX}px, ${coreY}px, 0) translate(-50%, -50%)`;
    aura.style.transform = `translate3d(${auraX}px, ${auraY}px, 0) translate(-50%, -50%)`;
    spark.style.transform = `translate3d(${sparkX}px, ${sparkY}px, 0) translate(-50%, -50%)`;
    document.documentElement.style.setProperty("--mx", `${targetX}px`);
    document.documentElement.style.setProperty("--my", `${targetY}px`);

    if (starsLayer && !prefersReducedMotion) {
      const dx = (targetX / window.innerWidth - 0.5) * 10;
      const dy = (targetY / window.innerHeight - 0.5) * 10;
      starsLayer.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    const settled =
      Math.abs(targetX - coreX) < 0.1 &&
      Math.abs(targetY - coreY) < 0.1 &&
      Math.abs(targetX - auraX) < 0.1 &&
      Math.abs(targetY - auraY) < 0.1 &&
      Math.abs(targetX - sparkX) < 0.1 &&
      Math.abs(targetY - sparkY) < 0.1;

    if (!settled) {
      requestAnimationFrame(renderCursor);
    } else {
      cursorTicking = false;
    }
  }
  renderCursor();

  window.addEventListener(
    "pointermove",
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!cursorTicking) {
        cursorTicking = true;
        requestAnimationFrame(renderCursor);
      }
    },
    { passive: true }
  );

  // Hover state is fully recomputed from whatever's under the cursor right
  // now, rather than toggled on/off across separate mouseover/mouseout
  // listeners, that avoids needing e.relatedTarget containment checks,
  // and (via the scroll listener below) also covers the case a mouseover
  // event can't: scrolling the page under a stationary cursor, which
  // changes what's underneath without firing any mouse event at all and
  // previously left the "View" bubble stuck on from whatever was last
  // actually hovered.
  const auraLabel = aura.querySelector(".cursor-aura__label");
  function syncHoverState(target) {
    if (!(target instanceof Element)) target = null;
    const isProject = !!(target && target.closest(".project"));
    // cat.js marks this: the cat sits behind the page, so the element under
    // the cursor is never the cat itself.
    const isCat = !isProject && document.documentElement.classList.contains("is-over-cat");
    const isInteractive =
      isProject || isCat || !!(target && target.closest("a, button, .stack__item, .about__tag"));
    auraLabel.textContent = isCat ? "Pet" : "View";
    aura.classList.toggle("is-cat", isCat);
    aura.classList.toggle("is-project", isProject);
    aura.classList.toggle("is-hovering", isInteractive);
    core.classList.toggle("is-hovering", isInteractive);
  }

  document.addEventListener("mouseover", (e) => syncHoverState(e.target));
  window.addEventListener("cathover", () => syncHoverState(document.elementFromPoint(targetX, targetY)));
  window.addEventListener(
    "scroll",
    () => syncHoverState(document.elementFromPoint(targetX, targetY)),
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    core.style.opacity = "0";
    aura.style.opacity = "0";
    spark.style.opacity = "0";
  });
  document.addEventListener("mouseenter", () => {
    core.style.opacity = "1";
    aura.style.opacity = "1";
    spark.style.opacity = "1";
  });

  // Buttons: a small magnetic pull toward the pointer, plus a local light
  // (--mx/--my, consumed by .btn::before) that follows the cursor within
  // the button's own bounds.
  document.querySelectorAll(".btn").forEach((btn) => {
    let rect = null;
    btn.addEventListener("mousemove", (e) => {
      rect = rect || btn.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty("--mx", `${x}%`);
      btn.style.setProperty("--my", `${y}%`);

      if (prefersReducedMotion) return;
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      const pull = 0.2;
      const maxPull = 5;
      const x2 = Math.max(-maxPull, Math.min(maxPull, relX * pull));
      const y2 = Math.max(-maxPull, Math.min(maxPull, relY * pull));
      btn.style.transform = `translate(${x2}px, ${y2}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      rect = null;
      btn.style.transform = "";
    });
  });


}
