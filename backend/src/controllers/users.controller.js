import pool from "../db.js";

const USER_COLUMNS =
  'id, nombre, email, password, telefono, ciudad, fecha_registro AS "fechaRegistro", foto';

function withoutPassword(user) {
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function registerUser(req, res) {
  const { nombre, email, password, telefono, ciudad, fechaRegistro, foto } =
    req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (
        nombre, email, password, telefono, ciudad, fecha_registro, foto
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        nombre,
        email,
        password,
        telefono || "",
        ciudad || "",
        fechaRegistro || "",
        foto || "",
      ],
    );

    return res.status(201).json({
      id: rows[0].id,
      nombre,
      email,
      telefono,
      ciudad,
      fechaRegistro,
      foto: foto || "",
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }
    console.error("Error al registrar usuario:", error);
    return res.status(500).json({ error: "Error al registrar usuario" });
  }
}

export async function loginUser(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Faltan credenciales" });
  }

  try {
    const { rows } = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE email = $1 AND password = $2`,
      [email, password],
    );
    const user = rows[0];

    if (!user) {
      return res
        .status(401)
        .json({ error: "Correo o contraseña incorrectos" });
    }

    return res.json(withoutPassword(user));
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    return res.status(500).json({ error: "Error al iniciar sesión" });
  }
}

export async function updateProfile(req, res) {
  const { id, email, nombre, telefono, ciudad, foto } = req.body;
  const headerUserId = req.get("X-User-Id")?.trim();

  try {
    let user;

    if (id) {
      const { rows } = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
        [id],
      );
      user = rows[0];
    }
    if (!user && headerUserId && !isNaN(Number(headerUserId))) {
      const { rows } = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
        [Number(headerUserId)],
      );
      user = rows[0];
    }
    if (!user && email) {
      const { rows } = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users WHERE email = $1`,
        [email],
      );
      user = rows[0];
    }
    if (!user) {
      const { rows } = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users LIMIT 1`,
      );
      user = rows[0];
    }

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const updatedNombre = nombre !== undefined ? nombre : user.nombre;
    const updatedTelefono = telefono !== undefined ? telefono : user.telefono;
    const updatedCiudad = ciudad !== undefined ? ciudad : user.ciudad;
    const updatedFoto = foto !== undefined ? foto : user.foto;

    await pool.query(
      `UPDATE users
       SET nombre = $1, telefono = $2, ciudad = $3, foto = $4
       WHERE id = $5`,
      [updatedNombre, updatedTelefono, updatedCiudad, updatedFoto, user.id],
    );

    const { rows } = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [user.id],
    );
    return res.json(withoutPassword(rows[0]));
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    return res
      .status(500)
      .json({ error: "Error al actualizar perfil del usuario" });
  }
}

export async function getProfile(req, res) {
  const headerUserId = req.get("X-User-Id")?.trim();
  const email = req.query.email;

  try {
    let user;
    if (headerUserId && !isNaN(Number(headerUserId))) {
      const { rows } = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
        [Number(headerUserId)],
      );
      user = rows[0];
    }
    if (!user && email) {
      const { rows } = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users WHERE email = $1`,
        [email],
      );
      user = rows[0];
    }
    if (!user) {
      const { rows } = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users LIMIT 1`,
      );
      user = rows[0];
    }

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    return res.json(withoutPassword(user));
  } catch (error) {
    console.error("Error al obtener perfil:", error);
    return res.status(500).json({ error: "Error al obtener perfil del usuario" });
  }
}
