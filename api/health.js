module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecret) {
    return res.status(503).json({
      ok: false,
      service: "Paiverse API",
      runtime: "vercel-serverless",
      supabaseEnvironment: {
        urlConfigured: Boolean(supabaseUrl),
        secretConfigured: Boolean(supabaseSecret)
      },
      databaseConnected: false,
      error: "Required server environment variables are missing"
    });
  }

  try {
    const baseUrl = supabaseUrl.replace(/\/+$/, "");
    const response = await fetch(
      baseUrl + "/rest/v1/employees?select=id&limit=1",
      {
        method: "GET",
        headers: {
          apikey: supabaseSecret
        }
      }
    );

    if (!response.ok) {
      return res.status(502).json({
        ok: false,
        service: "Paiverse API",
        runtime: "vercel-serverless",
        supabaseEnvironment: {
          urlConfigured: true,
          secretConfigured: true
        },
        databaseConnected: false,
        supabaseStatus: response.status,
        error: "Supabase rejected the server-side database check"
      });
    }

    return res.status(200).json({
      ok: true,
      service: "Paiverse API",
      runtime: "vercel-serverless",
      supabaseEnvironment: {
        urlConfigured: true,
        secretConfigured: true
      },
      databaseConnected: true,
      tableChecked: "employees",
      note: "Server-side connectivity check succeeded. This endpoint does not return employee records."
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      service: "Paiverse API",
      runtime: "vercel-serverless",
      supabaseEnvironment: {
        urlConfigured: true,
        secretConfigured: true
      },
      databaseConnected: false,
      error: "Could not reach Supabase"
    });
  }
};
