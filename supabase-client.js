// Creates the Supabase connection used by every page. Loaded after the Supabase library and config.js.
(function () {
  var cfg = window.TRADING_LAB_CONFIG || {};
  window.tlConfigured = !!cfg.SUPABASE_URL && cfg.SUPABASE_URL.indexOf("PASTE") === -1 && cfg.SUPABASE_ANON_KEY.indexOf("PASTE") === -1;
  window.sb = window.tlConfigured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
})();
