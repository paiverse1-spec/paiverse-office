const OWNER_USER_ID = "1632fbd3-60f5-4ac9-99c4-f7e8da8c39c7";

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  const item = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : "";
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, authenticated: false, error: "Method not allowed" });
  }

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const accessToken = readCookie(req, "pv_access");
  if (!url || !anonKey) return res.status(503).json({ ok: false, authenticated: false, error: "Auth service is not configured" });
  if (!accessToken) return res.status(401).json({ ok: true, authenticated: false });

  try {
    const response = await fetch(url.replace(/\/+$/, "") + "/auth/v1/user", {
      headers: { apikey: anonKey, Authorization: "Bearer " + accessToken },
      signal: AbortSignal.timeout(7000)
    });
    const user = await response.json().catch(() => ({}));
    if (!response.ok || user.id !== OWNER_USER_ID) {
      return res.status(200).json({ ok: true, authenticated: false });
    }
    return res.status(200).json({ ok: true, authenticated: true, owner: { id: user.id, email: user.email } });
  } catch (_) {
    return res.status(502).json({ ok: false, authenticated: false, error: "Could not verify Owner session" });
  }
};
