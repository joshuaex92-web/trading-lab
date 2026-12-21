// Creates the Supabase connection used by every page. Loaded after the Supabase library and config.js.
// If something is wrong, window.tlProblem explains exactly what to fix.
(function () {
  var cfg = window.TRADING_LAB_CONFIG || {};
  var url = String(cfg.SUPABASE_URL || ""), key = String(cfg.SUPABASE_ANON_KEY || "");
  window.tlConfigured = false; window.tlProblem = ""; window.sb = null;
  if (!url || !key || url.indexOf("PASTE") !== -1 || key.indexOf("PASTE") !== -1) {
    window.tlProblem = "Setup needed: open config.js and paste your Supabase Project URL and anon public key.";
  } else if (url.indexOf("https://") !== 0) {
    window.tlProblem = "Your Project URL in config.js must start with https:// (it looks like https://abcdxyz.supabase.co).";
  } else if (!window.supabase || !window.supabase.createClient) {
    window.tlProblem = "The Supabase library could not load. Check your internet connection or turn off ad-blockers for this site.";
  } else {
    try { window.sb = window.supabase.createClient(url, key); window.tlConfigured = true; }
    catch (e) { window.tlProblem = "Your Supabase URL or key in config.js looks wrong: " + e.message; }
  }
})();
