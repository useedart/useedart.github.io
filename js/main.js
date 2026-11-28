/* ============================================================
   USEED Portfolio — interactions
   ============================================================ */
(function () {
  "use strict";

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const isRTL = () => document.documentElement.dir === "rtl";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth = reduceMotion ? "auto" : "smooth";

  /* ---------- Scroll lock ---------- */
  let locks = 0;
  function lockScroll() {
    locks += 1;
    if (locks === 1) {
      const sb = window.innerWidth - document.documentElement.clientWidth;
      if (sb > 0) document.body.style.paddingInlineEnd = sb + "px";
      document.body.style.overflow = "hidden";
    }
  }
  function unlockScroll() {
    locks = Math.max(0, locks - 1);
    if (!locks) {
      document.body.style.overflow = "";
      document.body.style.paddingInlineEnd = "";
    }
  }

  /* ---------- Focus management for dialogs ---------- */
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),video[controls],[tabindex]:not([tabindex="-1"])';
  let openDialog = null;
  let lastFocused = null;

  function trapOpen(el) {
    lastFocused = document.activeElement;
    openDialog = el;
    const first = el.querySelector(FOCUSABLE);
    if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) {} }, 40);
  }
  function trapClose(el) {
    if (openDialog === el) openDialog = null;
    if (lastFocused && lastFocused.focus) {
      try { lastFocused.focus({ preventScroll: true }); } catch (e) {}
    }
    lastFocused = null;
  }
  document.addEventListener("keydown", e => {
    if (e.key !== "Tab" || !openDialog) return;
    const items = Array.from(openDialog.querySelectorAll(FOCUSABLE)).filter(n => n.offsetParent !== null || n === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Header / nav ---------- */
  const header = $("#siteHeader");
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");
  const menuLinks = $$("#mobileMenu a");
  const navLinks = $$(".nav-menu .nav-link");
  const sections = $$("main section[id]");
  const navMap = {};
  navLinks.forEach(a => { navMap[a.getAttribute("href").slice(1)] = a; });

  let navTicking = false;
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);

    const y = window.scrollY + 140;
    let current = null;
    sections.forEach(s => {
      if (s.offsetTop <= y) current = s;
    });
    if (current && navMap[current.id]) {
      navLinks.forEach(l => l.classList.remove("active"));
      navMap[current.id].classList.add("active");
    }
    navTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!navTicking) {
      navTicking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  function closeMenu() {
    if (!mobileMenu || !mobileMenu.classList.contains("open")) return;
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
    trapClose(mobileMenu);
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    unlockScroll();
  }
  function openMenu() {
    if (!mobileMenu || !burger) return;
    mobileMenu.classList.add("open");
    mobileMenu.setAttribute("aria-hidden", "false");
    trapOpen(mobileMenu);
    burger.classList.add("open");
    burger.setAttribute("aria-expanded", "true");
    lockScroll();
  }
  if (burger) {
    burger.addEventListener("click", () => {
      mobileMenu.classList.contains("open") ? closeMenu() : openMenu();
    });
  }
  menuLinks.forEach(a => a.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => { if (window.innerWidth > 999) closeMenu(); });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("in"));
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = $$(".faq-item");
  faqItems.forEach(item => {
    const btn = $(".faq-btn", item);
    if (!btn) return;
    btn.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");
      faqItems.forEach(other => {
        other.classList.remove("open");
        const b = $(".faq-btn", other);
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- YouTube modal ---------- */
  const vmodal = $("#vmodal");
  const vmodalFrame = $("#vmodalFrame");
  const vmodalClose = $("#vmodalClose");
  const vmodalBackdrop = $("#vmodalBackdrop");

  function openVideo(id) {
    if (!vmodal || !vmodalFrame || !id) return;
    vmodalFrame.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&rel=0" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    vmodal.classList.add("open");
    vmodal.setAttribute("aria-hidden", "false");
    trapOpen(vmodal);
    lockScroll();
  }
  function closeVideo() {
    if (!vmodal || !vmodal.classList.contains("open")) return;
    vmodal.classList.remove("open");
    vmodal.setAttribute("aria-hidden", "true");
    trapClose(vmodal);
    vmodalFrame.innerHTML = "";
    unlockScroll();
  }

  $$("[data-video]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      openVideo(el.dataset.video);
    });
  });
  if (vmodalClose) vmodalClose.addEventListener("click", closeVideo);
  if (vmodalBackdrop) vmodalBackdrop.addEventListener("click", closeVideo);

  /* ---------- TikTok reels: lazy posters + vertical modal ---------- */
  const vmodalBox = vmodal ? vmodal.querySelector(".vmodal-box") : null;
  function openTikTok(id) {
    if (!vmodal || !vmodalFrame || !id) return;
    if (vmodalBox) vmodalBox.classList.add("is-vertical");
    vmodalFrame.innerHTML =
      '<iframe src="https://www.tiktok.com/player/v1/' + id +
      '?autoplay=1&music_info=0&description=0&rel=0&native_context_menu=0" title="TikTok video player" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    vmodal.classList.add("open");
    vmodal.setAttribute("aria-hidden", "false");
    trapOpen(vmodal);
    lockScroll();
  }
  $$("[data-tiktok]").forEach(el => {
    el.addEventListener("click", e => { e.preventDefault(); openTikTok(el.dataset.tiktok); });
  });
  const resetVertical = () => { if (vmodalBox) setTimeout(() => vmodalBox.classList.remove("is-vertical"), 0); };
  if (vmodalClose) vmodalClose.addEventListener("click", resetVertical);
  if (vmodalBackdrop) vmodalBackdrop.addEventListener("click", resetVertical);
  document.addEventListener("keydown", e => { if (e.key === "Escape") resetVertical(); });
  // intro reel (self-hosted vertical video)
  $$("[data-intro]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      if (!vmodal || !vmodalFrame) return;
      if (vmodalBox) vmodalBox.classList.add("is-vertical");
      vmodalFrame.innerHTML = '<video src="' + el.dataset.intro + '" poster="assets/img/stories/useed-reel.jpg" controls autoplay playsinline style="width:100%;height:100%;object-fit:contain;background:#000"></video>';
      vmodal.classList.add("open");
      vmodal.setAttribute("aria-hidden", "false");
      trapOpen(vmodal);
      lockScroll();
    });
  });
  // load TikTok poster iframes only when they come near the screen
  const ttPosters = $$(".tt-poster[data-src]");
  const loadPoster = f => { if (f.dataset.src) { f.src = f.dataset.src; f.removeAttribute("data-src"); f.addEventListener("load", () => f.classList.add("is-on"), { once: true }); } };
  if ("IntersectionObserver" in window) {
    const pio = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { loadPoster(en.target); pio.unobserve(en.target); } });
    }, { rootMargin: "300px 600px" });
    ttPosters.forEach(f => pio.observe(f));
  } else ttPosters.forEach(loadPoster);

  /* ---------- Sliders (reels + feedback) ---------- */
  function initSlider(trackId, prevId, nextId, countId) {
    const track = $(trackId), prev = $(prevId), next = $(nextId), count = $(countId);
    if (!track) return;
    const rtl = () => document.documentElement.dir === "rtl";
    const pos = () => Math.abs(track.scrollLeft);
    const max = () => track.scrollWidth - track.clientWidth;
    const step = () => {
      const kids = [...track.children];
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const w = kids.length > 1 ? kids[kids.length - 1].getBoundingClientRect().width + gap : track.clientWidth;
      return Math.max(w, Math.floor((track.clientWidth + gap) / w) * w);
    };
    function update() {
      const p = pos(), m = max();
      if (prev) prev.disabled = p < 4;
      if (next) next.disabled = p > m - 4;
      const nav = prev && prev.parentElement;
      if (nav) nav.hidden = m <= 4;
      if (count) {
        const pages = Math.max(1, Math.ceil(m / step() - 0.05) + 1);
        const cur = p > m - 4 && m > 0 ? pages : Math.min(pages, Math.round(p / step()) + 1);
        count.textContent = cur + " / " + pages;
      }
    }
    const go = dir => track.scrollBy({ left: dir * step() * (rtl() ? -1 : 1), behavior: "smooth" });
    if (prev) prev.addEventListener("click", () => go(-1));
    if (next) next.addEventListener("click", () => go(1));
    let t; track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    window.addEventListener("resize", update);
    new MutationObserver(() => { track.scrollLeft = 0; update(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    update();
  }
  initSlider("#reelTrack", "#reelPrev", "#reelNext", "#reelCount");
  initSlider("#fbTrack", "#fbPrev", "#fbNext", "#fbCount");

  /* ---------- Hero video: fades in over the photo ~2s after load ---------- */
  (function () {
    const v = $("#heroVideo");
    if (!v) return;
    const conn = navigator.connection || {};
    if (conn.saveData) { v.remove(); return; }
    let shown = false, timerDone = false;
    function show() {
      if (shown || !timerDone || v.readyState < 3) return;
      shown = true;
      const p = v.play();
      if (p && p.catch) p.catch(function () { v.remove(); });
      v.classList.add("is-on");
    }
    v.addEventListener("error", function () { v.remove(); });
    v.addEventListener("canplay", show);
    v.preload = "auto";
    v.src = v.dataset.src;
    setTimeout(function () { timerDone = true; show(); }, 1000);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        if (!shown) return;
        en[0].isIntersecting ? v.play().catch(function () {}) : v.pause();
      }, { threshold: 0.05 }).observe(v);
    }
  })();

  /* ---------- Stories player ---------- */
  const storyModal = $("#storyModal");
  const storyVideo = $("#storyVideo");
  const storyFrame = $("#storyFrame");
  const storyProgress = $("#storyProgress");
  const storyCaption = $("#storyCaption");
  const storyCount = $("#storyCount");
  const storySound = $("#storySound");
  const storyPaused = $("#storyPaused");
  const storyClose = $("#storyClose");
  const storyBackdrop = $("#storyBackdrop");
  const storyPrev = $("#storyPrev");
  const storyNext = $("#storyNext");
  const storyDock = $("#storyDock");

  const YT_FALLBACK_MS = 45000;

  function storyItem(el) {
    return {
      el: el,
      src: el.dataset.src || "",
      yt: el.dataset.yt || "",
      poster: el.dataset.poster || ""
    };
  }

  const storyList = $$("#stories [data-story]").map(storyItem);

  let storyQueue = storyList;
  let storyIndex = 0;
  let storyOpen = false;
  let storySegs = [];
  let ytPlayer = null;
  let ytTimer = null;
  let ytApiPromise = null;

  function captionFor(el) {
    if (!el) return "";
    const card = el.closest ? el.closest(".card") : null;
    const brand = card && card.querySelector(".card-meta span:last-child");
    const kicker = el.querySelector(".story-kicker") || brand;
    const title =
      el.querySelector(".story-body strong") ||
      el.querySelector(".card-title") ||
      (card && card.querySelector(".card-title"));
    return [kicker && kicker.textContent, title && title.textContent]
      .filter(Boolean)
      .join(" · ");
  }

  function buildSegs() {
    if (!storyProgress) return;
    storyProgress.innerHTML = "";
    storySegs = [];
    if (storyQueue.length < 2) {
      storyProgress.style.display = "none";
      return;
    }
    storyProgress.style.display = "";
    storyQueue.forEach(() => {
      const seg = document.createElement("span");
      seg.className = "story-seg";
      const bar = document.createElement("span");
      seg.appendChild(bar);
      storyProgress.appendChild(seg);
      storySegs.push(bar);
    });
  }

  function setProgress(active, pct) {
    storySegs.forEach((bar, i) => {
      bar.style.width = i < active ? "100%" : i === active ? Math.max(0, Math.min(100, pct)) + "%" : "0%";
    });
  }

  function stopStoryMedia() {
    if (ytTimer) {
      clearInterval(ytTimer);
      ytTimer = null;
    }
    if (ytPlayer) {
      try { ytPlayer.destroy(); } catch (e) {}
      ytPlayer = null;
    }
    if (storyFrame) {
      storyFrame.innerHTML = "";
      storyFrame.hidden = true;
    }
    if (storyVideo) {
      try { storyVideo.pause(); } catch (e) {}
      storyVideo.removeAttribute("src");
      storyVideo.removeAttribute("poster");
      storyVideo.hidden = false;
      try { storyVideo.load(); } catch (e) {}
    }
  }

  function updateSound() {
    if (!storySound) return;
    const icon = storySound.querySelector("i");
    const muted = !storyVideo || storyVideo.muted;
    if (icon) icon.className = muted ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high";
    storySound.setAttribute("aria-label", muted ? "Unmute story" : "Mute story");
  }

  function playStory(i) {
    if (!storyQueue.length) return;
    storyIndex = Math.max(0, Math.min(storyQueue.length - 1, i));
    const item = storyQueue[storyIndex];
    setProgress(storyIndex, 0);
    if (storyCount) storyCount.textContent = (storyIndex + 1) + " / " + storyQueue.length;
    if (storyCaption) storyCaption.textContent = captionFor(item.el);
    if (storyPaused) storyPaused.hidden = true;

    if (ytTimer) {
      clearInterval(ytTimer);
      ytTimer = null;
    }
    if (ytPlayer) {
      try { ytPlayer.destroy(); } catch (e) {}
      ytPlayer = null;
    }
    if (storyFrame) {
      storyFrame.innerHTML = "";
      storyFrame.hidden = true;
    }

    if (item.src && storyVideo) {
      if (storySound) storySound.hidden = false;
      storyVideo.hidden = false;
      storyVideo.poster = item.poster;
      storyVideo.muted = false;
      storyVideo.src = item.src;
      updateSound();
      const playing = storyVideo.play();
      if (playing && playing.catch) {
        playing.catch(() => {
          storyVideo.muted = true;
          updateSound();
          const retry = storyVideo.play();
          if (retry && retry.catch) retry.catch(() => {});
        });
      }
    } else if (item.yt && storyFrame) {
      if (storySound) storySound.hidden = true;
      storyVideo.pause();
      storyVideo.removeAttribute("src");
      storyVideo.hidden = true;
      storyFrame.hidden = false;
      playYt(item.yt);
    }
  }

  function loadYtApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(true);
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise(resolve => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        try { if (typeof prev === "function") prev(); } catch (e) {}
        resolve(true);
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
      setTimeout(() => resolve(!!(window.YT && window.YT.Player)), 5000);
    });
    return ytApiPromise;
  }

  function playYt(id) {
    const fallback = () => {
      storyFrame.innerHTML =
        '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?autoplay=1&rel=0&playsinline=1" title="Story video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
      const started = Date.now();
      ytTimer = setInterval(() => {
        const pct = ((Date.now() - started) / YT_FALLBACK_MS) * 100;
        setProgress(storyIndex, pct);
        if (pct >= 100) {
          clearInterval(ytTimer);
          ytTimer = null;
          nextStory();
        }
      }, 250);
    };

    loadYtApi().then(ok => {
      const current = storyQueue[storyIndex];
      if (!ok || !window.YT || !window.YT.Player || !storyOpen || !current || current.yt !== id) {
        if (storyOpen && current && current.yt === id) fallback();
        return;
      }
      const holder = document.createElement("div");
      storyFrame.appendChild(holder);
      try {
        ytPlayer = new window.YT.Player(holder, {
          videoId: id,
          playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
          events: {
            onReady: e => { try { e.target.playVideo(); } catch (err) {} },
            onStateChange: e => {
              if (!storyOpen) return;
              if (e.data === 0) nextStory();
              if (e.data === 1 && storyPaused) storyPaused.hidden = true;
              if (e.data === 2 && storyPaused) storyPaused.hidden = false;
            }
          }
        });
        ytTimer = setInterval(() => {
          if (!ytPlayer || typeof ytPlayer.getDuration !== "function") return;
          const dur = ytPlayer.getDuration() || 0;
          const cur = ytPlayer.getCurrentTime() || 0;
          if (dur) setProgress(storyIndex, (cur / dur) * 100);
        }, 250);
      } catch (err) {
        fallback();
      }
    });
  }

  function nextStory() {
    if (!storyOpen) return;
    if (storyIndex >= storyQueue.length - 1) {
      closeStory();
      return;
    }
    playStory(storyIndex + 1);
  }

  function prevStory() {
    if (!storyOpen) return;
    playStory(storyIndex > 0 ? storyIndex - 1 : 0);
  }

  function openStories(list, index) {
    if (!storyModal || !list || !list.length) return;
    storyQueue = list.slice();
    storyOpen = true;
    buildSegs();
    storyModal.classList.add("open");
    storyModal.setAttribute("aria-hidden", "false");
    trapOpen(storyModal);
    document.body.classList.add("story-open");
    lockScroll();
    playStory(index || 0);
  }

  function closeStory() {
    if (!storyModal || !storyOpen) return;
    storyOpen = false;
    storyModal.classList.remove("open");
    storyModal.setAttribute("aria-hidden", "true");
    trapClose(storyModal);
    document.body.classList.remove("story-open");
    stopStoryMedia();
    unlockScroll();
  }

  if (storyVideo) {
    storyVideo.addEventListener("timeupdate", () => {
      if (!storyOpen || storyVideo.hidden) return;
      const dur = storyVideo.duration || 0;
      if (dur) setProgress(storyIndex, (storyVideo.currentTime / dur) * 100);
    });
    storyVideo.addEventListener("ended", () => {
      if (storyOpen) nextStory();
    });
    storyVideo.addEventListener("play", () => {
      if (storyPaused) storyPaused.hidden = true;
    });
    storyVideo.addEventListener("pause", () => {
      if (storyOpen && !storyVideo.hidden) {
        if (storyPaused) storyPaused.hidden = false;
      }
    });
    storyVideo.addEventListener("click", () => {
      if (storyVideo.hidden) return;
      if (storyVideo.paused) {
        const playing = storyVideo.play();
        if (playing && playing.catch) playing.catch(() => {});
      } else {
        storyVideo.pause();
      }
    });
  }

  $$("[data-story]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      const i = storyList.findIndex(item => item.el === el);
      if (i > -1) openStories(storyList, i);
      else openStories([storyItem(el)], 0);
    });
  });

  if (storyDock) storyDock.addEventListener("click", () => openStories(storyList, 0));
  if (storyClose) storyClose.addEventListener("click", closeStory);
  if (storyBackdrop) storyBackdrop.addEventListener("click", closeStory);
  if (storyNext) storyNext.addEventListener("click", nextStory);
  if (storyPrev) storyPrev.addEventListener("click", prevStory);
  if (storySound) {
    storySound.addEventListener("click", () => {
      if (!storyVideo || storyVideo.hidden) return;
      storyVideo.muted = !storyVideo.muted;
      updateSound();
    });
  }

  /* ---------- Lightbox ---------- */
  const lightbox = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbClose = $("#lbClose");
  const lbPrev = $("#lbPrev");
  const lbNext = $("#lbNext");
  let lbList = [];
  let lbIndex = 0;

  function visiblePhotos(group) {
    return $$('[data-lightbox="' + group + '"]').filter(a => !a.hidden);
  }

  function openLightbox(group, src) {
    if (!lightbox) return;
    const links = visiblePhotos(group);
    const current = links.find(a => a.getAttribute("href") === src);
    lbList = links;
    lbIndex = Math.max(0, links.indexOf(current));
    setLb(links[lbIndex]);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    trapOpen(lightbox);
    lockScroll();
  }
  function setLb(link) {
    if (!link) return;
    const thumb = link.querySelector("img");
    lbImg.src = link.getAttribute("href");
    lbImg.alt = thumb ? thumb.alt : "";
  }
  function showLb(i) {
    if (!lbList.length) return;
    lbIndex = ((i % lbList.length) + lbList.length) % lbList.length;
    setLb(lbList[lbIndex]);
  }
  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    trapClose(lightbox);
    unlockScroll();
  }

  $$("[data-lightbox]").forEach(a => {
    a.addEventListener("click", e => {
      e.preventDefault();
      openLightbox(a.dataset.lightbox, a.getAttribute("href"));
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", e => { e.stopPropagation(); showLb(lbIndex - 1); });
  if (lbNext) lbNext.addEventListener("click", e => { e.stopPropagation(); showLb(lbIndex + 1); });
  if (lightbox) lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });

  /* ---------- Language (EN / AR) ---------- */
  /* ---------- Theme (dark default, light optional) ---------- */
  (function () {
    const btn = $("#themeToggle");
    const meta = document.querySelector('meta[name="theme-color"]');
    function setLabel() {
      if (!btn) return;
      const light = document.documentElement.getAttribute("data-theme") === "light";
      const lang = document.documentElement.lang === "ar" ? "ar" : "en";
      const key = light ? "theme.toDark" : "theme.toLight";
      btn.setAttribute("data-i18n-aria", key);
      const e = window.I18N && window.I18N[key];
      if (e) btn.setAttribute("aria-label", e[lang]);
      if (meta) meta.setAttribute("content", light ? "#f5f4f1" : "#0c0e0e");
    }
    function setTheme(t) {
      if (t === "light") document.documentElement.setAttribute("data-theme", "light");
      else document.documentElement.removeAttribute("data-theme");
      try { localStorage.setItem("useed-theme", t); } catch (e) {}
      setLabel();
    }
    if (btn) btn.addEventListener("click", () => {
      document.documentElement.classList.add("theme-anim");
      setTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light");
      setTimeout(() => document.documentElement.classList.remove("theme-anim"), 450);
    });
    new MutationObserver(setLabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    setLabel();
  })();

  const langBtn = $("#langToggle");
  const langLabel = $("#langLabel");

  function applyLang(lang) {
    if (lang !== "ar") lang = "en";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("rtl", lang === "ar");

    $$("[data-i18n]").forEach(el => {
      const entry = window.I18N && window.I18N[el.getAttribute("data-i18n")];
      if (entry && entry[lang] != null) el.innerHTML = entry[lang];
    });
    $$("[data-i18n-html]").forEach(el => {
      const entry = window.I18N && window.I18N[el.getAttribute("data-i18n-html")];
      if (entry && entry[lang] != null) el.innerHTML = entry[lang];
    });

    $$("[data-i18n-aria]").forEach(el => {
      const entry = window.I18N && window.I18N[el.getAttribute("data-i18n-aria")];
      if (entry && entry[lang] != null) el.setAttribute("aria-label", entry[lang]);
    });
    $$("[data-i18n-ph]").forEach(el => {
      const entry = window.I18N && window.I18N[el.getAttribute("data-i18n-ph")];
      if (entry && entry[lang] != null) el.setAttribute("placeholder", entry[lang]);
    });

    const I = window.I18N || {};
    if (I["meta.title"] && I["meta.title"][lang]) document.title = I["meta.title"][lang];
    const md = document.querySelector('meta[name="description"]');
    if (md && I["meta.desc"] && I["meta.desc"][lang]) md.setAttribute("content", I["meta.desc"][lang]);
    const ol = document.querySelector('meta[property="og:locale"]');
    if (ol) ol.setAttribute("content", lang === "ar" ? "ar_EG" : "en_US");

    if (langLabel) langLabel.textContent = lang === "ar" ? "EN" : "ع";
    if (langBtn) {
      langBtn.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
      langBtn.setAttribute("lang", lang === "ar" ? "en" : "ar");
    }

    try { localStorage.setItem("useed-lang", lang); } catch (e) {}
  }

  if (langBtn) {
    langBtn.addEventListener("click", () => {
      applyLang(document.documentElement.lang === "ar" ? "en" : "ar");
    });
  }
  let savedLang = null;
  try { savedLang = localStorage.getItem("useed-lang"); } catch (e) {}
  applyLang(savedLang === "ar" ? "ar" : "en");

  /* ---------- Local time (Cairo) ---------- */
  const localTime = $("#localTime");
  if (localTime) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    const tick = () => { localTime.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 30000);
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeLightbox();
      closeVideo();
      closeStory();
      closeMenu();
    }
    if (lightbox && lightbox.classList.contains("open")) {
      const forward = isRTL() ? -1 : 1;
      if (e.key === "ArrowLeft") showLb(lbIndex - forward);
      if (e.key === "ArrowRight") showLb(lbIndex + forward);
    }
    if (storyOpen) {
      if (e.key === "ArrowLeft") prevStory();
      if (e.key === "ArrowRight") nextStory();
    }
  });

  /* ---------- Animated counters ---------- */
  const counters = $$("[data-count]");
  function runCounter(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const prefix = el.dataset.prefix || "";
    const dec = (el.dataset.count.split(".")[1] || "").length;
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = prefix + target + suffix; return; }
    const dur = 1500;
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = (target * eased).toFixed(dec);
      el.textContent = prefix + val + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = prefix + el.dataset.count + suffix;
    };
    el.textContent = prefix + "0" + suffix;
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const co = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(el => co.observe(el));
    } else {
      counters.forEach(runCounter);
    }
  }

  /* ---------- Scroll progress bar ---------- */
  const progressBar = $("#scrollProgress span");
  if (progressBar) {
    let pTicking = false;
    const paint = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
      progressBar.style.width = Math.max(0, Math.min(100, pct)) + "%";
      pTicking = false;
    };
    window.addEventListener("scroll", () => {
      if (!pTicking) { pTicking = true; requestAnimationFrame(paint); }
    }, { passive: true });
    paint();
  }

  /* ---------- Sticky mobile bar: hide over the contact section ---------- */
  const mobileBar = $("#mobileBar");
  const contactSection = $("#contact");
  if (mobileBar && contactSection && "IntersectionObserver" in window) {
    const bo = new IntersectionObserver(entries => {
      entries.forEach(e => mobileBar.classList.toggle("hide", e.isIntersecting));
    }, { threshold: 0.18 });
    bo.observe(contactSection);
  }

  /* ---------- Contact form → WhatsApp / email ---------- */
  const form = $("#contactForm");
  if (form) {
    const WA = "201142256322";
    const MAIL = "g35degy@gmail.com";
    const note = $("#cfNote");
    const t = key => {
      const lang = document.documentElement.lang === "ar" ? "ar" : "en";
      const entry = window.I18N && window.I18N[key];
      return (entry && entry[lang]) || "";
    };

    function compose() {
      const name = $("#cfName").value.trim();
      const contact = $("#cfContact").value.trim();
      const type = $("#cfType").value;
      const budget = $("#cfBudget").value;
      const message = $("#cfMessage").value.trim();
      if ($("#cfHoney").value) return null;
      if (!name || !contact || !message) {
        if (note) { note.textContent = t("form.fill"); note.classList.add("err"); }
        (!name ? $("#cfName") : !contact ? $("#cfContact") : $("#cfMessage")).focus();
        return null;
      }
      if (note) note.classList.remove("err");
      const lines = [
        "Name: " + name,
        "Contact: " + contact,
        "Project: " + type,
        "Budget: " + budget,
        "",
        message
      ];
      return { name: name, body: lines.join("\n") };
    }

    form.addEventListener("submit", e => {
      e.preventDefault();
      const d = compose();
      if (!d) return;
      if (note) note.textContent = t("form.opened");
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(d.body), "_blank", "noopener");
    });

    const mailBtn = $("#cfMail");
    if (mailBtn) {
      mailBtn.addEventListener("click", () => {
        const d = compose();
        if (!d) return;
        if (note) note.textContent = t("form.opened2");
        window.location.href = "mailto:" + MAIL +
          "?subject=" + encodeURIComponent(t("form.subject") + " — " + d.name) +
          "&body=" + encodeURIComponent(d.body);
      });
    }
  }



})();
