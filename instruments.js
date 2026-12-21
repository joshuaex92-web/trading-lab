// The instruments you can add to watchlists and open on charts.
// s = our short name, n = full name, m = market, tv = the TradingView symbol used for charts and quotes.
window.MARKETS = { forex: "Forex", commodities: "Commodities", indices: "Indices", stocks: "Stocks", crypto: "Crypto" };
window.INSTRUMENTS = [
  { s: "EURUSD", n: "Euro / US Dollar", m: "forex", tv: "FX:EURUSD" },
  { s: "GBPUSD", n: "British Pound / US Dollar", m: "forex", tv: "FX:GBPUSD" },
  { s: "USDJPY", n: "US Dollar / Japanese Yen", m: "forex", tv: "FX:USDJPY" },
  { s: "USDCHF", n: "US Dollar / Swiss Franc", m: "forex", tv: "FX:USDCHF" },
  { s: "AUDUSD", n: "Australian Dollar / US Dollar", m: "forex", tv: "FX:AUDUSD" },
  { s: "USDCAD", n: "US Dollar / Canadian Dollar", m: "forex", tv: "FX:USDCAD" },
  { s: "NZDUSD", n: "New Zealand Dollar / US Dollar", m: "forex", tv: "FX:NZDUSD" },
  { s: "EURGBP", n: "Euro / British Pound", m: "forex", tv: "FX:EURGBP" },
  { s: "EURJPY", n: "Euro / Japanese Yen", m: "forex", tv: "FX:EURJPY" },
  { s: "GBPJPY", n: "British Pound / Japanese Yen", m: "forex", tv: "FX:GBPJPY" },
  { s: "XAUUSD", n: "Gold / US Dollar", m: "commodities", tv: "OANDA:XAUUSD" },
  { s: "XAGUSD", n: "Silver / US Dollar", m: "commodities", tv: "OANDA:XAGUSD" },
  { s: "USOIL", n: "US Crude Oil", m: "commodities", tv: "TVC:USOIL" },
  { s: "UKOIL", n: "Brent Crude Oil", m: "commodities", tv: "TVC:UKOIL" },
  { s: "US30", n: "Dow Jones 30", m: "indices", tv: "FOREXCOM:DJI" },
  { s: "NAS100", n: "Nasdaq 100", m: "indices", tv: "FOREXCOM:NSXUSD" },
  { s: "SPX500", n: "S&P 500", m: "indices", tv: "FOREXCOM:SPXUSD" },
  { s: "UK100", n: "FTSE 100", m: "indices", tv: "FOREXCOM:UKXGBP" },
  { s: "GER40", n: "DAX 40", m: "indices", tv: "FOREXCOM:GRXEUR" },
  { s: "JP225", n: "Nikkei 225", m: "indices", tv: "FOREXCOM:JPN225" },
  { s: "AAPL", n: "Apple", m: "stocks", tv: "NASDAQ:AAPL" },
  { s: "MSFT", n: "Microsoft", m: "stocks", tv: "NASDAQ:MSFT" },
  { s: "NVDA", n: "NVIDIA", m: "stocks", tv: "NASDAQ:NVDA" },
  { s: "TSLA", n: "Tesla", m: "stocks", tv: "NASDAQ:TSLA" },
  { s: "AMZN", n: "Amazon", m: "stocks", tv: "NASDAQ:AMZN" },
  { s: "GOOGL", n: "Alphabet (Google)", m: "stocks", tv: "NASDAQ:GOOGL" },
  { s: "META", n: "Meta Platforms", m: "stocks", tv: "NASDAQ:META" },
  { s: "BTCUSD", n: "Bitcoin / US Dollar", m: "crypto", tv: "BITSTAMP:BTCUSD" },
  { s: "ETHUSD", n: "Ethereum / US Dollar", m: "crypto", tv: "BITSTAMP:ETHUSD" },
  { s: "SOLUSD", n: "Solana / US Dollar", m: "crypto", tv: "COINBASE:SOLUSD" },
  { s: "XRPUSD", n: "XRP / US Dollar", m: "crypto", tv: "BITSTAMP:XRPUSD" },
  { s: "ADAUSD", n: "Cardano / US Dollar", m: "crypto", tv: "COINBASE:ADAUSD" },
  { s: "DOGEUSD", n: "Dogecoin / US Dollar", m: "crypto", tv: "COINBASE:DOGEUSD" }
];
// The 8 popular starter instruments from the project brief.
window.STARTERS = ["XAUUSD", "EURUSD", "GBPUSD", "USDJPY", "US30", "NAS100", "BTCUSD", "ETHUSD"];
// Find an instrument by our short name or by its TradingView symbol.
window.findInstrument = function (key) {
  key = String(key || "").toUpperCase();
  for (var i = 0; i < window.INSTRUMENTS.length; i++) {
    var x = window.INSTRUMENTS[i];
    if (x.s === key || x.tv.toUpperCase() === key) return x;
  }
  return null;
};
