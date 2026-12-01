import pool from "../db.js";
import { parseTourDateTime } from "../reservation-dates.js";

export async function getReservations(req, res) {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM reservations WHERE user_id = $1 ORDER BY id DESC",
      [req.userId],
    );
    return res.json(rows);
  } catch (error) {
    console.error("Error al obtener reservas:", error);
    return res.status(500).json({ error: "No se pudieron obtener las reservas" });
  }
}

export async function getReservationById(req, res) {
  const { id } = req.params;

  try {
    const { rows } = await pool.query(
      "SELECT * FROM reservations WHERE id = $1 AND user_id = $2",
      [id, req.userId],
    );
    const reservation = rows[0];

    if (!reservation) {
      return res.status(404).json({ error: "Reserva no encontrada" });
    }

    return res.json(reservation);
  } catch (error) {
    console.error("Error al obtener la reserva:", error);
    return res.status(500).json({ error: "No se pudo obtener la reserva" });
  }
}

export async function createReservation(req, res) {
  const { experiencia, fecha, horario, participantes, total } = req.body;
  const fechaTour = parseTourDateTime(fecha, horario);

  if (
    typeof experiencia !== "string" ||
    !experiencia.trim() ||
    typeof fecha !== "string" ||
    !fecha.trim() ||
    typeof horario !== "string" ||
    !horario.trim() ||
    !fechaTour ||
    !Number.isInteger(participantes) ||
    participantes < 1 ||
    typeof total !== "number" ||
    !Number.isFinite(total) ||
    total < 0
  ) {
    return res
      .status(400)
      .json({ error: "Los datos de la reserva no son válidos" });
  }

  if (fechaTour <= new Date()) {
    return res
      .status(400)
      .json({ error: "No puedes reservar un tour que ya comenzó" });
  }

  const codigo = "TL-" + Math.floor(Math.random() * 9000 + 1000);

  try {
    const { rows } = await pool.query(
      `INSERT INTO reservations (
        user_id, codigo, experiencia, fecha, horario, participantes, total
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        req.userId,
        codigo,
        experiencia,
        fecha,
        horario,
        participantes,
        total,
      ],
    );

    return res.status(201).json({
      id: rows[0].id,
      user_id: req.userId,
      codigo,
      experiencia,
      fecha,
      horario,
      participantes,
      total,
      estado: "confirmada",
    });
  } catch (error) {
    console.error("Error al guardar la reserva:", error);
    return res.status(500).json({ error: "Error al guardar la reserva" });
  }
}

export async function cancelReservation(req, res) {
  const { id } = req.params;

  try {
    const { rows } = await pool.query(
      "SELECT * FROM reservations WHERE id = $1 AND user_id = $2",
      [id, req.userId],
    );
    const reservation = rows[0];

    if (!reservation) {
      return res.status(404).json({ error: "Reserva no encontrada" });
    }

    if (reservation.estado === "cancelada") {
      return res.status(400).json({ error: "La reserva ya está cancelada" });
    }

    const fechaTour = parseTourDateTime(
      reservation.fecha,
      reservation.horario,
    );
    if (!fechaTour) {
      return res
        .status(400)
        .json({ error: "No se pudo validar la fecha y hora de la reserva" });
    }
    if (fechaTour <= new Date()) {
      return res
        .status(400)
        .json({ error: "No se puede cancelar un tour que ya comenzó" });
    }

    await pool.query(
      "UPDATE reservations SET estado = $1 WHERE id = $2 AND user_id = $3",
      ["cancelada", id, req.userId],
    );

    return res.json({ ...reservation, estado: "cancelada" });
  } catch (error) {
    console.error("Error al cancelar la reserva:", error);
    return res.status(500).json({ error: "No se pudo cancelar la reserva" });
  }
}
