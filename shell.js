// The logged-in layout: sidebar (desktop), bottom bar + menu (mobile), live ticker, login check, logout.
// Each app page sets <body data-page="Title" data-nav="file.html"> and keeps its content inside <main id="page-content">.
(function () {
  var I = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    grid: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
    line: '<path d="M3 17l5-6 4 3 8-9"/><path d="M3 21h18"/>',
    swap: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>',
    bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'
  };
  function svg(name) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + I[name] + "</svg>"; }
  // [file, label, icon, show on mobile bottom bar]
  var NAV = [
    ["dashboard.html", "Home", "home", 1], ["charts.html", "Charts", "line", 1], ["paper-trading.html", "Paper Trading", "swap", 1],
    ["watchlist.html", "Watchlist", "star", 0], ["calculator.html", "Position Calculator", "calc", 0], ["journal.html", "Trading Journal", "book", 1],
    ["analytics.html", "Analytics", "bars", 0], ["daily.html", "Daily Statistics", "clock", 0], ["strategies.html", "Strategies", "layers", 0],
    ["calendar.html", "Trading Calendar", "cal", 0], ["ai-analyst.html", "AI Analyst", "spark", 0], ["settings.html", "Settings", "gear", 0]
  ];
  var current = document.body.getAttribute("data-nav");
  var title = document.body.getAttribute("data-page");

  function link(n, short) {
    return '<a href="' + n[0] + '" class="' + (n[0] === current ? "active" : "") + '">' + svg(n[2]) + '<span class="lbl">' + (short ? n[1].split(" ")[0] : n[1]) + "</span></a>";
  }
  function build(user) {
    var content = document.getElementById("page-content");
    var app = document.createElement("div"); app.className = "app";
    app.innerHTML =
      '<aside class="sidebar" id="sidebar"><div class="brand logo"><img class="logo-img" src="logo.svg" alt="" width="30" height="30"><span class="lbl">Trading Lab</span></div>' +
      "<nav>" + NAV.map(function (n) { return link(n); }).join("") + "</nav>" +
      '<div class="side-foot"><div class="who" id="who"></div><button class="btn btn-sm" id="collapse">Collapse</button><button class="btn btn-sm" id="logout">Log out</button></div></aside>' +
      '<div class="main"><div class="tape" id="tape"></div>' +
      '<header class="pagehead"><h1></h1><button class="btn btn-sm menu-btn" id="menu-btn">Menu</button></header><div id="slot"></div></div>' +
      '<nav class="bottom glass-strong">' + NAV.filter(function (n) { return n[3]; }).map(function (n) { return link(n, true); }).join("") + "</nav>";
    document.body.appendChild(app);
    app.querySelector("h1").textContent = title;
    app.querySelector("#slot").appendChild(content);
    app.querySelector("#who").textContent = user.email;
    if (window.TLW) window.TLW.tape(app.querySelector("#tape"));

    app.querySelector("#collapse").addEventListener("click", function () { document.getElementById("sidebar").classList.toggle("collapsed"); });
    app.querySelector("#logout").addEventListener("click", async function () { await window.sb.auth.signOut(); window.location.href = "login.html"; });
    app.querySelector("#menu-btn").addEventListener("click", function () {
      var s = document.createElement("div"); s.className = "sheet";
      s.innerHTML = '<div class="glass-strong"><div class="grid">' + NAV.map(function (n) { return link(n); }).join("") + '<a href="#" id="m-logout">' + svg("gear") + "Log out</a></div></div>";
      s.addEventListener("click", function (e) { if (e.target === s) s.remove(); });
      s.querySelector("#m-logout").addEventListener("click", async function (e) { e.preventDefault(); await window.sb.auth.signOut(); window.location.href = "login.html"; });
      document.body.appendChild(s);
    });
  }

  async function start() {
    var content = document.getElementById("page-content");
    if (!window.tlConfigured) {
      content.innerHTML = '';
      var n = document.createElement('div'); n.className = 'notice bad'; n.style.margin = '20px'; n.textContent = window.tlProblem; content.appendChild(n);
      return;
    }
    var r = await window.sb.auth.getSession();
    if (!r.data.session) { window.location.href = "login.html"; return; }
    build(r.data.session.user);
    if (typeof window.onShellReady === "function") window.onShellReady(r.data.session.user);
  }
  start();
})();
