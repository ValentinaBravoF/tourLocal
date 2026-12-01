import pool from "../db.js";

const VALID_CATEGORIES = [
  "Todos",
  "Populares",
  "Popular",
  "Históricos",
  "Historicos",
  "Parques",
  "Senderismo",
  "Museos",
  "Naturaleza",
];

function normalize(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function toDestination(row) {
  if (!row) return null;
  let guideObj = null;
  if (row.guide) {
    try {
      guideObj = typeof row.guide === "string" ? JSON.parse(row.guide) : row.guide;
    } catch {
      guideObj = null;
    }
  }
  return {
    ...row,
    guide: guideObj,
  };
}

export async function getDestinations(req, res) {
  const category =
    req.query.categoria || req.query.category || req.query.tipo || "Todos";
  const isValid = VALID_CATEGORIES.some(
    (cat) => normalize(cat) === normalize(category),
  );

  if (!isValid) {
    return res.status(400).json({ error: "Categoría no válida" });
  }

  try {
    const normalizedCategory = normalize(category);
    let result;

    if (normalizedCategory === "todos") {
      result = await pool.query("SELECT * FROM destinations ORDER BY id ASC");
    } else if (
      normalizedCategory === "populares" ||
      normalizedCategory === "popular"
    ) {
      result = await pool.query(
        "SELECT * FROM destinations WHERE rating >= 4.8 OR LOWER(category) = 'populares' ORDER BY rating DESC",
      );
    } else {
      result = await pool.query("SELECT * FROM destinations");
      result.rows = result.rows.filter(
        (row) => normalize(row.category) === normalizedCategory,
      );
    }

    return res.json(result.rows.map(toDestination));
  } catch (error) {
    console.error("Error al obtener destinos:", error);
    return res.status(500).json({ error: "Error al obtener destinos" });
  }
}

export async function getDestinationById(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res
      .status(400)
      .json({ error: "El id debe ser un número entero positivo" });
  }

  try {
    const { rows } = await pool.query(
      "SELECT * FROM destinations WHERE id = $1",
      [id],
    );
    const row = rows[0];

    if (!row) {
      return res.status(404).json({ error: "Destino no encontrado" });
    }

    return res.json(toDestination(row));
  } catch (error) {
    console.error("Error al obtener destino:", error);
    return res.status(500).json({ error: "No se pudo obtener el destino" });
  }
}
