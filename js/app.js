/* global GH */
// UI only: sidebar, routing by #hash, and rendering.
(function () {
  var C = window.CONFIG, side = document.getElementById("side"), view = document.getElementById("view");
  var repos = [];

  function slug(n) { return n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function setup() {
    document.title = C.siteName;
    document.getElementById("brand").textContent = C.siteName;
    document.getElementById("tagline").textContent = C.tagline;
    document.getElementById("profile-link").href = "https://github.com/" + C.username;
  }

  function showError(e) {
    var msg = e.message === "rate-limit"
      ? "GitHub’s anonymous request limit has been reached. Try again in a few minutes."
      : e.message === "network"
        ? "The browser could not reach api.github.com. Check the connection or any ad/privacy blocker."
        : "The repository list could not be loaded from GitHub (" + esc(e.message) + ").";
    side.innerHTML = '<div class="loading">Unavailable</div>';
    view.innerHTML = '<h2>Repositories</h2><div class="ex err"><span class="tag">Error</span><p>' + msg +
      '</p><a class="btn" href="https://github.com/' + esc(C.username) + '?tab=repositories" target="_blank" rel="noopener">Open GitHub</a></div>';
  }

  function buildSidebar() {
    side.innerHTML = '<a href="#overview" data-s="overview">All repositories</a>' +
      repos.map(function (r) { return '<a href="#' + slug(r.name) + '" data-s="' + slug(r.name) + '">' + esc(r.name) + '</a>'; }).join("");
  }

  async function render() {
    var h = location.hash.slice(1) || "overview";
    var repo = repos.filter(function (r) { return slug(r.name) === h; })[0];
    Array.prototype.forEach.call(side.children, function (a) { a.classList.toggle("on", a.getAttribute("data-s") === (repo ? h : "overview")); });

    if (!repo) {
      document.title = C.siteName;
      view.innerHTML = '<h2>All repositories</h2><div class="ex"><span class="tag">' + repos.length + ' public repos</span>' +
        repos.map(function (r) {
          return '<a class="row" href="#' + slug(r.name) + '"><b>' + esc(r.name) + '</b><span>' + esc(r.description || "No description yet.") + (r.language ? " (" + esc(r.language) + ")" : "") + '</span></a>';
        }).join("") + '</div>';
      return;
    }

    document.title = repo.name + " · " + C.siteName;
    window.scrollTo(0, 0);
    view.innerHTML = '<h2>' + esc(repo.name) + '</h2><div class="ex"><span class="tag">About</span><p>' + esc(repo.description || "No description yet.") +
      '</p><div class="meta">' + (repo.language ? "Language: " + esc(repo.language) : "Language not detected") + (repo.fork ? " · Fork" : "") +
      '</div><a class="btn" href="' + esc(repo.url) + '" target="_blank" rel="noopener">View on GitHub</a></div>' +
      '<div class="ex" id="readme"><span class="tag">README</span><p class="status">Loading README…</p></div>';

    var html;
    try {
      var text = await GH.getReadme(repo);
      if (!text) html = '<p class="empty">This repo has no README yet.</p>';
      else if (window.MD) html = '<div class="md">' + window.MD.render(text, repo) + "</div>";
      else html = "<pre>" + esc(text) + '</pre><p class="status">Showing plain text because js/markdown.js did not load.</p>';
    } catch (e) {
      html = '<p class="empty">The README could not be displayed (' + esc(e.message) + ").</p>";
    }
    if (location.hash.slice(1) !== h) return;            // user navigated away while loading
    document.getElementById("readme").innerHTML = '<span class="tag">README</span>' + html;
  }

  setup();
  GH.getRepos().then(function (list) {
    repos = list; buildSidebar(); render();
    if (GH.usedFallback) {
      var why = GH.fallbackReason === "rate-limit" ? "GitHub’s hourly request limit was reached" : "GitHub could not be reached";
      document.querySelector(".hero").insertAdjacentHTML("beforeend", '<p class="status">' + why + ', so this is a saved copy from Dec 17, 2026. Refresh later for live data.</p>');
    }
    window.addEventListener("hashchange", render);
  }).catch(showError);
})();
