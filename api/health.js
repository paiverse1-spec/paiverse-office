module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({
      ok: false,
      error: "Method not allowed"
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  return res.status(200).json({
    ok: true,
    service: "Paiverse API",
    runtime: "vercel-serverless",
    supabaseEnvironment: {
      urlConfigured: Boolean(supabaseUrl),
      keyConfigured: Boolean(supabaseKey)
    },
    databaseConnected: false,
    note: "Health check only. Database connectivity will be added in the next step."
  });
};
