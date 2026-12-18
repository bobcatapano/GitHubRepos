// All GitHub access lives here. The UI never calls fetch directly.
(function () {
  var C = window.CONFIG, API = "https://api.github.com";

  function cached(key, minutes) {
    try {
      var o = JSON.parse(sessionStorage.getItem(key));
      if (o && Date.now() - o.t < minutes * 60000) return o.v;
    } catch (e) {}
    return null;
  }
  function store(key, v) {
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
  }

  async function getRepos() {
    var key = "repos:" + C.username, hit = cached(key, C.cacheMinutes);
    if (hit) return hit;
    var all = [], page = 1, batch;
    do {
      var res = await fetch(API + "/users/" + encodeURIComponent(C.username) + "/repos?type=owner&sort=updated&per_page=100&page=" + page,
        { headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) {
        var err = new Error(res.status === 403 || res.status === 429 ? "rate-limit" : "http-" + res.status);
        err.status = res.status; throw err;
      }
      batch = await res.json();
      all = all.concat(batch); page++;
    } while (batch.length === 100);
    // /users/{name}/repos only returns public repos; the private check is a safety net.
    var repos = all.filter(function (r) {
      return !r.private && !(C.hideForks && r.fork) && !(C.hideArchived && r.archived) && C.excludeRepos.indexOf(r.name) < 0;
    }).map(function (r) {
      return { name: r.name, description: r.description, language: r.language, url: r.html_url, branch: r.default_branch, fork: r.fork };
    }).sort(function (a, b) { return a.name.toLowerCase().localeCompare(b.name.toLowerCase()); });
    store(key, repos);
    return repos;
  }

  function redact(text) {
    return C.redactPatterns.reduce(function (t, p) { return t.replace(p, ""); }, text).replace(/\n{3,}/g, "\n\n").trim();
  }

  // Raw file host first (no API quota), then the API as a fallback. Returns "" when there is no README.
  async function getReadme(repo) {
    var key = "readme:" + repo.name, hit = cached(key, C.cacheMinutes);
    if (hit !== null) return hit;
    var text = "";
    var names = ["README.md", "readme.md", "Readme.md", "README.MD", "README.txt", "README"];
    for (var i = 0; i < names.length && !text; i++) {
      try {
        var r = await fetch("https://raw.githubusercontent.com/" + encodeURIComponent(C.username) + "/" + encodeURIComponent(repo.name) + "/" + encodeURIComponent(repo.branch) + "/" + names[i]);
        if (r.ok) text = await r.text();
      } catch (e) {}
    }
    if (!text) {
      try {
        var a = await fetch(API + "/repos/" + encodeURIComponent(C.username) + "/" + encodeURIComponent(repo.name) + "/readme",
          { headers: { Accept: "application/vnd.github.raw" } });
        if (a.ok) text = await a.text();
      } catch (e) {}
    }
    text = redact(text);
    store(key, text);
    return text;
  }

  window.GH = { getRepos: getRepos, getReadme: getReadme };
})();
