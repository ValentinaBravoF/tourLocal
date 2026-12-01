import "dotenv/config";
import express from "express";
import destinationsRouter from "./routes/destinations.routes.js";
import schedulesRouter from "./routes/schedules.routes.js";
import guidesRouter from "./routes/guides.routes.js";
import guardadosRouter from "./routes/guardados.routes.js";
import reservationsRouter from "./routes/reservations.routes.js";
import usersRouter from "./routes/users.routes.js";
import calificacionesRouter from "./routes/calificaciones.routes.js";
import pool, { initializeDatabase } from "./db.js";
const app = express();
const PORT = Number(process.env.PORT) || 3000;

const defaultOrigins = ["http://localhost:5173", "http://localhost:8081"];
const configuredOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set(
  [...defaultOrigins, ...configuredOrigins].map((origin) =>
    origin.replace(/\/+$/, ""),
  ),
);

app.use((req, res, next) => {
  const origin = req.get("Origin");

  if (origin && allowedOrigins.has(origin.replace(/\/+$/, ""))) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Vary", "Origin");
  }

  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );

  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type, X-User-Id, Authorization",
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

function requireUser(req, res, next) {
  const userId = req.get("X-User-Id")?.trim();

  if (!userId) {
    return res.status(401).json({
      error: "Debes iniciar sesión.",
    });
  }

  req.userId = userId;
  next();
}

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "API de TourLocal funcionando",
  });
});

app.use("/api/destinos", destinationsRouter);
app.use("/api/tours", destinationsRouter);

app.use("/api/horarios", schedulesRouter);
app.use("/api/guias", guidesRouter);

app.use("/api/guardados", requireUser, guardadosRouter);
app.use("/api/reservas", requireUser, reservationsRouter);
app.use("/api/users", usersRouter);

// Nueva API de calificaciones.
app.use("/api/calificaciones", requireUser, calificacionesRouter);

app.get("/api/atracciones-cercanas", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, description, rating, reviews, category, image FROM destinations WHERE id IN (4, 5, 6, 8) ORDER BY id ASC",
    );
    return res.json(rows);
  } catch (error) {
    console.error("Error al obtener atracciones cercanas:", error);
    return res
      .status(500)
      .json({ error: "No se pudieron obtener las atracciones cercanas" });
  }
});

app.get("/api/atracciones-cercanas/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "El id debe ser un número entero positivo",
    });
  }

  try {
    const { rows } = await pool.query(
      "SELECT id, title, description, rating, reviews, category, image FROM destinations WHERE id = $1 AND id IN (4, 5, 6, 8)",
      [id],
    );
    const atraccion = rows[0];

    if (!atraccion) {
      return res.status(404).json({
        error: "Atracción no encontrada",
      });
    }

    return res.json(atraccion);
  } catch (error) {
    console.error("Error al obtener atracción cercana:", error);
    return res.status(500).json({
      error: "No se pudo obtener la atracción",
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada",
  });
});

await initializeDatabase();

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API de TourLocal en http://localhost:${PORT}`);
});
