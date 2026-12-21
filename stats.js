// Trading statistics. Pure maths on a list of closed trades - nothing is hardcoded.
window.TL = window.TL || {};
TL.money = function (n) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n); };
TL.summarise = function (trades) {
  var wins = trades.filter(function (t) { return Number(t.pnl) > 0; });
  var losses = trades.filter(function (t) { return Number(t.pnl) < 0; });
  var gp = wins.reduce(function (s, t) { return s + Number(t.pnl); }, 0);
  var gl = Math.abs(losses.reduce(function (s, t) { return s + Number(t.pnl); }, 0));
  var rr = trades.map(function (t) { return t.risk_reward; }).filter(function (v) { return v !== null && v !== undefined; }).map(Number);
  return {
    count: trades.length, wins: wins.length, losses: losses.length,
    winRate: trades.length ? (wins.length / trades.length) * 100 : null,
    net: gp - gl, grossProfit: gp, grossLoss: gl,
    profitFactor: gl > 0 ? gp / gl : null,
    avgRR: rr.length ? rr.reduce(function (a, b) { return a + b; }, 0) / rr.length : null
  };
};
