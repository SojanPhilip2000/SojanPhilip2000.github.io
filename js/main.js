/* Film Strip Scroll — portfolio engine.
   Content lives in js/projects.js; you shouldn't need to edit this file. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 767px)");

  /* ---------- Profile text ---------- */
  document.title = `${PROFILE.name}, ${PROFILE.role}`;
  $$("[data-profile]").forEach(el => {
    const v = PROFILE[el.dataset.profile];
    if (v) el.textContent = v;
  });
  $("#year").textContent = new Date().getFullYear();
  const portrait = $("#portrait");
  portrait.src = PROFILE.portrait;
  portrait.alt = `Portrait of ${PROFILE.name}`;
  $("#bio").innerHTML = (PROFILE.bio || []).map(p => `<p>${esc(p)}</p>`).join("");

  /* ---------- End credits ---------- */
  const links = Object.entries(PROFILE.links || {}).filter(([, url]) => url);
  const credits = [
    ["Written & Directed by", esc(PROFILE.name)],
    PROFILE.email && ["Get in touch", `<a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a>`],
    links.length && ["Find me on", `<span class="credit__links">${links.map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(k)}</a>`).join("")}</span>`],
    PROFILE.cv && ["Résumé", `<a href="${esc(PROFILE.cv)}" download>Download CV</a>`],
    PROFILE.location && ["Based in", esc(PROFILE.location)]
  ].filter(Boolean);
  $("#creditsRoll").innerHTML = credits.map(([role, name]) =>
    `<div class="credit"><span class="credit__role">${role}</span><span class="credit__name">${name}</span></div>`).join("");

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { threshold: 0.3 });
    $$(".credit").forEach(c => io.observe(c));
  } else $$(".credit").forEach(c => c.classList.add("is-in"));

  /* ---------- Frames ---------- */
  const strip = $("#strip");
  strip.innerHTML = PROJECTS.map((p, i) => `
    <li class="frame">
      <button class="frame__btn" type="button" data-index="${i}"
        aria-label="Play ${esc([p.title, p.type, p.year, p.status].filter(Boolean).join(", "))}">
        <span class="frame__num" aria-hidden="true">${pad(i + 1)}</span>
        ${p.status ? `<span class="badge frame__badge">${esc(p.status)}</span>` : ""}
        <span class="frame__media"><img src="${esc(p.still)}" alt="" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></span>
        <span class="frame__cap">
          <span class="frame__title">${esc(p.title)}</span>
          <span class="frame__meta">${esc([p.type, p.year, p.runtime].filter(Boolean).join(" · "))}</span>
        </span>
        <span class="frame__play" aria-hidden="true">▶</span>
      </button>
    </li>`).join("") + `
    <li class="frame frame--tail">
      <div class="frame__tail"><div><strong>End of Reel</strong>Want to make something together?<br><a href="#contact">Let's talk →</a></div></div>
    </li>`;

  // Edge print along the film
  const edgeText = `${PROFILE.name.toUpperCase()} ▸ 35MM ◂ 24FPS ▸ `.repeat(40);
  $$(".film__edge").forEach(e => (e.textContent = edgeText));

  // Hover previews (optional short clips)
  $$(".frame__btn").forEach(btn => {
    const p = PROJECTS[btn.dataset.index];
    if (!p.preview || reducedMotion.matches) return;
    let vid;
    const start = () => {
      if (!vid) {
        vid = Object.assign(document.createElement("video"), { src: p.preview, muted: true, loop: true, playsInline: true, preload: "none" });
        btn.querySelector(".frame__media").append(vid);
      }
      vid.play().catch(() => {});
    };
    const stop = () => vid && vid.pause();
    btn.addEventListener("mouseenter", start);
    btn.addEventListener("focus", start);
    btn.addEventListener("mouseleave", stop);
    btn.addEventListener("blur", stop);
  });

  /* ---------- Reel motion ---------- */
  const reel = $("#reel");
  const viewport = $("#viewport");
  const track = $("#track");
  const hint = $("#reelHint");
  const hudCur = $("#hudCur"), hudBar = $("#hudBar"), hudTc = $("#hudTc");
  $("#hudTotal").textContent = pad(PROJECTS.length);

  let mode = "pin", maxShift = 0, step = 1, current = 0, ticking = false;

  function measure() {
    mode = reducedMotion.matches ? "grid" : mobile.matches ? "swipe" : "pin";
    document.documentElement.dataset.reel = mode;
    hint.innerHTML = mode === "swipe" ? 'Swipe the reel <span aria-hidden="true">→</span>'
                                      : 'Scroll to advance the reel <span aria-hidden="true">→</span>';
    track.style.transform = "";
    const frames = $$(".frame", strip);
    step = frames.length > 1 ? frames[1].offsetLeft - frames[0].offsetLeft : 1;

    if (mode === "pin") {
      maxShift = Math.max(0, track.offsetWidth - viewport.clientWidth);
      reel.style.height = `${window.innerHeight + maxShift}px`;
      const static_ = maxShift === 0; // everything fits: nothing to scroll
      hint.hidden = static_;
      $(".reel__hud").hidden = static_;
      reel.style.height = static_ ? "" : reel.style.height;
    } else {
      reel.style.height = "";
      maxShift = 0;
      hint.hidden = PROJECTS.length < 2;
      $(".reel__hud").hidden = PROJECTS.length < 2;
    }
    update();
  }

  function update() {
    let shift = 0, progress = 0;
    if (mode === "pin") {
      shift = clamp(-reel.getBoundingClientRect().top, 0, maxShift);
      track.style.transform = `translate3d(${-shift}px,0,0)`;
      progress = maxShift ? shift / maxShift : 0;
    } else if (mode === "swipe") {
      shift = viewport.scrollLeft;
      const max = viewport.scrollWidth - viewport.clientWidth;
      progress = max > 0 ? shift / max : 0;
    }
    current = clamp(Math.round(shift / step), 0, PROJECTS.length - 1);
    hudCur.textContent = pad(current + 1);
    hudBar.style.transform = `scaleX(${progress})`;
    // Fake timecode: treat the reel as ~4 minutes of footage
    const totalFrames = Math.round(progress * 240 * 24);
    const ff = totalFrames % 24, s = Math.floor(totalFrames / 24);
    hudTc.textContent = `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(ff)}`;
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }

  function goTo(i) {
    i = clamp(i, 0, PROJECTS.length - 1);
    if (mode === "pin") {
      const reelTop = reel.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: reelTop + Math.min(maxShift, i * step), behavior: "smooth" });
    } else if (mode === "swipe") {
      viewport.scrollTo({ left: i * step, behavior: "smooth" });
    }
    $$(".frame__btn", strip)[i]?.focus({ preventScroll: true });
  }

  function reelInView() {
    const r = reel.getBoundingClientRect();
    return r.top <= window.innerHeight * 0.5 && r.bottom >= window.innerHeight * 0.5;
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  viewport.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", measure);
  reducedMotion.addEventListener?.("change", measure);
  mobile.addEventListener?.("change", measure);
  window.addEventListener("load", measure);

  // Horizontal trackpad swipes also drive the pinned reel
  window.addEventListener("wheel", e => {
    if (mode !== "pin" || !reelInView()) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) window.scrollBy(0, e.deltaX);
  }, { passive: true });

  // Arrow keys step through frames
  document.addEventListener("keydown", e => {
    if (player.open || mode === "grid" || !reelInView()) return;
    if (e.target.closest("input, textarea, [contenteditable]")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(current - 1); }
  });

  // Keep a focused frame visible when tabbing in pinned mode
  strip.addEventListener("focusin", e => {
    const btn = e.target.closest(".frame__btn");
    if (!btn || mode !== "pin") return;
    const i = +btn.dataset.index;
    const reelTop = reel.getBoundingClientRect().top + window.scrollY;
    const target = reelTop + Math.min(maxShift, i * step);
    if (Math.abs(window.scrollY - target) > step / 2) window.scrollTo({ top: target });
  });

  /* ---------- Player ---------- */
  const player = $("#player");
  const screen = $("#playerScreen");
  let opener = null;

  function embedHTML(p, autoplay = true) {
    const url = p.video || "";
    const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    const allow = 'allow="autoplay; fullscreen; picture-in-picture" allowfullscreen';
    if (yt) return `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0${autoplay ? "&autoplay=1" : ""}" title="${esc(p.title)}" ${allow}></iframe>`;
    if (vm) return `<iframe src="https://player.vimeo.com/video/${vm[1]}${autoplay ? "?autoplay=1" : ""}" title="${esc(p.title)}" ${allow}></iframe>`;
    if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) return `<video src="${esc(url)}" controls ${autoplay ? "autoplay" : ""} playsinline poster="${esc(p.still)}"></video>`;
    return `<div class="player__soon" style="background-image:url('${esc(p.still)}')"><span>Coming Soon<small>Trailer in the edit suite</small></span></div>`;
  }

  function openPlayer(i, from) {
    const p = PROJECTS[i];
    opener = from;
    screen.innerHTML = embedHTML(p);
    $("#playerMeta").innerHTML = esc([p.type, p.year, p.runtime].filter(Boolean).join(" · ")) +
      (p.status ? ` <span class="badge">${esc(p.status)}</span>` : "");
    $("#playerTitle").textContent = p.title;
    $("#playerLogline").textContent = p.logline || "";
    $("#playerLaurels").innerHTML = (p.laurels || []).map(l => `<li>${esc(l)}</li>`).join("");
    $("#playerCredits").innerHTML = (p.credits || []).map(([r, n]) => `<dt>${esc(r)}</dt><dd>${esc(n)}</dd>`).join("");
    player.showModal();
    document.body.style.overflow = "hidden";
    $("#playerClose").focus();
  }

  function onClose() {
    screen.innerHTML = ""; // stops playback
    document.body.style.overflow = "";
    opener?.focus({ preventScroll: true });
  }

  strip.addEventListener("click", e => {
    const btn = e.target.closest(".frame__btn");
    if (btn) openPlayer(+btn.dataset.index, btn);
  });
  $("#playerClose").addEventListener("click", () => player.close());
  player.addEventListener("close", onClose);
  player.addEventListener("click", e => { if (e.target === player) player.close(); }); // backdrop click

  // Trap focus inside the dialog (showModal makes the page inert; this keeps Tab cycling)
  player.addEventListener("keydown", e => {
    if (e.key !== "Tab") return;
    const f = $$('button, a[href], iframe, video, [tabindex]:not([tabindex="-1"])', player);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Featured film, embedded on the page ---------- */
  const featured = PROJECTS.find(p => p.featured && p.video);
  const showing = $("#showing");
  if (featured) {
    $("#showingTitle").textContent = featured.title;
    $("#showingMeta").innerHTML = esc([featured.type, featured.year, featured.runtime].filter(Boolean).join(" · ")) +
      (featured.status ? ` <span class="badge">${esc(featured.status)}</span>` : "");
    $("#showingNote").textContent = featured.status
      ? "This is a preview cut. The finished film is still in post-production."
      : (featured.logline || "");
    $("#showingScreen").innerHTML = embedHTML(featured, false);
  } else showing.remove();

  /* ---------- Script + storyboard ---------- */
  const scriptSec = $("#script");
  if (typeof SCRIPT === "undefined" || !SCRIPT) scriptSec.remove();
  else {
    $("#scriptTitle").textContent = `${SCRIPT.film}: The Script`;
    $("#scriptMeta").textContent = [SCRIPT.language, SCRIPT.pages && `${SCRIPT.pages} pages`, SCRIPT.panels?.length && `${SCRIPT.panels.length} storyboard frames`].filter(Boolean).join(" · ");
    $("#scriptLogline").textContent = SCRIPT.logline || "";
    $("#scriptCast").innerHTML = SCRIPT.characters?.length ? `<span>Characters</span> ${esc(SCRIPT.characters.join(" · "))}` : "";
    const read = $("#scriptRead"), dl = $("#scriptDownload"), reader = $("#scriptReader");
    if (SCRIPT.pdf) {
      read.href = SCRIPT.pdf; dl.href = SCRIPT.pdf;
      dl.setAttribute("download", `${SCRIPT.film} - Script.pdf`);
      // Load the PDF only when someone opens the reader
      reader.addEventListener("toggle", () => {
        const f = $("#scriptFrame");
        if (reader.open && !f.src) f.src = SCRIPT.pdf;
      });
    } else { read.remove(); dl.remove(); reader.remove(); }
    $("#storyboard").innerHTML = (SCRIPT.panels || []).map((p, i) => `
      <li class="board">
        <a class="board__img" href="${esc(p.img)}" target="_blank" rel="noopener" aria-label="Open storyboard frame ${i + 1} full size">
          <img src="${esc(p.img)}" alt="${esc(p.title)}: ${esc(p.text)}" loading="lazy" width="800" height="450">
        </a>
        <div class="board__cap">
          <span class="board__num">${pad(i + 1)}</span>
          <span class="board__scene">${esc(p.scene)}</span>
          <h4 class="board__title">${esc(p.title)}</h4>
          <p class="board__text">${esc(p.text)}</p>
        </div>
      </li>`).join("");

    // Sideways carousel: arrows, counter and progress bar
    const board = $("#storyboard");
    const prev = $("#storyPrev"), next = $("#storyNext");
    const count = (SCRIPT.panels || []).length;
    $("#storyTotal").textContent = pad(count);
    const stepW = () => {
      const items = $$(".board", board);
      return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : board.clientWidth;
    };
    const sync = () => {
      const max = board.scrollWidth - board.clientWidth;
      const x = board.scrollLeft;
      const idx = max - x < 4 ? count - 1 : clamp(Math.round(x / stepW()), 0, count - 1);
      $("#storyCur").textContent = pad(idx + 1);
      $("#storyBar").style.transform = `scaleX(${max > 0 ? Math.max(x / max, 1 / count) : 1})`;
      prev.disabled = x < 4;
      next.disabled = max - x < 4;
    };
    const go = dir => board.scrollBy({ left: dir * stepW(), behavior: reducedMotion.matches ? "auto" : "smooth" });
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    board.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
    window.addEventListener("resize", sync);
    // Mouse drag to scroll (touch & trackpads scroll natively)
    let drag = null;
    board.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: board.scrollLeft, moved: false };
    });
    window.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5 && !drag.moved) { drag.moved = true; board.classList.add("is-dragging"); }
      if (drag.moved) board.scrollLeft = drag.left - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!drag) return;
      const moved = drag.moved; drag = null;
      board.classList.remove("is-dragging");
      if (moved) { // snap to nearest frame, and swallow the click that follows a drag
        go(0);
        board.addEventListener("click", ev => ev.preventDefault(), { capture: true, once: true });
      }
    });
    board.addEventListener("dragstart", e => e.preventDefault());
    sync();
  }

  /* ---------- Intro: countdown leader + slate ---------- */
  const intro = $("#intro");
  const SEEN = "sp-intro-seen";
  function runIntro() {
    let seen = false;
    try { seen = sessionStorage.getItem(SEEN); } catch {}
    if (seen || reducedMotion.matches) return;
    try { sessionStorage.setItem(SEEN, "1"); } catch {}

    intro.hidden = false;
    document.body.style.overflow = "hidden";
    const num = $("#leaderNum");
    const timers = [];
    const finish = () => {
      timers.forEach(clearTimeout);
      intro.classList.add("is-done");
      document.body.style.overflow = "";
      window.removeEventListener("keydown", finish);
      setTimeout(() => (intro.hidden = true), 700);
    };
    [[800, () => (num.textContent = "2")],
     [1600, () => (num.textContent = "1")],
     [2400, () => intro.classList.add("is-slate")],
     [3700, finish]].forEach(([t, fn]) => timers.push(setTimeout(fn, t)));
    $("#introSkip").addEventListener("click", finish);
    intro.addEventListener("click", finish);
    window.addEventListener("keydown", finish);
  }

  measure();
  runIntro();
})();
