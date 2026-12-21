// Charts page: pick an instrument and timeframe, view a real TradingView chart, go full screen.
(function () {
  var FRAMES = [["1m", "1"], ["5m", "5"], ["15m", "15"], ["30m", "30"], ["1H", "60"], ["4H", "240"], ["D", "D"], ["W", "W"], ["M", "M"]];
  var current = { symbol: TLW.symbols[0][1], interval: "15" };
  var box = document.getElementById("chart");

  function draw() { TLW.chart(box, current.symbol, current.interval); }
  function group(el, items, key, isActive) {
    items.forEach(function (it) {
      var b = document.createElement("button"); b.className = "btn btn-sm" + (isActive(it) ? " on" : ""); b.textContent = it[0];
      b.addEventListener("click", function () {
        current[key] = it[1];
        Array.prototype.forEach.call(el.children, function (c) { c.classList.remove("on"); }); b.classList.add("on");
        draw();
      });
      el.appendChild(b);
    });
  }
  window.onShellReady = function () {
    group(document.getElementById("symbols"), TLW.symbols, "symbol", function (it) { return it[1] === current.symbol; });
    group(document.getElementById("frames"), FRAMES, "interval", function (it) { return it[1] === current.interval; });
    document.getElementById("full").addEventListener("click", function () { if (box.requestFullscreen) box.requestFullscreen(); });
    draw();
  };
})();
