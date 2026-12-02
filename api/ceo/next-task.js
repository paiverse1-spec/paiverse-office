const { verifyOwner, readTable } = require("../_lib/owner-auth");

const CEO_ID = "8721a3d3-7fd1-4d1f-b491-b2f6ab8d3b74";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const auth = await verifyOwner(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  try {
    const query = [
      "select=id,title,description,assigned_to,status,priority,result,created_at,completed_at",
      "assigned_to=eq." + CEO_ID,
      "status=eq.pending",
      "order=priority.desc,created_at.asc",
      "limit=1"
    ].join("&");
    const tasks = await readTable("employee_tasks", query);
    return res.status(200).json({
      ok: true,
      employee: "Kirana Adhisti",
      role: "CEO Operasional",
      hasPendingTask: tasks.length > 0,
      task: tasks[0] || null,
      note: "This endpoint only retrieves the next pending CEO task. It does not execute or change task status."
    });
  } catch (error) {
    return res.status(error.status || 502).json({
      ok: false,
      error: error.message || "Could not retrieve the next CEO task"
    });
  }
};
