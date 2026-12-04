/* Phone helpers: labels table cells so rows can display as cards, and adds the price list's bottom bar.
   The CSS in hx-mobile.css only applies on small screens. */
(function () {
  "use strict";
  var SEL = "table.tbl, table.vtable";
  function text(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
  function labelTable(t) {
    var head = t.tHead; if (!head || head.rows.length !== 1) return;
    var names = [], keep = false;
    [].forEach.call(head.rows[0].cells, function (th) {
      var box = th.querySelector("input[type=checkbox]");
      if (box || th.hasAttribute("data-sort") || th.hasAttribute("data-k") || getComputedStyle(th).cursor === "pointer") keep = true;
      for (var i = 0; i < (th.colSpan || 1); i++) names.push(box ? "Select" : text(th));
    });
    if (!names.length) return;
    t.classList.add("hxm-cards"); head.classList.toggle("hxm-keep", keep);
    var wrap = t.parentElement;
    if (wrap && (wrap.classList.contains("tbl-wrap") || (wrap.classList.contains("card") && wrap.children.length === 1))) wrap.classList.add("hxm-wrap");
    [].forEach.call(t.tBodies, function (body) {
      [].forEach.call(body.rows, function (tr) {
        var col = 0;
        [].forEach.call(tr.cells, function (td) {
          var span = td.colSpan || 1, name = names[col] || ""; col += span;
          if (span > 1 || /^(product|description|sku desc|variant)$/i.test(name) || td.classList.contains("desc")) td.classList.add("hxm-full");
          if (!text(td) && !td.querySelector("input,select,button,img,a,textarea")) td.classList.add("hxm-none"); else td.classList.remove("hxm-none");
          if (name && span === 1 && !td.classList.contains("desc")) { if (td.getAttribute("data-label") !== name) td.setAttribute("data-label", name); }
        });
      });
    });
  }
  function labelAll() { [].forEach.call(document.querySelectorAll(SEL), labelTable); }
  var queued = false;
  function queue() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; labelAll(); }); }

  var ICON = {
    top: '<path d="M3 11 12 4l9 7M6 10v10h12V10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    quote: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2.5l2.2 11h11l2-8H6.4"/>'
  };
  function bottomBar() {
    var cart = document.getElementById("hdrCart"), search = document.getElementById("search");
    if (!cart || !search) return;
    document.body.classList.add("hxm-home");
    var nav = document.createElement("nav"); nav.className = "hxm-nav"; nav.setAttribute("aria-label", "Quick actions");
    nav.innerHTML = [["top", "Home"], ["search", "Search"], ["filter", "Filters"], ["quote", "Quote"]].map(function (x) {
      return '<button type="button" data-hxm="' + x[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[x[0]] + "</svg>" + x[1] + (x[0] === "quote" ? "<b hidden></b>" : "") + "</button>";
    }).join("");
    document.body.appendChild(nav);
    nav.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hxm]"); if (!b) return;
      e.stopPropagation();
      var k = b.getAttribute("data-hxm");
      if (k === "top") { if (location.hash !== "#all") location.hash = "#all"; window.scrollTo({ top: 0, behavior: "smooth" }); }
      if (k === "search") { search.focus(); window.scrollTo({ top: 0 }); }
      if (k === "filter") { var f = document.querySelector(".filters-toggle"); if (f) f.click(); }
      if (k === "quote") cart.click();
    });
    var src = document.getElementById("hdrCartN"), dst = nav.querySelector("b");
    function sync() { dst.textContent = src.textContent; dst.hidden = src.hidden; }
    if (src) { sync(); new MutationObserver(sync).observe(src, { childList: true, attributes: true, characterData: true, subtree: true }); }
  }
  function start() { bottomBar(); labelAll(); new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
