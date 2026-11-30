/* Archive sheet: category tabs over one grid, open/close, playback */
(function () {
  "use strict";
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sheet = document.getElementById("moreWork");
  const grid = document.getElementById("wkGrid");
  const tabsEl = document.getElementById("mwTabs");
  const empty = document.getElementById("mwEmpty");
  if (!sheet || !grid || !tabsEl) return;

  const cards = $$(".wk-card", grid);
  const CATS = ["realestate", "entertainment", "science", "ads"];
  const catsOf = k => (k.dataset.cats || "").split(" ").filter(Boolean);
  const count = c => cards.filter(k => catsOf(k).includes(c)).length;
  const lang = () => (document.documentElement.lang === "ar" ? "ar" : "en");
  const t = key => (window.I18N && window.I18N[key] ? window.I18N[key][lang()] : key);

  // ---- tabs ----
  const tabDefs = [{ cat: "all", key: "wk.all", n: cards.length }]
    .concat(CATS.filter(c => count(c) > 0).map(c => ({ cat: c, key: "wk.cat." + c, n: count(c) })));
  tabDefs.forEach(d => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "wk-tab";
    b.dataset.cat = d.cat;
    b.setAttribute("role", "tab");
    b.innerHTML = '<span data-i18n="' + d.key + '"></span><b>' + d.n + "</b>";
    tabsEl.appendChild(b);
  });
  function paintTabs() {
    $$("[data-i18n]", tabsEl).forEach(el => { el.textContent = t(el.getAttribute("data-i18n")); });
    if (empty) empty.textContent = t("wk.empty");
  }
  paintTabs();
  new MutationObserver(paintTabs).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  let active = "all";
  function filter(cat) {
    active = CATS.includes(cat) ? cat : "all";
    let shown = 0;
    cards.forEach(k => {
      const on = active === "all" || catsOf(k).includes(active);
      k.hidden = !on;
      if (on) shown++;
    });
    $$(".wk-tab", tabsEl).forEach(b => b.classList.toggle("act", b.dataset.cat === active));
    if (empty) empty.hidden = shown > 0;
    const sc = sheet.querySelector(".mw-scroll");
    if (sc) sc.scrollTop = 0;
  }
  tabsEl.addEventListener("click", e => {
    const b = e.target.closest(".wk-tab");
    if (b) filter(b.dataset.cat);
  });
  filter("all");

  // ---- open / close ----
  let lastFocus = null;
  function openSheet(f) {
    lastFocus = document.activeElement;
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("mw-lock");
    filter(f);
    $$("iframe.tt-poster[data-src]", sheet).forEach(fr => {
      fr.src = fr.dataset.src; fr.removeAttribute("data-src");
      fr.addEventListener("load", () => fr.classList.add("is-on"), { once: true });
    });
    const c = sheet.querySelector(".mw-close");
    if (c) setTimeout(() => c.focus({ preventScroll: true }), 60);
    if (location.hash.indexOf("#more-work") !== 0) history.pushState({ mw: 1 }, "", "#more-work");
  }
  function closeSheet(fromPop) {
    if (!sheet.classList.contains("open")) return;
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("mw-lock");
    if (!fromPop && location.hash.indexOf("#more-work") === 0) history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$("[data-more-work]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); openSheet(el.dataset.moreWork); }));
  $$("[data-mw-close]", sheet).forEach(el => el.addEventListener("click", () => closeSheet(false)));
  window.addEventListener("popstate", () => { if (location.hash.indexOf("#more-work") === 0) openSheet(active); else closeSheet(true); });
  if (location.hash.indexOf("#more-work") === 0) openSheet(location.hash.replace("#more-work", "").replace("-", ""));

  // ---- playback in the shared modal ----
  const vmodal = document.getElementById("vmodal");
  const frame = document.getElementById("vmodalFrame");
  const box = vmodal && vmodal.querySelector(".vmodal-box");
  const play = (html, vertical) => {
    if (!vmodal || !frame) return;
    if (box) box.classList.toggle("is-vertical", !!vertical);
    frame.innerHTML = html;
    vmodal.classList.add("open");
    vmodal.setAttribute("aria-hidden", "false");
  };
  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-local],[data-short],[data-tiktok]");
    if (!b || !grid.contains(b)) return;
    e.preventDefault();
    if (b.dataset.local) play('<video src="' + b.dataset.local + '" poster="' + (b.dataset.poster || "") + '" controls autoplay playsinline style="width:100%;height:100%;object-fit:contain;background:#000"></video>', !b.dataset.wide);
    else if (b.dataset.short) play('<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.short + '?autoplay=1&rel=0" title="YouTube short" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>', true);
    else if (b.dataset.tiktok) play('<iframe src="https://www.tiktok.com/player/v1/' + b.dataset.tiktok + '?autoplay=1&music_info=0&description=0&rel=0" title="TikTok video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>', true);
  });
  const stopVid = () => {
    if (vmodal && vmodal.classList.contains("open") && sheet.classList.contains("open")) {
      frame.innerHTML = "";
      vmodal.classList.remove("open");
      vmodal.setAttribute("aria-hidden", "true");
      return true;
    }
    return false;
  };
  ["vmodalClose", "vmodalBackdrop"].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener("click", stopVid); });
  // capture first: while the sheet is open, Escape closes the player, then the sheet
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !sheet.classList.contains("open")) return;
    if (vmodal && vmodal.classList.contains("open")) { stopVid(); e.stopPropagation(); return; }
    closeSheet(false);
    e.stopPropagation();
  }, true);
})();
