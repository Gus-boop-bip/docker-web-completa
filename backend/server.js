const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: "db",
  user: "postgres",
  password: "postgres",
  database: "appdb",
  port: 5432
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS productos (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      precio NUMERIC(10,2) NOT NULL
    );
  `);

  await pool.query(`
    INSERT INTO productos (nombre, precio)
    SELECT 'Laptop', 15000
    WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Laptop');
  `);

  await pool.query(`
    INSERT INTO productos (nombre, precio)
    SELECT 'Mouse', 250
    WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Mouse');
  `);
}

app.get("/", (req, res) => {
  res.send("API funcionando correctamente");
});

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT NOW()");
    res.json({
      status: "ok",
      database: "conectada"
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      database: "sin conexión"
    });
  }
});

app.get("/productos", async (req, res) => {
  const result = await pool.query("SELECT * FROM productos ORDER BY id");
  res.json(result.rows);
});

app.post("/productos", async (req, res) => {
  const { nombre, precio } = req.body;

  const result = await pool.query(
    "INSERT INTO productos (nombre, precio) VALUES ($1, $2) RETURNING *",
    [nombre, precio]
  );

  res.json(result.rows[0]);
});

const PORT = 3000;

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Back-End ejecutándose en puerto ${PORT}`);
  });
});