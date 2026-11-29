module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  res.setHeader("Set-Cookie", [
    "pv_access=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    "pv_refresh=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
  ]);
  return res.status(200).json({ ok: true, authenticated: false });
};
