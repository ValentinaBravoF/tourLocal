import pool from "../db.js";

export const getSchedules = async (req, res) => {
  try {
    const { status } = req.query;

    if (status !== undefined) {
      const { rows: statuses } = await pool.query(
        "SELECT DISTINCT status FROM schedules",
      );
      const validStatuses = statuses.map((schedule) => schedule.status);

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Estado no válido" });
      }

      const { rows } = await pool.query(
        "SELECT * FROM schedules WHERE status = $1 ORDER BY id",
        [status],
      );
      return res.json(rows);
    }

    const { rows } = await pool.query("SELECT * FROM schedules ORDER BY id");
    return res.json(rows);
  } catch (error) {
    console.error("Error al obtener horarios:", error);
    return res
      .status(500)
      .json({ error: "No se pudieron obtener los horarios" });
  }
};

export const getScheduleById = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res
      .status(400)
      .json({ error: "El id debe ser un número entero positivo" });
  }

  try {
    const { rows } = await pool.query(
      "SELECT * FROM schedules WHERE id = $1",
      [id],
    );
    const schedule = rows[0];

    if (!schedule) {
      return res.status(404).json({ error: "Horario no encontrado" });
    }

    return res.json(schedule);
  } catch (error) {
    console.error("Error al obtener horario:", error);
    return res.status(500).json({ error: "No se pudo obtener el horario" });
  }
};
