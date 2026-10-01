const pool = require('../data/db');

async function list(req, res) {
  const category = req.query.category;

  let result;
  if (category) {
    result = await pool.query('SELECT * FROM habits WHERE category = $1 ORDER BY id', [category]);
  } else {
    result = await pool.query('SELECT * FROM habits ORDER BY id');
  }

  const catResult = await pool.query('SELECT DISTINCT category FROM habits ORDER BY category');
  const categories = catResult.rows.map((r) => r.category);

  res.render('index', {
    title: 'Мои привычки',
    habits: result.rows,
    categories,
    activeCategory: category || ''
  });
}

async function detail(req, res) {
  const id = parseInt(req.params.id, 10);
  const result = await pool.query('SELECT * FROM habits WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    return res.status(404).render('404', {
      title: 'Не найдено',
      url: req.originalUrl
    });
  }

  const habit = result.rows[0];
  const progress = Math.min(100, Math.round((habit.completed_days / habit.target_days) * 100));

  res.render('item', { title: habit.title, habit, progress });
}

function addForm(req, res) {
  res.render('add', { title: 'Добавить привычку', error: null, values: {} });
}

async function create(req, res) {
  const { title, description, category, frequency, targetDays, priority } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).render('add', {
      title: 'Добавить привычку',
      error: 'Название обязательно',
      values: req.body
    });
  }

  await pool.query(
    `INSERT INTO habits (title, description, category, frequency, target_days, priority)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [title.trim(), (description || '').trim(), category || 'Общее', frequency || 'daily', parseInt(targetDays, 10) || 30, priority || 'medium']
  );

  res.redirect('/');
}

async function remove(req, res) {
  const id = parseInt(req.params.id, 10);
  await pool.query('DELETE FROM habits WHERE id = $1', [id]);
  res.redirect('/');
}

module.exports = { list, detail, addForm, create, remove };
