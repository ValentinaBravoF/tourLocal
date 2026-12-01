import assert from "node:assert/strict";
import pool from "./src/db.js";
import {
  getDestinationById,
  getDestinations,
} from "./src/controllers/destinations.controller.js";

function mockResponse() {
  return {
    statusCode: 200,
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    },
  };
}

const originalQuery = pool.query.bind(pool);
const destinations = [
  { id: 1, title: "Letrero La Paz", category: "Parques", guide: null },
  { id: 2, title: "Tiwanaku", category: "Históricos", guide: { nombre: "Diego" } },
];

try {
  pool.query = async (sql, params = []) => {
    if (sql.includes("WHERE id = $1")) {
      return {
        rows: destinations.filter((destination) => destination.id === params[0]),
      };
    }
    if (sql.includes("FROM destinations")) {
      return { rows: destinations };
    }
    throw new Error(`Consulta no esperada en prueba: ${sql}`);
  };

  const allResponse = mockResponse();
  await getDestinations({ query: {} }, allResponse);
  assert.equal(allResponse.statusCode, 200);
  assert.equal(allResponse.data.length, 2);
  assert.deepEqual(allResponse.data[1].guide, { nombre: "Diego" });

  const categoryResponse = mockResponse();
  await getDestinations(
    { query: { categoria: "Historicos" } },
    categoryResponse,
  );
  assert.deepEqual(
    categoryResponse.data.map(({ id }) => id),
    [2],
  );

  const invalidCategoryResponse = mockResponse();
  await getDestinations(
    { query: { categoria: "No existe" } },
    invalidCategoryResponse,
  );
  assert.equal(invalidCategoryResponse.statusCode, 400);

  const foundResponse = mockResponse();
  await getDestinationById({ params: { id: "1" } }, foundResponse);
  assert.equal(foundResponse.statusCode, 200);
  assert.equal(foundResponse.data.title, "Letrero La Paz");

  const missingResponse = mockResponse();
  await getDestinationById({ params: { id: "99" } }, missingResponse);
  assert.equal(missingResponse.statusCode, 404);

  console.log("Pruebas de controladores PostgreSQL completadas correctamente");
} finally {
  pool.query = originalQuery;
  await pool.end();
}
