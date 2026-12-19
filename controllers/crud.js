const pool = require('../data/db');
const { ApiError } = require('../middleware/errors');
const { id, readBody } = require('../validation');

function found(result) {
  if (!result.rowCount) throw new ApiError(404, 'NOT_FOUND', 'Запись не найдена.');
  return result.rows[0];
}

function controller(table, { fields, columns, filter }) {
  async function list(req, res) {
    const values = [];
    let where = '';
    if (filter && req.query[filter] !== undefined) {
      values.push(id(req.query[filter], filter));
      where = `WHERE ${filter} = $1`;
    }
    const result = await pool.query(`SELECT ${columns} FROM ${table} ${where} ORDER BY id`, values);
    res.json(result.rows);
  }

  async function detail(req, res) {
    const result = await pool.query(`SELECT ${columns} FROM ${table} WHERE id = $1`, [id(req.params.id)]);
    res.json(found(result));
  }

  async function create(req, res) {
    const data = readBody(req, fields, false);
    const names = Object.keys(data);
    const placeholders = names.map((_, i) => '$' + (i + 1));
    const result = await pool.query(
      `INSERT INTO ${table} (${names.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING ${columns}`,
      Object.values(data)
    );
    const row = result.rows[0];
    res.location(`${req.baseUrl}/${row.id}`).status(201).json(row);
  }

  async function update(req, res, partial) {
    const recordId = id(req.params.id);
    const data = readBody(req, fields, partial);
    const assignments = Object.keys(data).map((field, i) => `${field} = $${i + 2}`);
    const result = await pool.query(
      `UPDATE ${table} SET ${assignments.join(', ')} WHERE id = $1 RETURNING ${columns}`,
      [recordId, ...Object.values(data)]
    );
    res.json(found(result));
  }

  async function patch(req, res) {
    await update(req, res, true);
  }

  async function remove(req, res) {
    const result = await pool.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [id(req.params.id)]);
    found(result);
    res.status(204).end();
  }

  return { list, detail, create, put: (req, res) => update(req, res, false), patch, remove };
}

module.exports = controller;
