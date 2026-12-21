// Home page. Everything about YOUR account comes from your own rows in Supabase (protected by row level security).
// Market panels use real data: TradingView widgets, Binance live prices, and the clock for sessions.
(function () {
  var BALANCES = [1000, 5000, 10000, 25000, 50000, 100000];
  var WIDGETS = [["checklist", "Getting started"], ["market", "Market overview"], ["activity", "Recent activity"], ["live", "Live crypto prices"], ["sessions", "Trading sessions"], ["watch", "My watchlist"]];
  var root = document.getElementById("dash");
  var liveSub = null;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function store(key, def) { try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function put(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function tone(n) { return n > 0 ? "gain" : n < 0 ? "loss" : ""; }
  function card(label, value, cls) { return '<div class="stat glass"><small>' + label + '</small><b class="num ' + (cls || "") + '">' + value + "</b></div>"; }
  function dash(v) { return v === null ? "-" : v; }

  /* ---------- frame ---------- */
  function frame(user) {
    var meta = user.user_metadata || {};
    var name = (meta.full_name || "").trim() || (user.email || "trader").split("@")[0];
    root.innerHTML =
      '<div class="panel glass greet"><div><h2 id="hello"></h2><p class="muted" id="today"></p></div>' +
      '<div class="greet-actions"><a class="btn btn-primary" href="charts.html">Open charts</a><a class="btn" href="watchlist.html">My watchlist</a><button class="btn" id="cust" type="button">Customise</button></div></div>' +
      '<div class="panel glass" id="custbox" style="display:none"></div>' +
      '<div id="acct"></div>' +
      '<div class="hgrid"><div class="hcol">' +
      '<section class="panel glass" data-w="checklist"><h3>Getting started</h3><div id="check"><p class="muted">Loading...</p></div></section>' +
      '<section class="panel glass" data-w="market"><h3>Market overview</h3><div class="widgetbox" id="mkt"></div><p class="credit">Prices by TradingView. Some data may be delayed.</p></section>' +
      '<section class="panel glass" data-w="activity"><h3>Recent trading activity</h3><div id="recent"><p class="muted">Loading...</p></div></section>' +
      '</div><div class="hcol">' +
      '<section class="panel glass" data-w="live"><h3>Live crypto <span class="badge" id="livestate">connecting</span></h3><div id="live"></div><p class="credit">Real-time from Binance (USDT pairs).</p></section>' +
      '<section class="panel glass" data-w="sessions"><h3>Trading sessions</h3><div id="sess"></div><p class="credit">Typical business hours. Holidays not included.</p></section>' +
      '<section class="panel glass" data-w="watch"><h3>My watchlist</h3><div id="wprev"><p class="muted">Loading...</p></div></section>' +
      "</div></div>";
    $("hello").textContent = "Welcome back, " + name;
    $("today").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    customise();
    if (window.TLW) TLW.overview($("mkt"));
    sessionsPanel(); setInterval(sessionsPanel, 30000);
    livePanel();
  }

  /* ---------- customise (show / hide panels) ---------- */
  function applyHidden() {
    var hidden = store("tl_home_hidden", []);
    Array.prototype.forEach.call(root.querySelectorAll("[data-w]"), function (p) { p.style.display = hidden.indexOf(p.getAttribute("data-w")) !== -1 ? "none" : ""; });
  }
  function customise() {
    var box = $("custbox");
    box.appendChild(el("h3", "", "Choose what to show on Home"));
    var row = el("div", "chips"); box.appendChild(row);
    var hidden = store("tl_home_hidden", []);
    WIDGETS.forEach(function (w) {
      var lab = el("label", "chk"), cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = hidden.indexOf(w[0]) === -1;
      cb.addEventListener("change", function () {
        var h = store("tl_home_hidden", []).filter(function (k) { return k !== w[0]; });
        if (!cb.checked) h.push(w[0]);
        put("tl_home_hidden", h); applyHidden();
      });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(" " + w[1])); row.appendChild(lab);
    });
    $("cust").addEventListener("click", function () { box.style.display = box.style.display === "none" ? "" : "none"; });
    applyHidden();
  }

  /* ---------- sessions (clock based) ---------- */
  function sessionsPanel() {
    var box = $("sess"); box.innerHTML = "";
    MD.sessions().forEach(function (s) {
      var r = el("div", "srow");
      r.appendChild(el("span", "dot " + (s.open ? "on" : "")));
      r.appendChild(el("span", "sname", s.name));
      r.appendChild(el("span", "muted", s.open ? "Open" : "Closed"));
      r.appendChild(el("span", "num muted sright", s.time));
      box.appendChild(r);
    });
  }

  /* ---------- live crypto (Binance WebSocket) ---------- */
  function livePanel() {
    var PAIRS = [["BTCUSDT", "Bitcoin"], ["ETHUSDT", "Ethereum"], ["SOLUSDT", "Solana"]], cells = {};
    var box = $("live");
    PAIRS.forEach(function (p) {
      var r = el("div", "lrow"), nm = el("div", "lname"); nm.appendChild(el("b", "", p[0].replace("USDT", "/USDT"))); nm.appendChild(el("small", "muted", p[1]));
      var price = el("span", "num lprice", "-"), chg = el("span", "num lchg muted", "-");
      r.appendChild(nm); r.appendChild(price); r.appendChild(chg); box.appendChild(r); cells[p[0]] = { price: price, chg: chg };
    });
    var st = $("livestate"), prev = {};
    liveSub = MD.binance.subscribe(PAIRS.map(function (p) { return p[0]; }), function (t) {
      var c = cells[t.pair]; if (!c) return;
      c.price.textContent = t.price.toLocaleString("en-US", { maximumFractionDigits: t.price < 10 ? 4 : 2 });
      c.price.className = "num lprice " + (prev[t.pair] !== undefined ? (t.price > prev[t.pair] ? "gain" : t.price < prev[t.pair] ? "loss" : "") : "");
      prev[t.pair] = t.price;
      c.chg.textContent = (t.changePct > 0 ? "+" : "") + t.changePct.toFixed(2) + "%"; c.chg.className = "num lchg " + tone(t.changePct);
    }, function (s) { st.textContent = s === "live" ? "live" : s; st.className = "badge " + (s === "live" ? "ok" : ""); });
    window.addEventListener("beforeunload", function () { if (liveSub) liveSub.close(); });
  }

  /* ---------- account ---------- */
  function renderCreate(user) {
    var acct = $("acct");
    acct.innerHTML = '<div class="panel glass"><h3>Create your demo account</h3><p>Pick your starting virtual balance. You can reset it later.</p>' +
      '<div class="chips" id="chips"></div><label style="max-width:260px">Or a custom amount<input class="field" id="custom" type="number" min="100" step="100" placeholder="e.g. 15000"></label>' +
      '<button class="btn btn-primary" id="create">Create account</button><div id="cmsg" class="err"></div></div>';
    var chosen = 10000, chips = $("chips");
    BALANCES.forEach(function (b) {
      var btn = el("button", "btn" + (b === chosen ? " btn-primary" : ""), TL.money(b));
      btn.addEventListener("click", function () { chosen = b; $("custom").value = ""; Array.prototype.forEach.call(chips.children, function (c) { c.className = "btn"; }); btn.className = "btn btn-primary"; });
      chips.appendChild(btn);
    });
    $("create").addEventListener("click", async function () {
      var c = parseFloat($("custom").value), amount = isNaN(c) ? chosen : c, msg = $("cmsg");
      if (!(amount >= 100)) { msg.textContent = "Enter at least 100."; return; }
      var r = await sb.from("trading_accounts").insert({ user_id: user.id, name: "Demo account", currency: "USD", initial_balance: amount, balance: amount });
      if (r.error) { msg.textContent = r.error.message; return; }
      window.location.reload();
    });
  }

  function renderRecent(trades) {
    var recent = $("recent"); recent.innerHTML = "";
    if (!trades.length) { recent.appendChild(el("p", "", "No closed trades yet. They appear here once the paper trading engine is added.")); return; }
    var tbl = document.createElement("table"); tbl.innerHTML = "<tr><th>Symbol</th><th>Side</th><th>P&L</th><th>Closed</th></tr>";
    trades.slice(0, 8).forEach(function (x) {
      var tr = document.createElement("tr");
      [x.symbol, x.side, TL.money(Number(x.pnl)), new Date(x.closed_at).toLocaleString()].forEach(function (val, i) {
        var td = el("td", i === 2 ? "num " + tone(Number(x.pnl)) : "", val); tr.appendChild(td);
      });
      tbl.appendChild(tr);
    });
    recent.appendChild(tbl);
  }

  async function renderStats(account) {
    var t = await sb.from("trades").select("symbol,side,pnl,risk_reward,closed_at").eq("account_id", account.id).order("closed_at", { ascending: false });
    var p = await sb.from("positions").select("id", { count: "exact", head: true }).eq("account_id", account.id).eq("status", "open");
    if (t.error || p.error) { $("acct").textContent = "Could not load data: " + (t.error || p.error).message; return 0; }
    var trades = t.data, s = TL.summarise(trades), today = new Date().toDateString();
    var todayPnl = trades.filter(function (x) { return new Date(x.closed_at).toDateString() === today; }).reduce(function (a, x) { return a + Number(x.pnl); }, 0);
    $("acct").innerHTML = '<div class="stats">' +
      card("Account balance", TL.money(Number(account.balance))) + card("Net profit and loss", TL.money(s.net), tone(s.net)) +
      card("Today's P&L", TL.money(todayPnl), tone(todayPnl)) + card("Open positions", String(p.count || 0)) +
      card("Total trades", s.count + ' <span class="muted" style="font-size:12px">' + s.wins + "W / " + s.losses + "L</span>") +
      card("Win rate", dash(s.winRate === null ? null : s.winRate.toFixed(1) + "%")) +
      card("Profit factor", dash(s.profitFactor === null ? null : s.profitFactor.toFixed(2))) +
      card("Avg risk-to-reward", dash(s.avgRR === null ? null : s.avgRR.toFixed(2))) + "</div>";
    renderRecent(trades);
    return trades.length + (p.count || 0);
  }

  /* ---------- getting-started checklist (from real data) ---------- */
  async function checklist(hasAccount, activity) {
    var w = await sb.from("watchlist_symbols").select("id", { count: "exact", head: true });
    var j = await sb.from("journal_entries").select("id", { count: "exact", head: true });
    var visited = false; try { visited = localStorage.getItem("tl_visited_chart") === "1"; } catch (e) {}
    var items = [
      ["Create your demo account", hasAccount, "dashboard.html", false],
      ["Add instruments to a watchlist", (w.count || 0) > 0, "watchlist.html", false],
      ["Explore a live chart", visited, "charts.html", false],
      ["Place your first paper trade", activity > 0, "paper-trading.html", true],
      ["Write a journal entry", (j.count || 0) > 0, "journal.html", true]
    ];
    var done = items.filter(function (i) { return i[1]; }).length, box = $("check"); box.innerHTML = "";
    var bar = el("div", "progress"), fill = el("i"); fill.style.width = (done / items.length * 100) + "%"; bar.appendChild(fill);
    box.appendChild(el("p", "muted", done + " of " + items.length + " done")); box.appendChild(bar);
    items.forEach(function (i) {
      var a = el("a", "citem" + (i[1] ? " done" : "")); a.href = i[2];
      a.appendChild(el("span", "tick", i[1] ? "\u2713" : "")); a.appendChild(el("span", "", i[0]));
      if (!i[1] && i[3]) a.appendChild(el("span", "badge", "Soon"));
      box.appendChild(a);
    });
  }

  /* ---------- watchlist preview ---------- */
  async function watchPreview() {
    var box = $("wprev"); box.innerHTML = "";
    var l = await sb.from("watchlists").select("id,name").order("created_at");
    if (l.error || !l.data.length) { box.appendChild(el("p", "", "You have no watchlist yet.")); var a = el("a", "btn btn-sm", "Create one"); a.href = "watchlist.html"; a.style.marginTop = "10px"; box.appendChild(a); return; }
    var saved = null; try { saved = localStorage.getItem("tl_active_list"); } catch (e) {}
    var list = l.data.filter(function (x) { return x.id === saved; })[0] || l.data[0];
    var s = await sb.from("watchlist_symbols").select("symbol").eq("watchlist_id", list.id).order("created_at");
    box.appendChild(el("p", "muted", list.name));
    var chips = el("div", "chips");
    (s.data || []).forEach(function (x) { var inst = findInstrument(x.symbol), a = el("a", "btn btn-sm", x.symbol); a.href = "charts.html?symbol=" + encodeURIComponent(x.symbol); if (inst) a.title = inst.n; chips.appendChild(a); });
    if (!(s.data || []).length) chips.appendChild(el("span", "muted", "This list is empty."));
    box.appendChild(chips);
  }

  window.onShellReady = async function (user) {
    frame(user);
    watchPreview();
    var r = await sb.from("trading_accounts").select("*").eq("is_active", true).order("created_at").limit(1);
    if (r.error) { $("acct").textContent = "Could not load your account: " + r.error.message + " (Did you run the SQL files?)"; $("recent").textContent = ""; checklist(false, 0); return; }
    if (!r.data.length) { renderCreate(user); $("recent").innerHTML = ""; $("recent").appendChild(el("p", "", "Create your demo account to start.")); checklist(false, 0); return; }
    var activity = await renderStats(r.data[0]);
    checklist(true, activity);
  };
})();
