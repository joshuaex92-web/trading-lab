// Charts page: pick an instrument and timeframe, view a real TradingView chart, go full screen.
// Opens on ?symbol=XAUUSD (links from Home and Watchlist) and shows your watchlist instruments as quick buttons.
(function () {
  var FRAMES = [["1m", "1"], ["5m", "5"], ["15m", "15"], ["30m", "30"], ["1H", "60"], ["4H", "240"], ["D", "D"], ["W", "W"], ["M", "M"]];
  var params = new URLSearchParams(window.location.search);
  var asked = params.get("tvwidgetsymbol") || params.get("symbol");
  var found = asked ? findInstrument(asked) : null;
  var current = { symbol: found ? found.tv : (asked && asked.indexOf(":") > 0 ? asked : TLW.symbols[0][1]), interval: "15" };
  var box = document.getElementById("chart");
  try { localStorage.setItem("tl_visited_chart", "1"); } catch (e) {}

  function draw() { TLW.chart(box, current.symbol, current.interval); }
  function group(el, items, key, isActive) {
    items.forEach(function (it) {
      var b = document.createElement("button"); b.className = "btn btn-sm" + (isActive(it) ? " on" : ""); b.textContent = it[0]; b.type = "button";
      b.addEventListener("click", function () {
        current[key] = it[1];
        Array.prototype.forEach.call(document.querySelectorAll("#symbols .btn, #mine .btn"), function (c) { if (key === "symbol") c.classList.remove("on"); });
        if (key === "interval") Array.prototype.forEach.call(el.children, function (c) { c.classList.remove("on"); });
        b.classList.add("on"); draw();
      });
      el.appendChild(b);
    });
  }
  async function myList() {
    try {
      var l = await sb.from("watchlists").select("id,name").order("created_at");
      if (l.error || !l.data.length) return;
      var saved = null; try { saved = localStorage.getItem("tl_active_list"); } catch (e) {}
      var list = l.data.filter(function (x) { return x.id === saved; })[0] || l.data[0];
      var s = await sb.from("watchlist_symbols").select("symbol").eq("watchlist_id", list.id).order("created_at");
      var rows = (s.data || []).map(function (r) { var i = findInstrument(r.symbol); return i ? [i.s, i.tv] : null; }).filter(Boolean);
      if (!rows.length) return;
      var mine = document.getElementById("mine"); mine.style.display = "";
      var lab = document.createElement("span"); lab.className = "muted"; lab.style.marginRight = "6px"; lab.textContent = list.name + ":"; mine.appendChild(lab);
      group(mine, rows, "symbol", function (it) { return it[1] === current.symbol; });
    } catch (e) {}
  }
  window.onShellReady = function () {
    group(document.getElementById("symbols"), TLW.symbols, "symbol", function (it) { return it[1] === current.symbol; });
    group(document.getElementById("frames"), FRAMES, "interval", function (it) { return it[1] === current.interval; });
    document.getElementById("full").addEventListener("click", function () { if (box.requestFullscreen) box.requestFullscreen(); });
    draw(); myList();
  };
})();
