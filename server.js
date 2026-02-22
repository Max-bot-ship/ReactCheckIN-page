import { createClient } from "@supabase/supabase-js";
import cors from "cors";
import express from "express";

const app = express();
const PORT = process.env.PORT || 3001;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

app.use(cors());
app.use(express.json());

let supabase = null;
let supabaseConfigError = "";

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  supabaseConfigError = "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.";
} else {
  try {
    // Validate URL format early to avoid cryptic runtime errors.
    new URL(SUPABASE_URL);
    supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  } catch {
    supabaseConfigError =
      "Invalid SUPABASE_URL format. Expected: https://<project-ref>.supabase.co";
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/checkins", async (req, res) => {
  if (!supabase) {
    return res.status(500).json({
      error: `Supabase is not configured. ${supabaseConfigError}`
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
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
