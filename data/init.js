const fs = require('node:fs/promises');
const path = require('node:path');
const pool = require('./db');

async function main() {
  try {
    await pool.query(await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8'));
    console.log('Таблицы ПЗ2 подготовлены.');
  } catch (error) {
    console.error('Не удалось подготовить таблицы. Проверьте настройки PostgreSQL.', error.code || '');
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
