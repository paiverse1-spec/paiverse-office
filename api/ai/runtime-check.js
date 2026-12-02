module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    ok: true,
    route: "ai-runtime-check",
    method: req.method,
    node: process.version,
    runtime: "vercel-node"
  });
};
