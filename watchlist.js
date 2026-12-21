// Watchlists: create several lists, search and add instruments, remove them. Saved to YOUR account in Supabase.
// Live prices and % change come from the TradingView quotes widget (real data, may be delayed).
(function () {
  var root = document.getElementById("wl");
  var user = null, lists = [], active = null, items = [], showNew = false, query = "", market = "all", flashTimer = null;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function getActive() { try { return localStorage.getItem("tl_active_list"); } catch (e) { return null; } }
  function setActive(id) { active = id; try { localStorage.setItem("tl_active_list", id); } catch (e) {} }
  function listName() { var l = lists.filter(function (x) { return x.id === active; })[0]; return l ? l.name : ""; }
  function flash(msg, bad) {
    var f = document.getElementById("flash"); if (!f) return;
    f.className = "notice" + (bad ? " bad" : ""); f.textContent = msg; f.style.display = "block";
    clearTimeout(flashTimer); flashTimer = setTimeout(function () { f.style.display = "none"; }, 4000);
  }

  async function init(u) {
    user = u;
    root.innerHTML = ""; root.appendChild(el("div", "notice", "")); root.firstChild.id = "flash"; root.firstChild.style.display = "none";
    var r = await sb.from("watchlists").select("*").order("created_at");
    if (r.error) { flash("Could not load your watchlists: " + r.error.message + " (Did you run the SQL files?)", true); return; }
    lists = r.data;
    var saved = getActive();
    active = lists.filter(function (l) { return l.id === saved; })[0] ? saved : (lists[0] ? lists[0].id : null);
    await loadItems(); render();
  }
  async function loadItems() {
    items = [];
    if (!active) return;
    var r = await sb.from("watchlist_symbols").select("*").eq("watchlist_id", active).order("created_at");
    if (r.error) { flash(r.error.message, true); return; }
    items = r.data;
  }

  function render() {
    var flashBox = document.getElementById("flash");
    root.innerHTML = ""; root.appendChild(flashBox);
    if (!lists.length) { root.appendChild(createCard(true)); return; }
    var bar = el("div", "toolbar");
    lists.forEach(function (l) {
      var b = el("button", "btn btn-sm" + (l.id === active ? " on" : ""), l.name);
      b.addEventListener("click", async function () { setActive(l.id); showNew = false; await loadItems(); render(); });
      bar.appendChild(b);
    });
    var nb = el("button", "btn btn-sm", "+ New list"); nb.addEventListener("click", function () { showNew = !showNew; render(); }); bar.appendChild(nb);
    root.appendChild(bar);
    if (showNew) root.appendChild(createCard(false));
    var grid = el("div", "wl-grid"); grid.appendChild(managePanel()); grid.appendChild(pricesPanel()); root.appendChild(grid);
    paintRes(); paintRows(); mountQuotes();
  }

  function createCard(first) {
    var p = el("div", "panel glass");
    p.appendChild(el("h3", "", first ? "Create your first watchlist" : "New watchlist"));
    p.appendChild(el("p", "muted", "A watchlist is a list of instruments you follow. You can make as many as you like."));
    var lab = el("label", "", "List name"); lab.style.marginTop = "12px"; lab.style.maxWidth = "320px";
    var inp = el("input", "field"); inp.maxLength = 40; inp.value = first ? "My Watchlist" : ""; inp.placeholder = "e.g. Gold and forex"; lab.appendChild(inp); p.appendChild(lab);
    var seedLab = el("label", "chk"), seed = document.createElement("input"); seed.type = "checkbox"; seed.checked = true;
    seedLab.appendChild(seed); seedLab.appendChild(document.createTextNode(" Start with the 8 popular instruments (Gold, EURUSD, GBPUSD, USDJPY, US30, NAS100, BTCUSD, ETHUSD)")); p.appendChild(seedLab);
    var go = el("button", "btn btn-primary", "Create list"); go.type = "button"; go.style.marginTop = "12px";
    go.addEventListener("click", async function () {
      var name = inp.value.trim(); if (!name) { flash("Give your list a name.", true); return; }
      go.disabled = true;
      var r = await sb.from("watchlists").insert({ user_id: user.id, name: name }).select().single();
      if (r.error) { flash(r.error.message, true); go.disabled = false; return; }
      lists.push(r.data); setActive(r.data.id);
      if (seed.checked) {
        var rows = STARTERS.map(function (s) { return { user_id: user.id, watchlist_id: r.data.id, symbol: s }; });
        var sr = await sb.from("watchlist_symbols").insert(rows); if (sr.error) flash(sr.error.message, true);
      }
      showNew = false; await loadItems(); render();
    });
    p.appendChild(go);
    return p;
  }

  function managePanel() {
    var p = el("section", "panel glass");
    var head = el("div", "phead"); head.appendChild(el("h3", "", listName()));
    var del = el("button", "btn btn-sm", "Delete list"); del.type = "button";
    del.addEventListener("click", async function () {
      if (!window.confirm('Delete the list "' + listName() + '"? This cannot be undone.')) return;
      var r = await sb.from("watchlists").delete().eq("id", active);
      if (r.error) { flash(r.error.message, true); return; }
      lists = lists.filter(function (l) { return l.id !== active; }); active = lists[0] ? lists[0].id : null;
      if (active) setActive(active); await loadItems(); render();
    });
    head.appendChild(del); p.appendChild(head);

    p.appendChild(el("p", "muted", "Add instruments"));
    var q = el("input", "field"); q.placeholder = "Search by name or symbol, e.g. gold, EUR, Tesla"; q.value = query; q.style.marginTop = "8px";
    q.addEventListener("input", function () { query = q.value; paintRes(); }); p.appendChild(q);
    var mk = el("div", "toolbar"); mk.style.margin = "10px 0";
    [["all", "All"]].concat(Object.keys(MARKETS).map(function (k) { return [k, MARKETS[k]]; })).forEach(function (m) {
      var b = el("button", "btn btn-sm" + (m[0] === market ? " on" : ""), m[1]); b.type = "button";
      b.addEventListener("click", function () { market = m[0]; Array.prototype.forEach.call(mk.children, function (c) { c.classList.remove("on"); }); b.classList.add("on"); paintRes(); });
      mk.appendChild(b);
    });
    p.appendChild(mk);
    var res = el("div", "results"); res.id = "res"; p.appendChild(res);
    p.appendChild(el("p", "muted", "In this list")).style.marginTop = "16px";
    var rows = el("div", "results"); rows.id = "rows"; p.appendChild(rows);
    return p;
  }

  function paintRes() {
    var box = document.getElementById("res"); if (!box) return; box.innerHTML = "";
    var have = {}; items.forEach(function (i) { have[i.symbol] = true; });
    var qq = query.trim().toLowerCase();
    var found = INSTRUMENTS.filter(function (x) { return (market === "all" || x.m === market) && (!qq || x.s.toLowerCase().indexOf(qq) !== -1 || x.n.toLowerCase().indexOf(qq) !== -1); }).slice(0, 8);
    if (!found.length) { box.appendChild(el("p", "muted", "No instruments match.")); return; }
    found.forEach(function (x) {
      var r = el("div", "irow"), t = el("div", "iname"); t.appendChild(el("b", "", x.s)); t.appendChild(el("small", "muted", x.n + " \u00B7 " + MARKETS[x.m]));
      var b = el("button", "btn btn-sm", have[x.s] ? "Added" : "Add"); b.type = "button"; b.disabled = !!have[x.s];
      b.addEventListener("click", async function () {
        b.disabled = true;
        var r2 = await sb.from("watchlist_symbols").insert({ user_id: user.id, watchlist_id: active, symbol: x.s });
        if (r2.error) { flash(r2.error.code === "23505" ? x.s + " is already in this list." : r2.error.message, true); return; }
        await loadItems(); paintRes(); paintRows(); mountQuotes();
      });
      r.appendChild(t); r.appendChild(b); box.appendChild(r);
    });
  }

  function paintRows() {
    var box = document.getElementById("rows"); if (!box) return; box.innerHTML = "";
    if (!items.length) { box.appendChild(el("p", "muted", "This list is empty. Search above and press Add.")); return; }
    items.forEach(function (it) {
      var inst = findInstrument(it.symbol), r = el("div", "irow"), t = el("div", "iname");
      var st = inst ? MD.status(inst.m) : null;
      var line = el("b", "", it.symbol); t.appendChild(line);
      if (inst) { var sm = el("small", "muted"); sm.appendChild(el("span", "dot " + (st.open ? "on" : ""))); sm.appendChild(document.createTextNode(" " + inst.n + " \u00B7 " + st.label)); t.appendChild(sm); }
      var acts = el("div", "iacts"), c = el("a", "btn btn-sm", "Chart"); c.href = "charts.html?symbol=" + encodeURIComponent(it.symbol);
      var d = el("button", "btn btn-sm", "Remove"); d.type = "button";
      d.addEventListener("click", async function () {
        d.disabled = true;
        var r2 = await sb.from("watchlist_symbols").delete().eq("id", it.id);
        if (r2.error) { flash(r2.error.message, true); d.disabled = false; return; }
        await loadItems(); paintRes(); paintRows(); mountQuotes();
      });
      acts.appendChild(c); acts.appendChild(d); r.appendChild(t); r.appendChild(acts); box.appendChild(r);
    });
  }

  function pricesPanel() {
    var p = el("section", "panel glass"); p.appendChild(el("h3", "", "Live prices"));
    var box = el("div", "widgetbox"); box.id = "quotes"; p.appendChild(box);
    p.appendChild(el("p", "credit", "Prices and daily % change by TradingView. Click a symbol to open it on the Charts page. Some data may be delayed."));
    return p;
  }
  function mountQuotes() {
    var box = document.getElementById("quotes"); if (!box) return;
    var list = items.map(function (i) { var x = findInstrument(i.symbol); return x ? { s: x.s, tv: x.tv } : null; }).filter(Boolean);
    if (!list.length) { box.style.height = "auto"; box.innerHTML = ""; box.appendChild(el("p", "muted", "Add instruments to see their live prices here.")); return; }
    box.style.height = Math.min(720, Math.max(260, 110 + list.length * 40)) + "px";
    TLW.quotes(box, listName(), list);
  }

  window.onShellReady = init;
})();
