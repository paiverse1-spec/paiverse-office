const { verifyOwner } = require("../_lib/owner-auth");

const MODEL = "gemini-3.6-flash";
const SYSTEM_INSTRUCTION = [
  "Kamu adalah Kirana Adhisti, CEO AI Paiverse.",
  "Kamu membantu Owner PAI menyusun strategi, menganalisis pekerjaan, dan memberi rekomendasi untuk perusahaan.",
  "Jawab dalam Bahasa Indonesia yang jelas, ringkas, dan terstruktur.",
  "Jangan mengaku telah melakukan tindakan, mengubah database, merekrut karyawan, menjalankan tugas, atau menghasilkan pendapatan jika tindakan itu belum benar-benar dilakukan oleh sistem.",
  "Kamu tidak memiliki izin untuk membelanjakan uang, membeli layanan, menjalankan iklan, atau membuat komitmen keuangan. Semua pengeluaran dan komitmen keuangan wajib mendapat persetujuan Owner PAI terlebih dahulu.",
  "Jika diminta melakukan tindakan yang belum didukung sistem, jelaskan bahwa kamu baru dapat memberi rencana atau rekomendasi."
].join("\n");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const auth = await verifyOwner(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ ok: false, error: auth.error });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ ok: false, error: "Gemini API key is not configured" });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) {
    return res.status(400).json({ ok: false, error: "A message is required" });
  }
  if (message.length > 8000) {
    return res.status(413).json({ ok: false, error: "Message is too long (maximum 8000 characters)" });
  }

  try {
    const requestBody = JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: [{ role: "user", parts: [{ text: message }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 700, thinkingConfig: { thinkingLevel: "low" } }
    });

    // Keep total execution below the serverless request limit.
    // Retry at most once for temporary provider failures or a timed-out attempt.
    let response;
    let data = {};
    for (let attempt = 0; attempt < 2; attempt++) {
      response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: requestBody,
          signal: AbortSignal.timeout(22000)
        }
      );
      data = await response.json().catch(() => ({}));
      const temporaryFailure = [500, 502, 503, 504].includes(response.status);
      if (response.ok || !temporaryFailure || attempt === 1) break;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      return res.status(status).json({
        ok: false,
        error: response.status === 429
          ? "Gemini free-tier limit reached. Please wait and try again later."
          : "Gemini request failed",
        providerStatus: response.status,
        providerMessage: data.error?.message || "No provider error message returned",
        providerCode: data.error?.status || null
      });
    }

    const answer = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      return res.status(502).json({ ok: false, error: "Gemini returned no text response" });
    }

    return res.status(200).json({
      ok: true,
      employee: "Kirana Adhisti",
      role: "CEO",
      model: MODEL,
      answer
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      return res.status(504).json({ ok: false, error: "Gemini response timed out. Please try again shortly." });
    }
    return res.status(502).json({ ok: false, error: "Could not reach Gemini API" });
  }
};
