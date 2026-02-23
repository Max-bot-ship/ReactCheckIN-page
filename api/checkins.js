import { createClient } from "@supabase/supabase-js";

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
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const { data, error } = await supabase
      .from("checkins")
      .insert([{ sid, name, description: description || null }])
      .select();

    if (error) {
      return res.status(500).json({ error: error.message || "Failed to save check-in." });
    }

    return res.status(201).json({ data });
  } catch (error) {
    return res.status(500).json({
      error: `Supabase request failed: ${error?.message || "Unknown network error"}`
    });
  }
}
