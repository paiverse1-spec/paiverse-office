const { verifyOwner } = require("./_lib/owner-auth");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const auth = await verifyOwner(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return res.status(503).json({ ok: false, error: "Database service is not configured" });
  const endpoint = url.replace(/\/+$/, "") + "/rest/v1/company_memory";
  try {
    if (req.method === "GET") {
      const response = await fetch(endpoint + "?select=id,category,content,metadata,created_at&order=created_at.desc&limit=100", { headers: { apikey: secret, Accept: "application/json" }, signal: AbortSignal.timeout(7000) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return res.status(502).json({ ok: false, error: "Could not read company memory", detail: data.message || data.error });
      return res.status(200).json({ ok: true, count: data.length, memories: data });
    }
    if (req.method === "POST") {
      const category = typeof req.body?.category === "string" ? req.body.category.trim() : "";
      const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
      if (!category || category.length > 60) return res.status(400).json({ ok: false, error: "Category is required (max 60 characters)" });
      if (!content || content.length > 4000) return res.status(400).json({ ok: false, error: "Content is required (max 4000 characters)" });
      const response = await fetch(endpoint, { method: "POST", headers: { apikey: secret, Authorization: "Bearer " + secret, "Content-Type": "application/json", Prefer: "return=representation" }, signal: AbortSignal.timeout(7000), body: JSON.stringify({ category, content, metadata: { source: "owner_command", owner_id: auth.owner.id } }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return res.status(502).json({ ok: false, error: "Could not save company memory", detail: data.message || data.error });
      return res.status(201).json({ ok: true, memory: Array.isArray(data) ? data[0] : data });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (_) { return res.status(502).json({ ok: false, error: "Company memory service unavailable" }); }
};
