const { verifyOwner, readTable } = require("./_lib/owner-auth");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const auth = await verifyOwner(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  try {
    const data = await readTable(
      "employee_tasks",
      "select=id,title,description,assigned_to,status,priority,result,created_at,completed_at&order=created_at.desc&limit=100"
    );
    return res.status(200).json({ ok: true, count: data.length, tasks: data });
  } catch (error) {
    return res.status(error.status || 502).json({ ok: false, error: error.message || "Could not load tasks" });
  }
};
