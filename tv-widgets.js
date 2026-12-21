// Free official TradingView widgets: ticker tape, advanced chart, market overview, market quotes.
// Prices come from TradingView. Depending on the market, data can be delayed.
window.TLW = (function () {
  var BASE = "https://s3.tradingview.com/external-embedding/";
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
  function tab(title, list) { return { title: title, originalTitle: title, symbols: list.map(function (x) { return { s: x[1], d: x[0] }; }) }; }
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
    },
    overview: function (el) {
      mount(el, "embed-widget-market-overview.js", {
        colorTheme: "dark", dateRange: "1D", showChart: true, locale: "en", isTransparent: true, showSymbolLogo: false, showFloatingTooltip: false,
        width: "100%", height: "100%", plotLineColorGrowing: "rgba(38,208,124,1)", plotLineColorFalling: "rgba(255,84,104,1)",
        gridLineColor: "rgba(255,255,255,0.05)", scaleFontColor: "rgba(138,147,166,1)",
        tabs: [
          tab("Forex", [["EUR/USD", "FX:EURUSD"], ["GBP/USD", "FX:GBPUSD"], ["USD/JPY", "FX:USDJPY"], ["AUD/USD", "FX:AUDUSD"]]),
          tab("Commodities", [["Gold", "OANDA:XAUUSD"], ["Silver", "OANDA:XAGUSD"], ["US Oil", "TVC:USOIL"], ["Brent", "TVC:UKOIL"]]),
          tab("Indices", [["Dow 30", "FOREXCOM:DJI"], ["Nasdaq 100", "FOREXCOM:NSXUSD"], ["S&P 500", "FOREXCOM:SPXUSD"], ["DAX 40", "FOREXCOM:GRXEUR"]]),
          tab("Crypto", [["Bitcoin", "BITSTAMP:BTCUSD"], ["Ethereum", "BITSTAMP:ETHUSD"], ["Solana", "COINBASE:SOLUSD"], ["XRP", "BITSTAMP:XRPUSD"]])
        ]
      });
    },
    // list = [{ s: "XAUUSD", tv: "OANDA:XAUUSD" }, ...]. Clicking a symbol opens it on our Charts page.
    quotes: function (el, name, list) {
      mount(el, "embed-widget-market-quotes.js", {
        width: "100%", height: "100%", showSymbolLogo: false, colorTheme: "dark", isTransparent: true, locale: "en",
        largeChartUrl: window.location.origin + "/charts.html",
        symbolsGroups: [{ name: name, symbols: list.map(function (x) { return { name: x.tv, displayName: x.s }; }) }]
      });
    }
  };
})();
