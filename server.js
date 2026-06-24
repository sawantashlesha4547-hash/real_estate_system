import express from "express";
import cors from "cors";
import pkg from "pg";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

dotenv.config();
const { Pool } = pkg;

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, "public")));

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Auto-create cities table and extend agents table on startup
pool.connect().then(async (client) => {
  console.log("✅ Connected to PostgreSQL");

  // Cities table
  await client.query(`
    CREATE TABLE IF NOT EXISTS cities (
      id   SERIAL PRIMARY KEY,
      name VARCHAR(100) UNIQUE NOT NULL
    );
    INSERT INTO cities (name)
    VALUES ('Goa'),('Mumbai'),('Delhi'),('Pune'),('Bangalore'),('Chennai'),('Hyderabad')
    ON CONFLICT (name) DO NOTHING;
  `);

  // Add extra agent columns if they don't already exist
  const agentCols = [
    "ALTER TABLE agents ADD COLUMN IF NOT EXISTS photo_url      TEXT",
    "ALTER TABLE agents ADD COLUMN IF NOT EXISTS experience      INT DEFAULT 0",
    "ALTER TABLE agents ADD COLUMN IF NOT EXISTS specialization  VARCHAR(150)",
    "ALTER TABLE agents ADD COLUMN IF NOT EXISTS whatsapp        VARCHAR(20)",
    "ALTER TABLE agents ADD COLUMN IF NOT EXISTS bio             TEXT",
  ];
  for (const sql of agentCols) await client.query(sql);

  client.release();
}).catch(err => console.error("❌ DB connection error:", err));

/* ─────────────────── PROPERTIES ─────────────────── */

app.get("/properties", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, a.name AS agent_name, a.phone AS agent_phone
      FROM properties p
      LEFT JOIN agents a ON p.agent_id = a.id
      ORDER BY p.id DESC
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/properties", async (req, res) => {
  const { title, type, price, location, bhk, bathrooms, square_feet, image_url, agent_id } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO properties (title, type, price, location, bhk, bathrooms, square_feet, image_url, agent_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [title, type, price, location, bhk, bathrooms, square_feet, image_url || null, agent_id || null]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete("/properties/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM properties WHERE id = $1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─────────────────── AGENTS ─────────────────── */

app.get("/agents", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM agents ORDER BY id");
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/agents", async (req, res) => {
  const { name, email, phone, photo_url, experience, specialization, whatsapp, bio } = req.body;
  if (!name) return res.status(400).json({ success: false, message: "Name is required." });
  try {
    const result = await pool.query(
      `INSERT INTO agents (name, email, phone, photo_url, experience, specialization, whatsapp, bio)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name, email || null, phone || null, photo_url || null,
       experience || 0, specialization || null, whatsapp || null, bio || null]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete("/agents/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM agents WHERE id = $1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─────────────────── CITIES ─────────────────── */

app.get("/cities", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM cities ORDER BY name");
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/cities", async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ success: false, message: "City name is required." });
  try {
    const result = await pool.query(
      "INSERT INTO cities (name) VALUES ($1) RETURNING *",
      [name.trim()]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    if (err.code === "23505") {
      res.status(409).json({ success: false, message: "City already exists." });
    } else {
      res.status(500).json({ success: false, message: err.message });
    }
  }
});

app.delete("/cities/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM cities WHERE id = $1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
