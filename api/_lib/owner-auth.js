const OWNER_USER_ID = "1632fbd3-60f5-4ac9-99c4-f7e8da8c39c7";

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  const item = raw.split(";").map(part => part.trim()).find(part => part.startsWith(name + "="));
  if (!item) return "";
  try { return decodeURIComponent(item.slice(name.length + 1)); } catch (_) { return ""; }
}

async function verifyOwner(req) {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const accessToken = readCookie(req, "pv_access");
  if (!url || !anonKey) return { ok: false, status: 503, error: "Auth service is not configured" };
  if (!accessToken) return { ok: false, status: 401, error: "Owner authentication required" };

  try {
    const response = await fetch(url.replace(/\/+$/, "") + "/auth/v1/user", {
      headers: { apikey: anonKey, Authorization: "Bearer " + accessToken },
      signal: AbortSignal.timeout(7000)
    });
    const user = await response.json().catch(() => ({}));
    if (!response.ok || user.id !== OWNER_USER_ID) {
      return { ok: false, status: 401, error: "Owner session is invalid or expired" };
    }
    return { ok: true, owner: { id: user.id, email: user.email } };
  } catch (_) {
    return { ok: false, status: 502, error: "Could not verify Owner session" };
  }
}

async function readTable(table, query) {
  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    const error = new Error("Database service is not configured");
    error.status = 503;
    throw error;
  }
  const endpoint = url.replace(/\/+$/, "") + "/rest/v1/" + table + "?" + query;
  const response = await fetch(endpoint, {
    headers: { apikey: secret, Accept: "application/json" }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error("Database request failed");
    error.status = response.status >= 500 ? 502 : response.status;
    throw error;
  }
  return data;
}

module.exports = { verifyOwner, readTable };
