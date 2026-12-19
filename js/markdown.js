/* global marked, DOMPurify */
// README rendering: Markdown -> sanitized HTML, with relative images and links pointed back at GitHub.
(function () {
  var C = window.CONFIG;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Turn a README-relative path into a full GitHub URL. Images come from the raw file host; links open the file on GitHub.
  function resolve(url, repo, kind) {
    if (!url) return url;
    var repoBase = "https://github.com/" + C.username + "/" + repo.name;
    if (url.charAt(0) === "#") return repoBase + "#readme";           // in-page anchors can't work here; send to the README on GitHub
    if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return url;          // already absolute (https:, mailto:, data:, //host)
    var path = url.replace(/^\.\//, "").replace(/^\//, "");
    return kind === "img"
      ? "https://raw.githubusercontent.com/" + C.username + "/" + repo.name + "/" + repo.branch + "/" + path
      : repoBase + "/blob/" + repo.branch + "/" + path;
  }

  function render(text, repo) {
    var html;
    try {
      html = DOMPurify.sanitize(marked.parse(text, { gfm: true }), { USE_PROFILES: { html: true } });
    } catch (e) {
      return "<pre>" + esc(text) + "</pre>";                          // libraries missing: show plain text instead of nothing
    }
    var box = document.createElement("div");
    box.innerHTML = html;
    Array.prototype.forEach.call(box.querySelectorAll("img"), function (img) {
      img.removeAttribute("srcset");
      img.setAttribute("src", resolve(img.getAttribute("src"), repo, "img"));
      img.setAttribute("loading", "lazy");
      if (!img.hasAttribute("alt")) img.setAttribute("alt", "");
    });
    Array.prototype.forEach.call(box.querySelectorAll("a[href]"), function (a) {
      a.setAttribute("href", resolve(a.getAttribute("href"), repo, "link"));
      if (/^https?:/i.test(a.getAttribute("href"))) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener noreferrer"); }
    });
    return box.innerHTML;
  }

  window.MD = { render: render };
})();
