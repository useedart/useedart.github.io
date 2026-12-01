/* Real-estate page: filter chips + "show all" for the video grid */
(function () {
  var grid = document.getElementById("reGrid");
  var more = document.getElementById("reMore");
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".re-card"));
  var chips = Array.prototype.slice.call(document.querySelectorAll(".re-chip"));
  var current = "all";

  function lang() { return document.documentElement.lang === "ar" ? "ar" : "en"; }
  function label() {
    if (!more) return;
    var key = grid.classList.contains("is-open") ? "re.less" : "re.more";
    var e = window.I18N && window.I18N[key];
    if (e) more.textContent = e[lang()];
    more.setAttribute("data-i18n", key);
  }
  function apply(f) {
    current = f;
    cards.forEach(function (c) { c.hidden = f !== "all" && c.getAttribute("data-cat") !== f; });
    chips.forEach(function (b) {
      var on = b.getAttribute("data-f") === f;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    grid.classList.toggle("is-filtered", f !== "all");
    if (more) more.hidden = f !== "all";
  }
  chips.forEach(function (b) { b.addEventListener("click", function () { apply(b.getAttribute("data-f")); }); });
  if (more) more.addEventListener("click", function () {
    var open = grid.classList.toggle("is-open");
    label();
    if (!open) grid.scrollIntoView({ block: "start", behavior: "smooth" });
  });
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  apply("all");
  label();
})();
