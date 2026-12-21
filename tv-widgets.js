// Free official TradingView widgets: live ticker tape and advanced chart.
// Prices come from TradingView. Depending on the market, data can be delayed.
window.TLW = (function () {
  var BASE = "https://s3.tradingview.com/external-embedding/";
  // Our 8 starter instruments -> TradingView symbol names
  var SYMBOLS = [
    ["XAUUSD", "OANDA:XAUUSD"], ["EURUSD", "FX:EURUSD"], ["GBPUSD", "FX:GBPUSD"], ["USDJPY", "FX:USDJPY"],
    ["US30", "FOREXCOM:DJI"], ["NAS100", "FOREXCOM:NSXUSD"], ["BTCUSD", "BITSTAMP:BTCUSD"], ["ETHUSD", "BITSTAMP:ETHUSD"]
  ];
  function mount(el, file, cfg) {
    el.innerHTML = "";
    var box = document.createElement("div"); box.className = "tradingview-widget-container"; box.style.cssText = "height:100%;width:100%";
    var inner = document.createElement("div"); inner.className = "tradingview-widget-container__widget"; inner.style.cssText = "height:100%;width:100%";
    var s = document.createElement("script"); s.src = BASE + file; s.async = true; s.innerHTML = JSON.stringify(cfg);
    box.appendChild(inner); box.appendChild(s); el.appendChild(box);
  }
  return {
    symbols: SYMBOLS,
    tape: function (el) {
      mount(el, "embed-widget-ticker-tape.js", {
        symbols: SYMBOLS.map(function (x) { return { proName: x[1], title: x[0] }; }),
        showSymbolLogo: false, colorTheme: "dark", isTransparent: true, displayMode: "adaptive", locale: "en"
      });
    },
    chart: function (el, tvSymbol, interval) {
      mount(el, "embed-widget-advanced-chart.js", {
        autosize: true, symbol: tvSymbol, interval: interval, timezone: "Etc/UTC", theme: "dark", style: "1", locale: "en",
        backgroundColor: "#0b0d12", gridColor: "rgba(255,255,255,0.05)", allow_symbol_change: true, hide_side_toolbar: false,
        withdateranges: true, save_image: true, calendar: false, support_host: "https://www.tradingview.com"
      });
    }
  };
})();
