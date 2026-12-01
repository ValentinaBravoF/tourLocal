import pool from "../db.js";

export const getGuides = async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM guides ORDER BY id ASC");
    return res.json(rows);
  } catch (error) {
    console.error("Error al obtener guías:", error);
    return res.status(500).json({ error: "No se pudieron obtener los guías" });
  }
};

export const getGuideById = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res
      .status(400)
      .json({ error: "El id debe ser un número entero positivo" });
  }

  try {
    const { rows } = await pool.query(
      "SELECT * FROM guides WHERE id = $1",
      [id],
    );
    const guide = rows[0];

    if (!guide) {
      return res.status(404).json({ error: "Guía no encontrado" });
    }

    return res.json(guide);
  } catch (error) {
    console.error("Error al obtener el guía:", error);
    return res
      .status(500)
      .json({ error: "No se pudo obtener el perfil del guía" });
  }
};
