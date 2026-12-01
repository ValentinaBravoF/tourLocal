import { Router } from "express";
import pool from "../db.js";
import destinations from "../data/destinations.js";

const router = Router();

function getDestination(id) {
  const destination = destinations.find((item) => item.id === id);
  if (!destination) return null;

  return {
    id: destination.id,
    nombre: destination.title,
    ubicacion: destination.location,
    calificacion: destination.rating,
    resenas: destination.reviews,
    imagen: destination.image,
  };
}

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT destination_id FROM saved_places WHERE user_id = $1 ORDER BY id",
      [req.userId],
    );
    const places = rows
      .map(({ destination_id: id }) => getDestination(id))
      .filter(Boolean);

    return res.json(places);
  } catch (error) {
    console.error("Error al obtener lugares guardados:", error);
    return res
      .status(500)
      .json({ error: "No se pudieron obtener los lugares guardados" });
  }
});

router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res
      .status(400)
      .json({ error: "El id debe ser un número entero positivo" });
  }

  try {
    const { rows } = await pool.query(
      "SELECT id FROM saved_places WHERE user_id = $1 AND destination_id = $2",
      [req.userId, id],
    );
    const place = rows[0] ? getDestination(id) : null;

    if (!place) {
      return res.status(404).json({ error: "Lugar guardado no encontrado" });
    }

    return res.json(place);
  } catch (error) {
    console.error("Error al obtener lugar guardado:", error);
    return res
      .status(500)
      .json({ error: "No se pudo obtener el lugar guardado" });
  }
});

router.post("/", async (req, res) => {
  const id = parseId(req.body?.id);
  if (id === null) {
    return res.status(400).json({ error: "Envía un id de destino válido" });
  }

  const place = getDestination(id);
  if (!place) {
    return res.status(404).json({ error: "Destino no encontrado" });
  }

  try {
    const { rowCount } = await pool.query(
      `INSERT INTO saved_places (user_id, destination_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, destination_id) DO NOTHING`,
      [req.userId, id],
    );
    return res.status(rowCount > 0 ? 201 : 200).json(place);
  } catch (error) {
    console.error("Error al guardar lugar:", error);
    return res.status(500).json({ error: "No se pudo guardar el lugar" });
  }
});

router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res
      .status(400)
      .json({ error: "El id debe ser un número entero positivo" });
  }

  try {
    const { rowCount } = await pool.query(
      "DELETE FROM saved_places WHERE user_id = $1 AND destination_id = $2",
      [req.userId, id],
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: "El lugar no está guardado" });
    }

    return res.json({ id, guardado: false });
  } catch (error) {
    console.error("Error al quitar lugar guardado:", error);
    return res.status(500).json({ error: "No se pudo quitar el lugar guardado" });
  }
});

export default router;
