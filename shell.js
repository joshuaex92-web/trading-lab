// The logged-in layout: sidebar (desktop), bottom bar + menu (mobile), login check, logout.
// Each app page sets <body data-page="Title" data-nav="file.html"> and keeps its content inside <main id="page-content">.
(function () {
  var NAV = [
    ["dashboard.html", "Overview", "\u25A6", 1], ["charts.html", "Charts", "\u2197", 1], ["paper-trading.html", "Paper Trading", "\u21C5", 1],
    ["watchlist.html", "Watchlist", "\u2605", 0], ["calculator.html", "Position Calculator", "\u2211", 0], ["journal.html", "Trading Journal", "\u270E", 1],
    ["analytics.html", "Analytics", "\u25D4", 0], ["daily.html", "Daily Statistics", "\u25F7", 0], ["strategies.html", "Strategies", "\u2630", 0],
    ["calendar.html", "Trading Calendar", "\u25A4", 0], ["ai-analyst.html", "AI Analyst", "\u2726", 0], ["settings.html", "Settings", "\u2699", 0]
  ];
  var current = document.body.getAttribute("data-nav");
  var title = document.body.getAttribute("data-page");

  function link(n, extraClass) {
    return '<a href="' + n[0] + '" class="' + (n[0] === current ? "active " : "") + (extraClass || "") + '"><span class="ic">' + n[2] + '</span><span class="lbl">' + n[1] + "</span></a>";
  }
  function build(user) {
    var content = document.getElementById("page-content");
    var app = document.createElement("div"); app.className = "app";
    app.innerHTML =
      '<aside class="sidebar glass" id="sidebar"><div class="brand logo"><i></i><span>Trading Lab</span></div>' +
      "<nav>" + NAV.map(function (n) { return link(n); }).join("") + "</nav>" +
      '<div class="who" id="who"></div>' +
      '<button class="btn" id="collapse">Collapse</button><button class="btn" id="logout" style="margin-top:8px">Log out</button></aside>' +
      '<div class="main"><div class="mtop glass"><span class="logo"><i></i>Trading Lab</span><button class="btn" id="menu-btn">Menu</button></div>' +
      '<h1 class="title"></h1><div id="slot"></div></div>' +
      '<nav class="bottom glass-strong">' + NAV.filter(function (n) { return n[3]; }).map(function (n) { return link([n[0], n[1].split(" ")[0], n[2]]); }).join("") + "</nav>";
    document.body.appendChild(app);
    app.querySelector("h1.title").textContent = title;
    app.querySelector("#slot").appendChild(content);
    app.querySelector("#who").textContent = user.email;

    app.querySelector("#collapse").addEventListener("click", function () { document.getElementById("sidebar").classList.toggle("collapsed"); });
    app.querySelector("#logout").addEventListener("click", async function () { await window.sb.auth.signOut(); window.location.href = "login.html"; });
    app.querySelector("#menu-btn").addEventListener("click", function () {
      var s = document.createElement("div"); s.className = "sheet";
      s.innerHTML = '<div class="glass-strong"><div class="grid">' + NAV.map(function (n) { return link(n); }).join("") + '<a href="#" id="m-logout">Log out</a></div></div>';
      s.addEventListener("click", function (e) { if (e.target === s) s.remove(); });
      s.querySelector("#m-logout").addEventListener("click", async function (e) { e.preventDefault(); await window.sb.auth.signOut(); window.location.href = "login.html"; });
      document.body.appendChild(s);
    });
  }

  async function start() {
    var content = document.getElementById("page-content");
    if (!window.tlConfigured) {
      content.innerHTML = '<div class="notice bad">Setup needed: open js/config.js and paste your Supabase URL and anon key.</div>';
      return;
    }
    var r = await window.sb.auth.getSession();
    if (!r.data.session) { window.location.href = "login.html"; return; }
    build(r.data.session.user);
    if (typeof window.onShellReady === "function") window.onShellReady(r.data.session.user);
  }
  start();
})();
