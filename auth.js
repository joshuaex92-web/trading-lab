// Handles login, register, forgot-password and reset-password pages.
// The page decides what to do through <body data-mode="login|register|forgot|reset">.
(function () {
  var mode = document.body.getAttribute("data-mode");
  var form = document.getElementById("auth-form");
  var box = document.getElementById("msg");
  var origin = window.location.origin;

  function show(text, bad) { box.className = "notice" + (bad ? " bad" : ""); box.textContent = text; box.style.display = "block"; }
  function fieldErr(name, text) { var e = document.getElementById("err-" + name); if (e) e.textContent = text || ""; }
  function clearErrs() { ["name", "email", "password", "confirm"].forEach(function (n) { fieldErr(n, ""); }); box.style.display = "none"; }
  function friendly(e) {
    var m = (e && e.message) || "";
    if (/invalid login credentials/i.test(m)) return "Email or password is incorrect.";
    if (/already (been )?registered|already exists/i.test(m)) return "That email already has an account. Try logging in instead.";
    if (/rate limit|too many/i.test(m)) return "Too many attempts or emails sent. Wait a few minutes and try again.";
    if (/session missing/i.test(m)) return "Open this page from the link in your password-reset email.";
    if (/failed to fetch|network|load failed/i.test(m)) return "Could not reach Supabase. Check the Project URL in config.js and your internet connection.";
    if (/password.*(short|least|weak)/i.test(m)) return "That password is too weak. Use at least 8 characters with a mix of letters and numbers.";
    return m || "Something went wrong. Please try again.";
  }
  function offerResend(email) {
    var b = document.createElement("button"); b.type = "button"; b.className = "btn btn-sm"; b.style.marginTop = "10px"; b.textContent = "Resend confirmation email";
    b.addEventListener("click", async function () {
      b.disabled = true;
      var r = await window.sb.auth.resend({ type: "signup", email: email, options: { emailRedirectTo: origin + "/dashboard.html" } });
      show(r.error ? friendly(r.error) : "Confirmation email sent. Check your inbox and spam folder.", !!r.error);
    });
    box.appendChild(document.createElement("br")); box.appendChild(b);
  }

  if (!window.tlConfigured) show(window.tlProblem, true);

  // Already logged in? Go straight to the dashboard.
  if (window.tlConfigured && (mode === "login" || mode === "register")) {
    window.sb.auth.getSession().then(function (r) { if (r.data && r.data.session) window.location.replace("dashboard.html"); });
  }

  // Show / hide password buttons
  Array.prototype.forEach.call(form.querySelectorAll("input[type=password]"), function (input) {
    var label = input.parentElement; label.classList.add("pw");
    var t = document.createElement("button"); t.type = "button"; t.className = "showpw"; t.textContent = "Show"; t.setAttribute("aria-label", "Show or hide password");
    t.addEventListener("click", function () { var hidden = input.type === "password"; input.type = hidden ? "text" : "password"; t.textContent = hidden ? "Hide" : "Show"; });
    label.appendChild(t);
  });

  form.addEventListener("submit", async function (ev) {
    ev.preventDefault(); clearErrs();
    if (!window.tlConfigured) { show(window.tlProblem, true); return; }
    var v = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ""; };
    var email = v("email"), password = form.elements.password ? form.elements.password.value : "";
    var bad = false;
    if (mode !== "reset" && !/^\S+@\S+\.\S+$/.test(email)) { fieldErr("email", "Enter a valid email address."); bad = true; }
    if ((mode === "login" || mode === "register" || mode === "reset") && password.length < 8) { fieldErr("password", "Use at least 8 characters."); bad = true; }
    if ((mode === "register" || mode === "reset") && password !== form.elements.confirm.value) { fieldErr("confirm", "Passwords do not match."); bad = true; }
    if (bad) return;

    var btn = form.querySelector("button[type=submit]"), label = btn.textContent;
    btn.disabled = true; btn.textContent = "Please wait...";
    try {
      var r;
      if (mode === "login") {
        r = await window.sb.auth.signInWithPassword({ email: email, password: password });
        if (r.error) throw r.error;
        window.location.href = "dashboard.html";
        return;
      } else if (mode === "register") {
        r = await window.sb.auth.signUp({ email: email, password: password, options: { data: { full_name: v("name") }, emailRedirectTo: origin + "/dashboard.html" } });
        if (r.error) throw r.error;
        if (r.data.user && r.data.user.identities && r.data.user.identities.length === 0) { show("That email already has an account. Try logging in instead.", true); }
        else if (r.data.session) { window.location.href = "dashboard.html"; return; }
        else { show("Account created. We sent a confirmation link to " + email + ". Click it, then log in. (Check spam if you do not see it.)"); offerResend(email); }
      } else if (mode === "forgot") {
        r = await window.sb.auth.resetPasswordForEmail(email, { redirectTo: origin + "/reset-password.html" });
        if (r.error) throw r.error;
        show("If that email has an account, a reset link is on its way.");
      } else if (mode === "reset") {
        r = await window.sb.auth.updateUser({ password: password });
        if (r.error) throw r.error;
        show("Password updated. Taking you to your dashboard...");
        setTimeout(function () { window.location.href = "dashboard.html"; }, 1200);
      }
    } catch (e) {
      show(friendly(e), true);
      if (mode === "login" && /not confirmed/i.test((e && e.message) || "")) { show("Please confirm your email first. Check your inbox (and spam) for our link.", true); offerResend(email); }
    }
    btn.disabled = false; btn.textContent = label;
  });
})();
