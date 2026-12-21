// Handles login, register, forgot-password and reset-password pages.
// The page decides what to do through <body data-mode="login|register|forgot|reset">.
(function () {
  var mode = document.body.getAttribute("data-mode");
  var form = document.getElementById("auth-form");
  var box = document.getElementById("msg");
  function show(text, bad) { box.className = "notice" + (bad ? " bad" : ""); box.textContent = text; box.style.display = "block"; }
  function fieldErr(name, text) { var e = document.getElementById("err-" + name); if (e) e.textContent = text || ""; }
  function clearErrs() { ["name", "email", "password", "confirm"].forEach(function (n) { fieldErr(n, ""); }); box.style.display = "none"; }

  if (!window.tlConfigured) { show("Setup needed: open js/config.js and paste your Supabase URL and anon key.", true); }

  form.addEventListener("submit", async function (ev) {
    ev.preventDefault(); clearErrs();
    if (!window.tlConfigured) return;
    var v = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ""; };
    var email = v("email"), password = form.elements.password ? form.elements.password.value : "";
    var bad = false;
    if (mode !== "reset" && !/^\S+@\S+\.\S+$/.test(email)) { fieldErr("email", "Enter a valid email address."); bad = true; }
    if ((mode === "login" || mode === "register" || mode === "reset") && password.length < 8) { fieldErr("password", "Use at least 8 characters."); bad = true; }
    if ((mode === "register" || mode === "reset") && password !== form.elements.confirm.value) { fieldErr("confirm", "Passwords do not match."); bad = true; }
    if (bad) return;

    var btn = form.querySelector("button[type=submit]"); btn.disabled = true;
    var origin = window.location.origin;
    try {
      var r;
      if (mode === "login") {
        r = await window.sb.auth.signInWithPassword({ email: email, password: password });
        if (r.error) throw r.error;
        window.location.href = "dashboard.html";
      } else if (mode === "register") {
        r = await window.sb.auth.signUp({ email: email, password: password, options: { data: { full_name: v("name") }, emailRedirectTo: origin + "/dashboard.html" } });
        if (r.error) throw r.error;
        if (r.data.session) { window.location.href = "dashboard.html"; }
        else { show("Account created. Check your email and click the confirmation link, then log in."); }
      } else if (mode === "forgot") {
        r = await window.sb.auth.resetPasswordForEmail(email, { redirectTo: origin + "/reset-password.html" });
        if (r.error) throw r.error;
        show("If that email has an account, a reset link is on its way.");
      } else if (mode === "reset") {
        r = await window.sb.auth.updateUser({ password: password });
        if (r.error) throw r.error;
        show("Password updated. Redirecting to your dashboard...");
        setTimeout(function () { window.location.href = "dashboard.html"; }, 1200);
      }
    } catch (e) { show(e.message || "Something went wrong. Please try again.", true); }
    btn.disabled = false;
  });
})();
