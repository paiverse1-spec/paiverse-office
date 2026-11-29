(() => {
  const style = document.createElement("style");
  style.textContent = `
    body.paiverse-locked .shell { visibility: hidden; }
    #pv-auth-screen { position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center; padding: 20px; background: radial-gradient(ellipse at 70% -10%,#15395a 0,transparent 45%),#071326; color:#eef7ff; font:14px system-ui,Arial,sans-serif; }
    #pv-auth-card { width:min(420px,100%); padding:24px; border:1px solid #234565; border-radius:16px; background:#0d1d35; box-shadow:0 20px 70px #0008; }
    #pv-auth-card h1 { margin:0 0 6px; color:#63e7ff; letter-spacing:3px; font-size:22px; }
    #pv-auth-card p { color:#91abc5; font-size:12px; line-height:1.5; }
    #pv-auth-card label { display:block; margin:14px 0 6px; color:#b9d7ec; font-size:12px; }
    #pv-auth-card input { width:100%; box-sizing:border-box; padding:12px; border:1px solid #2b4c6b; border-radius:9px; background:#07182b; color:#eef7ff; font:inherit; }
    #pv-auth-card button { width:100%; margin-top:16px; padding:12px; border:1px solid #48d8f4; border-radius:9px; background:linear-gradient(135deg,#087f9b,#1552a0); color:white; font-weight:700; }
    #pv-auth-error { min-height:18px; margin-top:10px; color:#ffaaaa; font-size:12px; }
    #pv-logout { margin-left:10px; }
  `;
  document.head.appendChild(style);
  document.body.classList.add("paiverse-locked");

  const screen = document.createElement("div");
  screen.id = "pv-auth-screen";
  screen.innerHTML = `
    <form id="pv-auth-card">
      <h1>PAIVERSE</h1>
      <strong>Owner Sign In</strong>
      <p>Masuk menggunakan akun Owner Paiverse. Sesi dilindungi cookie HttpOnly.</p>
      <label for="pv-email">Email Owner</label>
      <input id="pv-email" name="email" type="email" autocomplete="username" value="paiverse1@gmail.com" required>
      <label for="pv-password">Password</label>
      <input id="pv-password" name="password" type="password" autocomplete="current-password" required>
      <button id="pv-login-button" type="submit">Masuk sebagai Owner</button>
      <div id="pv-auth-error" role="alert"></div>
    </form>`;
  document.body.appendChild(screen);

  const errorBox = screen.querySelector("#pv-auth-error");
  const loginButton = screen.querySelector("#pv-login-button");

  function unlock(owner) {
    screen.remove();
    document.body.classList.remove("paiverse-locked");
    const header = document.querySelector(".top");
    if (header && !document.getElementById("pv-logout")) {
      const button = document.createElement("button");
      button.id = "pv-logout";
      button.type = "button";
      button.textContent = "Keluar";
      button.addEventListener("click", async () => {
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
        location.reload();
      });
      header.appendChild(button);
    }
  }

  async function checkSession() {
    try {
      const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (response.ok && data.authenticated) unlock(data.owner);
      else document.body.classList.remove("paiverse-locked");
    } catch (_) {
      errorBox.textContent = "Tidak dapat memeriksa sesi. Periksa koneksi lalu muat ulang.";
      document.body.classList.remove("paiverse-locked");
    }
  }

  screen.querySelector("form").addEventListener("submit", async event => {
    event.preventDefault();
    errorBox.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Memeriksa akun...";
    const email = screen.querySelector("#pv-email").value;
    const password = screen.querySelector("#pv-password").value;
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok || !data.authenticated) throw new Error(data.error || "Login gagal");
      unlock(data.owner);
    } catch (error) {
      errorBox.textContent = error.message || "Login gagal. Coba lagi.";
    } finally {
      loginButton.disabled = false;
      loginButton.textContent = "Masuk sebagai Owner";
      screen.querySelector("#pv-password").value = "";
    }
  });

  checkSession();
})();