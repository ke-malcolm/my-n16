// Class log: saves and lists runs of this simulation in a Neon Postgres database.
// Runs on Vercel as a serverless function at /api/runs. Copied unchanged into any simulation folder.
// The database address comes only from the Vercel environment variable DATABASE_URL (never from a file).
import { neon } from "@neondatabase/serverless";

const MAX_ROWS = 2000;          // keep the free database tiny: older runs are removed beyond this
let tableReady = false;

function clean(s, n) { return String(s ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n); }

export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: "DATABASE_URL is not set on Vercel. Ask the AI to add it (extended guide, step E4) and publish again." });
  }
  const sql = neon(process.env.DATABASE_URL);
  try {
    if (!tableReady) {
      await sql`CREATE TABLE IF NOT EXISTS runs (
        id serial PRIMARY KEY,
        sim text NOT NULL,
        nickname text,
        note text,
        settings jsonb NOT NULL,
        results jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now())`;
      tableReady = true;
    }
    if (req.method === "GET") {
      const sim = clean(req.query.sim, 120);
      const rows = await sql`SELECT id, nickname, note, settings, results, created_at
                             FROM runs WHERE sim = ${sim} ORDER BY id DESC LIMIT 30`;
      return res.status(200).json(rows);
    }
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const settings = {};
      for (const [k, v] of Object.entries(b.settings || {}).slice(0, 40)) {
        if (Number.isFinite(Number(v))) settings[clean(k, 40)] = Number(v);
      }
      const results = (Array.isArray(b.results) ? b.results : []).slice(0, 12)
        .map(c => ({ label: clean(c && c.label, 80), value: clean(c && c.value, 80) }));
      const sim = clean(b.sim, 120);
      if (!sim || !Object.keys(settings).length) return res.status(400).json({ error: "Nothing to save." });
      const [row] = await sql`INSERT INTO runs (sim, nickname, note, settings, results)
                              VALUES (${sim}, ${clean(b.nickname, 30)}, ${clean(b.note, 200)},
                                      ${JSON.stringify(settings)}::jsonb, ${JSON.stringify(results)}::jsonb)
                              RETURNING id, created_at`;
      await sql`DELETE FROM runs WHERE id <= ${row.id - MAX_ROWS}`;
      return res.status(201).json(row);
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Use GET or POST." });
  } catch (e) {
    console.error("class-log:", e);
    return res.status(500).json({ error: "Database error: " + clean(e.message, 200) });
  }
}
