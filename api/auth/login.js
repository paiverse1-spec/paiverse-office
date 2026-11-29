const OWNER_USER_ID = "1632fbd3-60f5-4ac9-99c4-f7e8da8c39c7";

function parseCookies(req) {
  const raw = req.headers.cookie || "";
  return Object.fromEntries(raw.split(";").map(part => {
    const i = part.indexOf("=");
    return i < 0 ? ["", ""] : [part.slice(0, i).trim(), decodeURIComponent(part.slice(i + 1).trim())];
  }).filter(([key]) => key));
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return res.status(503).json({ ok: false, error: "Auth service is not configured" });

  let email, password;
  try {
    ({ email, password } = req.body || {});
  } catch (_) {
    return res.status(400).json({ ok: false, error: "Invalid request body" });
  }
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ ok: false, error: "Email and password are required" });
  }

  try {
    const response = await fetch(url.replace(/\/+$/, "") + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: anonKey },
      body: JSON.stringify({ email: email.trim(), password })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.user) {
      return res.status(401).json({ ok: false, error: "Email atau password tidak valid" });
    }
    if (data.user.id !== OWNER_USER_ID) {
      return res.status(403).json({ ok: false, error: "Akun ini bukan akun Owner Paiverse" });
    }

    const maxAge = Math.max(60, Number(data.expires_in) || 3600);
    res.setHeader("Set-Cookie", [
      "pv_access=" + encodeURIComponent(data.access_token) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge,
      "pv_refresh=" + encodeURIComponent(data.refresh_token) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000"
    ]);
    return res.status(200).json({ ok: true, authenticated: true, owner: { id: data.user.id, email: data.user.email } });
  } catch (_) {
    return res.status(502).json({ ok: false, error: "Auth service could not be reached" });
  }
};
