const { verifyOwner } = require("../_lib/owner-auth");

const ROOT = () => process.env.SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/";
const headers = () => ({
  apikey: process.env.SUPABASE_SECRET_KEY,
  Authorization: "Bearer " + process.env.SUPABASE_SECRET_KEY,
  "Content-Type": "application/json",
  Accept: "application/json"
});
async function db(path, options = {}) {
  const r = await fetch(ROOT() + path, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) },
    signal: AbortSignal.timeout(9000)
  });
  const raw = await r.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch (_) { data = null; }
  if (!r.ok) {
    const e = new Error("Database operation failed");
    e.status = r.status;
    throw e;
  }
  return data;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  const auth = await verifyOwner(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    return res.status(503).json({ ok: false, error: "Database service is not configured" });
  }

  const id = typeof req.body?.workItemId === "string" ? req.body.workItemId.trim() : "";
  const note = typeof req.body?.note === "string" ? req.body.note.trim() : "";
  if (!id || !note) return res.status(400).json({ ok: false, error: "workItemId and revision note are required" });
  if (note.length > 4000) return res.status(400).json({ ok: false, error: "Revision note is too long" });

  try {
    const rows = await db("ai_work_items?id=eq." + encodeURIComponent(id) + "&select=id,title,status,revision_count,assigned_executive_id&limit=1");
    const item = rows?.[0];
    if (!item) return res.status(404).json({ ok: false, error: "Work item not found" });
    if (item.status !== "under_review") {
      return res.status(409).json({ ok: false, error: "Only work items under review can be sent for revision" });
    }

    const now = new Date().toISOString();
    const updated = await db("ai_work_items?id=eq." + encodeURIComponent(id) + "&status=eq.under_review", {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: "queued",
        revision_count: (item.revision_count || 0) + 1,
        owner_review_note: note,
        owner_reviewed_at: now,
        owner_reviewed_by: auth.owner.id,
        updated_at: now
      })
    });
    if (!updated?.length) return res.status(409).json({ ok: false, error: "Work item changed while the revision was being requested" });

    await db("ai_work_events", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        work_item_id: id,
        actor_type: "owner",
        actor_label: "PAI",
        event_type: "owner_revision_requested",
        event_data: {
          revision_count: (item.revision_count || 0) + 1,
          note,
          previous_status: "under_review",
          next_status: "queued"
        }
      })
    });

    return res.status(200).json({
      ok: true,
      workItem: { id, title: item.title, status: "queued", revisionCount: (item.revision_count || 0) + 1 },
      note: "Revision requested. The previous execution remains in history; the work item is queued for a new execution."
    });
  } catch (e) {
    return res.status(e.status || 502).json({ ok: false, error: e.message || "Could not request revision" });
  }
};
