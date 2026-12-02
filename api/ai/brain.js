const { verifyOwner } = require("../_lib/owner-auth");
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    ok: true,
    route: "brain-module-check",
    verifyOwnerType: typeof verifyOwner
  });
};
