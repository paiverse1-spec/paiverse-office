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

  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({
      ok: false,
      service: "Paiverse API",
      runtime: "vercel-serverless",
      supabaseEnvironment: {
        urlConfigured: Boolean(supabaseUrl),
        keyConfigured: Boolean(supabaseKey)
      },
      databaseConnected: false,
      error: "Supabase environment variables are missing"
    });
  }

  try {
    const baseUrl = supabaseUrl.replace(/\/+$/, "");
    const response = await fetch(
      baseUrl + "/rest/v1/employees?select=id&limit=1",
      {
        method: "GET",
        headers: {
          apikey: supabaseKey,
          Authorization: "Bearer " + supabaseKey
        }
      }
    );

    if (!response.ok) {
      const detail = await response.text();
      return res.status(502).json({
        ok: false,
        service: "Paiverse API",
        runtime: "vercel-serverless",
        supabaseEnvironment: {
          urlConfigured: true,
          keyConfigured: true
        },
        databaseConnected: false,
        supabaseStatus: response.status,
        error: "Supabase Data API request failed",
        detail: detail.slice(0, 500)
      });
    }

    return res.status(200).json({
      ok: true,
      service: "Paiverse API",
      runtime: "vercel-serverless",
      supabaseEnvironment: {
        urlConfigured: true,
        keyConfigured: true
      },
      databaseConnected: true,
      databaseCheck: "Supabase Data API responded successfully. RLS may still restrict which rows are visible.",
      tableChecked: "employees"
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      service: "Paiverse API",
      runtime: "vercel-serverless",
      supabaseEnvironment: {
        urlConfigured: true,
        keyConfigured: true
      },
      databaseConnected: false,
      error: "Could not reach Supabase",
      detail: String(error.message || error).slice(0, 300)
    });
  }
};
