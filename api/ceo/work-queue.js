const { verifyOwner } = require("../_lib/owner-auth");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const auth = await verifyOwner(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  const base = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!base || !secret) return res.status(503).json({ ok: false, error: "Database service is not configured" });

  const headers = { apikey: secret, Authorization: "Bearer " + secret, Accept: "application/json" };
  const root = base.replace(/\/+$/, "") + "/rest/v1/";
  try {
    const [workResponse, boardResponse, runResponse] = await Promise.all([
      fetch(root + "ai_work_items?select=id,title,objective,assigned_executive_id,priority,status,requires_owner_approval,approval_status,created_at,updated_at,result&order=created_at.asc&limit=100", { headers, signal: AbortSignal.timeout(7000) }),
      fetch(root + "executive_board?select=id,full_name,role_code,role_title,status&order=sort_order.asc&limit=100", { headers, signal: AbortSignal.timeout(7000) }),
      fetch(root + "ai_execution_runs?select=id,work_item_id,provider,model,status,attempt,error_code,started_at,finished_at,output&order=created_at.desc&limit=100", { headers, signal: AbortSignal.timeout(7000) })
    ]);
    const [workItems, executives, runs] = await Promise.all([
      workResponse.json().catch(() => []),
      boardResponse.json().catch(() => []),
      runResponse.json().catch(() => [])
    ]);
    if (!workResponse.ok || !boardResponse.ok || !runResponse.ok) {
      return res.status(502).json({ ok: false, error: "Could not load the complete executive work queue" });
    }

    const executiveById = Object.fromEntries(executives.map(x => [x.id, x]));
    const latestRunByWork = {};
    for (const run of runs) {
      if (!latestRunByWork[run.work_item_id]) latestRunByWork[run.work_item_id] = run;
    }
    const items = workItems.map(item => ({
      ...item,
      executive: executiveById[item.assigned_executive_id] || null,
      latestExecution: latestRunByWork[item.id] || null
    }));
    const counts = items.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});
    return res.status(200).json({
      ok: true,
      owner: auth.owner.id,
      totals: { workItems: items.length, executives: executives.length, executionRuns: runs.length, byStatus: counts },
      items,
      policy: {
        readOnly: true,
        noTasksCreated: true,
        noTasksStarted: true,
        ownerApprovalRequiredForSpending: true,
        note: "This endpoint only reads existing work items, executive assignments, and execution history. It does not dispatch or execute work."
      }
    });
  } catch (_) {
    return res.status(502).json({ ok: false, error: "Executive work queue service unavailable" });
  }
};
