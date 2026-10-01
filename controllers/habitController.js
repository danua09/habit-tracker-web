const { habits, getNextId } = require('../data/habits');

function list(req, res) {
  const category = req.query.category;
  const filtered = category
    ? habits.filter((h) => h.category === category)
    : habits;

  const categories = [...new Set(habits.map((h) => h.category))];

  res.render('index', {
    title: 'Мои привычки',
    habits: filtered,
    categories,
    activeCategory: category || ''
  });
}

function detail(req, res) {
  const id = parseInt(req.params.id, 10);
  const habit = habits.find((h) => h.id === id);

  if (!habit) {
    return res.status(404).render('404', {
      title: 'Не найдено',
      url: req.originalUrl
    });
  }

  const progress = Math.min(100, Math.round((habit.completedDays / habit.targetDays) * 100));

  res.render('item', { title: habit.title, habit, progress });
}

function addForm(req, res) {
  res.render('add', { title: 'Добавить привычку', error: null, values: {} });
}

function create(req, res) {
  const { title, description, category, frequency, targetDays, priority } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).render('add', {
      title: 'Добавить привычку',
      error: 'Название обязательно',
      values: req.body
    });
  }

  habits.push({
    id: getNextId(),
    title: title.trim(),
    description: (description || '').trim(),
    category: category || 'Общее',
    frequency: frequency || 'daily',
    targetDays: parseInt(targetDays, 10) || 30,
    completedDays: 0,
    priority: priority || 'medium',
    createdAt: new Date()
  });

  res.redirect('/');
}

function remove(req, res) {
  const id = parseInt(req.params.id, 10);
  const idx = habits.findIndex((h) => h.id === id);
  if (idx !== -1) habits.splice(idx, 1);
  res.redirect('/');
}

module.exports = { list, detail, addForm, create, remove };
