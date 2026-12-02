/* Real-estate page: full-list toggle, filters, alt sync, analysis animation */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = function () { return document.documentElement.lang === "ar" ? "ar" : "en"; };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* ---- "See all videos" panel + filters ---- */
  var btn = $("#reToggle"), panel = $("#reAll"), grid = $("#reGrid");
  if (btn && panel) {
    btn.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.classList.toggle("is-open", open);
      var lbl = $("span", btn), key = open ? "re.hideAll" : "re.seeAll", e = window.I18N && window.I18N[key];
      lbl.setAttribute("data-i18n", key);
      if (e) lbl.textContent = e[lang()];
    });
  }
  var chips = $$(".re-chip");
  chips.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-f");
      $$(".re-card", grid).forEach(function (c) { c.hidden = f !== "all" && c.getAttribute("data-cat") !== f; });
      chips.forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
    });
  });

  /* ---- image alt text follows the card title, in the current language ---- */
  function syncAlt() {
    $$(".re-card, .re-ep").forEach(function (c) {
      var img = $("img", c), t = $(".re-txt strong", c);
      if (img && t) img.alt = t.textContent.replace(/\s+/g, " ").trim();
    });
  }
  syncAlt();
  new MutationObserver(syncAlt).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* ---- count-up boxes (Hekaya views): values are already in the HTML; animate once when in view ---- */
  function fmt(v, dec) { return v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function setNum(el, v) {
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    el.textContent = (el.getAttribute("data-prefix") || "") + fmt(v, dec) + (el.getAttribute("data-suffix") || "");
  }
  $$("[data-re-box]").forEach(function (box) {
    var nums = $$("[data-re-count]", box);
    function run() {
      box.classList.add("is-in");
      nums.forEach(function (el) {
        var target = parseFloat(el.getAttribute("data-re-count"));
        if (reduce) { setNum(el, target); return; }
        var t0 = performance.now(), dur = 1600;
        (function step(now) {
          var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
          setNum(el, target * e);
          if (t < 1) requestAnimationFrame(step); else setNum(el, target);
        })(t0);
      });
    }
    if (!reduce && "IntersectionObserver" in window) {
      box.classList.add("is-armed");
      nums.forEach(function (el) { setNum(el, 0); });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); box.classList.remove("is-armed"); run(); } });
      }, { threshold: 0.4 });
      io.observe(box);
    }
  });

  /* ---- work tiles: previews load and play only while in view ---- */
  var tiles = $(".re-show-tiles");
  if (tiles) {
    var vids = $$("video", tiles), loaded = false;
    var load = function () { if (loaded) return; loaded = true; vids.forEach(function (v) { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute("data-src"); } }); };
    var play = function () { vids.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }); };
    var pause = function () { vids.forEach(function (v) { v.pause(); }); };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(); play(); } else pause(); }); }, { threshold: 0.2 }).observe(tiles);
    } else { load(); play(); }
  }
})();

(function () {
  var xp = document.querySelector(".re-xp"); if (!xp) return;
  if (!("IntersectionObserver" in window)) { xp.classList.add("is-in"); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { xp.classList.add("is-in"); io.disconnect(); } }); }, { threshold: 0.4 });
  io.observe(xp);
})();
