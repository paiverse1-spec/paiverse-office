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
      "employees",
      "select=id,name,role,department,gender,reports_to,status,responsibilities,created_at&order=created_at.asc&limit=100"
    );
    return res.status(200).json({ ok: true, count: data.length, employees: data });
  } catch (error) {
    return res.status(error.status || 502).json({ ok: false, error: error.message || "Could not load employees" });
  }
};
