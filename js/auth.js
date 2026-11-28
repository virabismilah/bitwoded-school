// Staff sign-in. Roles come from the "staff" table in Supabase: "admin" or "registrar".
// This only controls what the page shows; the database rules (setup.sql) are the real protection.
const Auth = {
  async role(user) {
    const { data } = await sb.from("staff").select("role,full_name").eq("user_id", user.id).maybeSingle();
    return data ? { role: data.role, name: data.full_name || user.email } : null;
  },
  async restore() {
    if (!sb) { try { return JSON.parse(sessionStorage.getItem("sch_user")); } catch (e) { return null; } }
    const { data: { session } } = await sb.auth.getSession();
    return session ? Auth.role(session.user) : null;
  },
  async signIn(email, password) {
    if (!sb) {
      if (password !== "demo") throw new Error("bad");
      const u = { role: /admin/i.test(email) ? "admin" : "registrar", name: email };
      try { sessionStorage.setItem("sch_user", JSON.stringify(u)); } catch (e) {}
      return u;
    }
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const u = await Auth.role(data.user);
    if (!u) { await sb.auth.signOut(); throw new Error("not staff"); }
    return u;
  },
  async signOut() {
    if (sb) await sb.auth.signOut();
    try { sessionStorage.removeItem("sch_user"); } catch (e) {}
  }
};

// need = "staff" (registrar or admin) or "admin". onReady runs once a allowed person is signed in.
function bindAuthUI(need, onReady) {
  $("demoNote") && $("demoNote").classList.toggle("hidden", !!sb);
  const show = u => {
    const ok = !!u && (need === "staff" || u.role === "admin");
    $("loginBox").classList.toggle("hidden", ok);
    $("appBox").classList.toggle("hidden", !ok);
    if (u && !ok) say($("loginMsg"), "This page is for administrators only. Please sign in with an administrator account.", "err");
    if (ok) { $("who").textContent = `${u.name} (${u.role})`; onReady(u); }
  };
  $("loginForm").onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (offline) return say($("loginMsg"), "No internet connection. Please connect and try again.", "err");
    try { show(await Auth.signIn(f.email, f.password)); }
    catch (err) { say($("loginMsg"), "Sign in failed. Check your email and password, and that your account has been approved by the school.", "err"); }
  };
  $("outBtn").onclick = async () => { await Auth.signOut(); location.reload(); };
  Auth.restore().then(show).catch(() => show(null));
}
