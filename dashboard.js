// Overview page. Everything shown comes from YOUR rows in Supabase (protected by row level security).
(function () {
  var BALANCES = [1000, 5000, 10000, 25000, 50000, 100000];
  var root = document.getElementById("dash");

  function card(label, value, cls) { return '<div class="stat glass"><small>' + label + '</small><b class="num ' + (cls || "") + '">' + value + "</b></div>"; }
  function dash(v) { return v === null ? "-" : v; }

  function renderCreate(user) {
    root.innerHTML = '<div class="panel glass"><h3>Create your demo account</h3><p>Pick your starting virtual balance. You can reset it later.</p>' +
      '<div class="chips" id="chips"></div><label style="max-width:260px">Or a custom amount<input class="field" id="custom" type="number" min="100" step="100" placeholder="e.g. 15000"></label>' +
      '<button class="btn btn-primary" id="create">Create account</button><div id="cmsg" class="err"></div></div>';
    var chosen = 10000, chips = document.getElementById("chips");
    BALANCES.forEach(function (b) {
      var btn = document.createElement("button"); btn.className = "btn"; btn.textContent = TL.money(b);
      btn.addEventListener("click", function () { chosen = b; document.getElementById("custom").value = ""; Array.prototype.forEach.call(chips.children, function (c) { c.className = "btn"; }); btn.className = "btn btn-primary"; });
      chips.appendChild(btn);
    });
    document.getElementById("create").addEventListener("click", async function () {
      var c = parseFloat(document.getElementById("custom").value); var amount = isNaN(c) ? chosen : c;
      var msg = document.getElementById("cmsg");
      if (!(amount >= 100)) { msg.textContent = "Enter at least 100."; return; }
      var r = await sb.from("trading_accounts").insert({ user_id: user.id, name: "Demo account", currency: "USD", initial_balance: amount, balance: amount });
      if (r.error) { msg.textContent = r.error.message; return; }
      window.location.reload();
    });
  }

  async function renderDash(account) {
    var t = await sb.from("trades").select("symbol,side,pnl,risk_reward,closed_at").eq("account_id", account.id).order("closed_at", { ascending: false });
    var p = await sb.from("positions").select("id", { count: "exact", head: true }).eq("account_id", account.id).eq("status", "open");
    if (t.error || p.error) { root.textContent = "Could not load data: " + (t.error || p.error).message; return; }
    var trades = t.data, s = TL.summarise(trades);
    var today = new Date().toDateString();
    var todayPnl = trades.filter(function (x) { return new Date(x.closed_at).toDateString() === today; }).reduce(function (a, x) { return a + Number(x.pnl); }, 0);
    var tone = function (n) { return n > 0 ? "gain" : n < 0 ? "loss" : ""; };
    root.innerHTML = '<div class="stats">' +
      card("Account balance", TL.money(Number(account.balance))) + card("Net profit and loss", TL.money(s.net), tone(s.net)) +
      card("Today's P&L", TL.money(todayPnl), tone(todayPnl)) + card("Open positions", String(p.count || 0)) +
      card("Total trades", s.count + ' <span class="muted" style="font-size:12px">' + s.wins + "W / " + s.losses + "L</span>") +
      card("Win rate", dash(s.winRate === null ? null : s.winRate.toFixed(1) + "%")) +
      card("Profit factor", dash(s.profitFactor === null ? null : s.profitFactor.toFixed(2))) +
      card("Avg risk-to-reward", dash(s.avgRR === null ? null : s.avgRR.toFixed(2))) + "</div>" +
      '<div class="cols"><div class="panel glass" id="recent"><h3>Recent trading activity</h3></div>' +
      '<div class="panel glass"><h3>Performance chart</h3><p>The equity curve is added with Analytics. It needs closed trades to draw.</p></div></div>';
    var recent = document.getElementById("recent");
    if (!trades.length) { var e = document.createElement("p"); e.textContent = "No closed trades yet. They appear here once the paper trading engine is added."; recent.appendChild(e); return; }
    var tbl = document.createElement("table"); tbl.innerHTML = "<tr><th>Symbol</th><th>Side</th><th>P&L</th><th>Closed</th></tr>";
    trades.slice(0, 8).forEach(function (x) {
      var tr = document.createElement("tr");
      [x.symbol, x.side, TL.money(Number(x.pnl)), new Date(x.closed_at).toLocaleString()].forEach(function (val, i) {
        var td = document.createElement("td"); td.textContent = val; if (i === 2) td.className = "num " + tone(Number(x.pnl)); tr.appendChild(td);
      });
      tbl.appendChild(tr);
    });
    recent.appendChild(tbl);
  }

  window.onShellReady = async function (user) {
    var r = await sb.from("trading_accounts").select("*").eq("is_active", true).order("created_at").limit(1);
    if (r.error) { root.textContent = "Could not load your account: " + r.error.message + " (Did you run the SQL files?)"; return; }
    if (!r.data.length) renderCreate(user); else renderDash(r.data[0]);
  };
})();
