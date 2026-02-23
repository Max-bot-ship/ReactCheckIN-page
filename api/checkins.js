function cleanEnv(value) {
  if (!value) return "";
  return String(value).trim().replace(/^["']|["']$/g, "");
}

const SUPABASE_URL = cleanEnv(
  process.env.SUPABASE_URL ||
    process.env.STORAGE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL
);

const SUPABASE_SERVICE_ROLE_KEY = cleanEnv(
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.STORAGE_SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(500).json({
      error: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    });
  }

  try {
    const url = new URL(SUPABASE_URL);
    if (url.protocol !== "https:") {
      return res.status(500).json({ error: "SUPABASE_URL must start with https://." });
    }
  } catch {
    return res.status(500).json({
      error: "Invalid SUPABASE_URL format. Expected https://<project-ref>.supabase.co"
    });
  }

  const name = String(req.body?.name || "").trim();
  const sidRaw = String(req.body?.sid || "").trim();
  const description = String(req.body?.activity || req.body?.description || "").trim();

  if (!name || !sidRaw) {
    return res.status(400).json({ error: "Name and Student ID are required." });
  }

  if (!/^\d+$/.test(sidRaw)) {
    return res.status(400).json({ error: "Student ID must be numeric." });
  }

  const sid = Number(sidRaw);
  const restUrl = `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/checkins`;

  try {
    const upstream = await fetch(restUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        Prefer: "return=representation"
      },
      body: JSON.stringify([{ sid, name, description: description || null }])
    });

    const text = await upstream.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = { raw: text };
    }

    if (!upstream.ok) {
      return res.status(500).json({
        error: "Supabase insert failed.",
        upstream_status: upstream.status,
        details: parsed
      });
    }

    return res.status(201).json({ data: parsed });
  } catch (error) {
    return res.status(500).json({
      error: `Supabase request failed: ${error?.message || "Unknown network error"}`,
      hint: "Check SUPABASE_URL host and key values in Vercel env."
    });
  }
}
