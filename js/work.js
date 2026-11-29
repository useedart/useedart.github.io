/* "More work" sheet: rows per field, open/close, playback */
(function () {
  "use strict";
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sheet = document.getElementById("moreWork");
  const pool = document.getElementById("wkGrid");
  const rowsEl = document.getElementById("mwRows");
  if (!sheet || !pool || !rowsEl) return;
  const cards = $$(".wk-card", pool);
  const CATS = ["realestate", "entertainment", "science", "ads"];
  const rows = {};
  CATS.forEach(c => {
    const list = cards.filter(k => k.dataset.cats.split(" ").includes(c));
    if (!list.length) return;
    const row = document.createElement("section");
    row.className = "mw-row"; row.dataset.cat = c;
    const label = (window.I18N && window.I18N["wk.cat." + c]) ? "" : c;
    row.innerHTML = '<div class="mw-row-head"><h3 data-i18n="wk.cat.' + c + '">' + label + '</h3><b>' + list.length + '</b></div><div class="mw-track"></div>';
    const track = row.querySelector(".mw-track");
    list.forEach(k => {
      const used = k.dataset.used === "1";
      const el = used ? k.cloneNode(true) : k;
      if (used) el.dataset.clone = "1";
      k.dataset.used = "1";
      el.hidden = false;
      track.appendChild(el);
    });
    rowsEl.appendChild(row);
    rows[c] = row;
  });
  // translate the new headings now
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  $$("[data-i18n]", rowsEl).forEach(el => { const e = window.I18N && window.I18N[el.getAttribute("data-i18n")]; if (e) el.textContent = e[lang]; });
  new MutationObserver(() => {
    const l = document.documentElement.lang === "ar" ? "ar" : "en";
    $$(".mw-row-head [data-i18n]", rowsEl).forEach(el => { const e = window.I18N && window.I18N[el.getAttribute("data-i18n")]; if (e) el.textContent = e[l]; });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // arrows per row
  const rtl = () => document.documentElement.dir === "rtl";
  $$(".mw-track", rowsEl).forEach(track => {
    const wrap = document.createElement("div"); wrap.className = "hs-wrap";
    track.parentNode.insertBefore(wrap, track); wrap.appendChild(track);
    const mk = (cls, d) => { const b = document.createElement("button"); b.type = "button"; b.className = "hs-btn " + cls; b.setAttribute("aria-label", cls === "hs-next" ? "Next" : "Previous"); b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; wrap.appendChild(b); return b; };
    const prev = mk("hs-prev", "M15 5l-7 7 7 7"), next = mk("hs-next", "M9 5l7 7-7 7");
    const go = d => track.scrollBy({ left: d * track.clientWidth * .8 * (rtl() ? -1 : 1), behavior: "smooth" });
    prev.addEventListener("click", () => go(-1)); next.addEventListener("click", () => go(1));
    const upd = () => { const m = track.scrollWidth - track.clientWidth, p = Math.abs(track.scrollLeft); prev.hidden = next.hidden = m < 6; prev.disabled = p <= 6; next.disabled = p >= m - 6; };
    track.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd);
    track._upd = upd;
  });

  let lastFocus = null;
  function openSheet(f) {
    lastFocus = document.activeElement;
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("mw-lock");
    $$("iframe.tt-poster[data-src]", sheet).forEach(fr => { fr.src = fr.dataset.src; fr.removeAttribute("data-src"); fr.addEventListener("load", () => fr.classList.add("is-on"), { once: true }); });
    $$(".mw-track", rowsEl).forEach(t => t._upd && setTimeout(t._upd, 60));
    const sc = sheet.querySelector(".mw-scroll");
    if (sc) { const r = rows[f]; sc.scrollTop = r ? r.offsetTop - 8 : 0; }
    const c = sheet.querySelector(".mw-close"); if (c) setTimeout(() => c.focus({ preventScroll: true }), 60);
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
  window.addEventListener("popstate", () => { if (location.hash.indexOf("#more-work") === 0) openSheet(); else closeSheet(true); });
  if (location.hash.indexOf("#more-work") === 0) openSheet(location.hash.replace("#more-work", "").replace("-", ""));

  // playback in the shared modal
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
  rowsEl.addEventListener("click", e => {
    const b = e.target.closest("[data-local],[data-short],[data-tiktok]");
    if (!b || !rowsEl.contains(b)) return;
    if (b.dataset.tiktok && !b.closest("[data-clone]")) return; // main.js already handles originals
    e.preventDefault();
    if (b.dataset.local) play('<video src="' + b.dataset.local + '" poster="' + (b.dataset.poster || "") + '" controls autoplay playsinline style="width:100%;height:100%;object-fit:contain;background:#000"></video>', !b.dataset.wide);
    else if (b.dataset.short) play('<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.short + '?autoplay=1&rel=0" title="YouTube short" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>', true);
    else if (b.dataset.tiktok) play('<iframe src="https://www.tiktok.com/player/v1/' + b.dataset.tiktok + '?autoplay=1&music_info=0&description=0&rel=0" title="TikTok video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>', true);
  });
  const stopVid = () => { if (vmodal && vmodal.classList.contains("open") && sheet.classList.contains("open")) { frame.innerHTML = ""; vmodal.classList.remove("open"); vmodal.setAttribute("aria-hidden", "true"); return true; } return false; };
  ["vmodalClose", "vmodalBackdrop"].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener("click", stopVid); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (vmodal && vmodal.classList.contains("open")) { stopVid(); return; }
    closeSheet(false);
  });
})();
