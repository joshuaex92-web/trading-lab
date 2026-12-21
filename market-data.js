// Market data layer. Each data source is a separate "provider" so any of them can be swapped later.
//   - binance : real-time crypto prices over WebSocket (free, no key)
//   - sessions/status : which markets are open, worked out from the clock (no data feed needed)
// Forex, gold, indices and stocks are shown through TradingView widgets (free, no key, may be delayed).
// A keyed provider for the paper-trading engine is added in Phase 4.
window.MD = (function () {
  function parts(tz, date) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }), p = {};
    f.formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    return { wd: p.weekday, h: +p.hour, m: +p.minute, mins: +p.hour * 60 + +p.minute };
  }
  var SESSIONS = [
    { name: "Sydney", tz: "Australia/Sydney", open: 8, close: 17 }, { name: "Tokyo", tz: "Asia/Tokyo", open: 9, close: 18 },
    { name: "London", tz: "Europe/London", open: 8, close: 17 }, { name: "New York", tz: "America/New_York", open: 8, close: 17 }
  ];
  function sessions(date) {
    date = date || new Date();
    return SESSIONS.map(function (s) {
      var p = parts(s.tz, date), weekday = p.wd !== "Sat" && p.wd !== "Sun";
      var pad = function (n) { return (n < 10 ? "0" : "") + n; };
      return { name: s.name, open: weekday && p.mins >= s.open * 60 && p.mins < s.close * 60, time: pad(p.h) + ":" + pad(p.m) };
    });
  }
  // Is the market for this instrument type open? Typical hours only; holidays are not included.
  function status(type, date) {
    date = date || new Date();
    if (type === "crypto") return { open: true, label: "Open 24/7" };
    var ny = parts("America/New_York", date);
    if (type === "stocks") {
      var o = ny.wd !== "Sat" && ny.wd !== "Sun" && ny.mins >= 570 && ny.mins < 960;
      return { open: o, label: o ? "US market open" : "US market closed" };
    }
    // forex, commodities, indices (CFD): Sunday 17:00 to Friday 17:00 New York time
    var closed = ny.wd === "Sat" || (ny.wd === "Fri" && ny.mins >= 1020) || (ny.wd === "Sun" && ny.mins < 1020);
    return { open: !closed, label: closed ? "Closed (weekend)" : "Open" };
  }
  var binance = {
    // pairs like ["BTCUSDT","ETHUSDT"]. onTick({pair,price,changePct,high,low,time}); onState("connecting"|"live"|"reconnecting")
    subscribe: function (pairs, onTick, onState) {
      var ws, closed = false, retry = 0;
      function connect() {
        onState("connecting");
        try { ws = new WebSocket("wss://stream.binance.com:9443/stream?streams=" + pairs.map(function (p) { return p.toLowerCase() + "@ticker"; }).join("/")); }
        catch (e) { onState("reconnecting"); return; }
        ws.onopen = function () { retry = 0; onState("live"); };
        ws.onmessage = function (e) {
          try { var d = JSON.parse(e.data).data; onTick({ pair: d.s, price: +d.c, changePct: +d.P, high: +d.h, low: +d.l, time: d.E }); } catch (x) {}
        };
        ws.onclose = function () { if (closed) return; onState("reconnecting"); setTimeout(connect, Math.min(30000, 1000 * Math.pow(2, retry++))); };
        ws.onerror = function () { try { ws.close(); } catch (x) {} };
      }
      connect();
      return { close: function () { closed = true; try { ws.close(); } catch (x) {} } };
    }
  };
  return { sessions: sessions, status: status, binance: binance };
})();
