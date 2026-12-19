const assert = require('node:assert/strict');
const { test } = require('node:test');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const app = require('../server');
const pool = require('../data/db');

test('18 маршрутов, ограничения БД и конфликтующие операции', async () => {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const created = [];
  async function send(method, path, body) {
    const headers = body === undefined ? {} : { 'Content-Type': 'application/json' };
    const response = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: response.status, data: response.status === 204 ? null : await response.json() };
  }
  async function expect(method, path, status, body) {
    const response = await send(method, path, body);
    assert.equal(response.status, status, JSON.stringify(response));
    return response.data;
  }
  async function create(path, body) {
    const row = await expect('POST', path, 201, body);
    created.unshift(path + '/' + row.id);
    return row.id;
  }
  try {
    const label = 'Test ' + randomUUID().slice(0, 24);
    const category = await create('/categories', { name: label, description: 'old' });
    const habit = await create('/habits', { category_id: category, title: 'Read', target_days: 10 });
    const row = { habit_id: habit, date: '2026-03-15', note: 'first' };
    const completion = await create('/completions', row);
    const entries = [
      ['categories', category, { name: label + '!' }, { description: 'new' }],
      ['habits', habit, { category_id: category, title: 'Read more', target_days: 20 }, { target_days: 25 }],
      ['completions', completion, { habit_id: habit, date: row.date }, { note: 'done' }]
    ];
    for (const [resource, record, replacement, patch] of entries) {
      assert.ok(Array.isArray(await expect('GET', '/' + resource, 200)));
      const path = '/' + resource + '/' + record;
      await expect('GET', path, 200);
      const put = await expect('PUT', path, 200, replacement);
      assert.equal(put.description ?? put.note, '');
      const updated = await expect('PATCH', path, 200, patch);
      assert.deepEqual(updated, { ...put, ...patch });
      await expect('PATCH', path, 400, {});
      await expect('PATCH', path, 400, { unknown: true });
    }
    await expect('POST', '/completions', 409, row);
    await expect('POST', '/completions', 400, { ...row, date: '2026-02-30' });
    await expect('GET', '/habits/' + '9'.repeat(20), 400);
    await expect('POST', '/categories', 400, { name: '   ' });
    await expect('POST', '/categories', 400, { name: 'а'.repeat(41) });
    await expect('POST', '/categories', 413, { name: 'a'.repeat(9000) });
    await expect('POST', '/categories', 415);
    await expect('PUT', '/habits/' + habit, 400, { title: 'Missing fields' });
    for (const [sql, values] of [
      ['INSERT INTO categories(name) VALUES($1)', ['x'.repeat(41)]],
      ['INSERT INTO habits(category_id,title,target_days) VALUES($1,$2,1)', [category, 'x'.repeat(61)]],
      ['INSERT INTO completions(habit_id,date,note) VALUES($1,$2,$3)', [habit, '2026-04-04', 'x'.repeat(201)]]
    ]) await assert.rejects(pool.query(sql, values), { code: '22001' });
    await expect('DELETE', '/categories/' + category, 409);
    await expect('DELETE', '/completions/' + completion, 204);
    const cascade = await create('/completions', row);
    await expect('DELETE', '/habits/' + habit, 204);
    await expect('GET', '/completions/' + cascade, 404);
    await expect('POST', '/completions', 404, row);
    await expect('PATCH', '/habits/' + habit, 404, { title: 'Too late' });
    await expect('DELETE', '/habits/' + habit, 404);
    await expect('DELETE', '/categories/' + category, 204);

    const otherCategory = await create('/categories', { name: label + ' race' });
    const otherHabit = await create('/habits', { category_id: otherCategory, title: 'Race', target_days: 5 });
    const [post, deletion] = await Promise.all([
      send('POST', '/completions', { habit_id: otherHabit, date: row.date }),
      send('DELETE', '/habits/' + otherHabit)
    ]);
    assert.ok([201, 404].includes(post.status));
    assert.equal(deletion.status, 204);
    assert.deepEqual(await expect('GET', '/completions?habit_id=' + otherHabit, 200), []);
  } finally {
    try {
      for (const path of created) await send('DELETE', path);
    } finally {
      await new Promise(resolve => server.close(resolve));
      await pool.end();
    }
  }
});
