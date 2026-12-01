import { Router } from "express";
import pool from "../db.js";

const router = Router();

router.post("/", async (req, res) => {
  const destinoId = Number(req.body?.destinoId);
  const estrellas = Number(req.body?.estrellas);
  const comentario = req.body?.comentario;

  if (!Number.isSafeInteger(destinoId) || destinoId <= 0) {
    return res.status(400).json({ error: "El destino no es válido." });
  }
  if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5) {
    return res
      .status(400)
      .json({ error: "Debes seleccionar entre 1 y 5 estrellas." });
  }
  if (
    typeof comentario !== "string" ||
    !comentario.trim() ||
    comentario.trim().length > 500
  ) {
    return res
      .status(400)
      .json({ error: "Escribe un comentario de hasta 500 caracteres." });
  }

  try {
    const { rows: destinations } = await pool.query(
      "SELECT id FROM destinations WHERE id = $1",
      [destinoId],
    );
    if (!destinations[0]) {
      return res.status(404).json({ error: "El destino no existe." });
    }

    const { rows } = await pool.query(
      `INSERT INTO experience_ratings
        (destination_id, user_id, stars, comment)
       VALUES ($1, $2, $3, $4)
       RETURNING id,
         destination_id AS "destinoId",
         stars AS estrellas,
         comment AS comentario,
         created_at AS fecha`,
      [destinoId, req.userId, estrellas, comentario.trim()],
    );

    return res.status(201).json({
      mensaje: "Calificación guardada correctamente.",
      calificacion: rows[0],
    });
  } catch (error) {
    console.error("Error al guardar calificación:", error);
    return res.status(500).json({ error: "No se pudo guardar la calificación." });
  }
});

router.get("/", async (req, res) => {
  const destinoId = Number(req.query.destinoId);
  if (!Number.isSafeInteger(destinoId) || destinoId <= 0) {
    return res.status(400).json({ error: "Indica un destino válido." });
  }

  try {
    const { rows } = await pool.query(
      `SELECT
        id,
        destination_id AS "destinoId",
        stars AS estrellas,
        comment AS comentario,
        created_at AS fecha
       FROM experience_ratings
       WHERE destination_id = $1
       ORDER BY id DESC`,
      [destinoId],
    );

    return res.json(rows);
  } catch (error) {
    console.error("Error al consultar calificaciones:", error);
    return res
      .status(500)
      .json({ error: "No se pudieron obtener las calificaciones." });
  }
});

export default router;
