// Контроллер привычек. Содержит логику обработки маршрутов
// и рендеринг EJS-шаблонов с передачей данных из массива в памяти.

const { habits, getNextId } = require('../data/habits');

// GET / - главная страница со списком привычек.
// Поддерживает фильтрацию по категории через query-параметр ?category=.
function list(req, res) {
  let result = habits;
  const category = req.query.category;

  if (category) {
    result = habits.filter((h) => h.category === category);
  }

  // Список уникальных категорий для выпадающего фильтра.
  const categories = [...new Set(habits.map((h) => h.category))];

  res.render('index', {
    title: 'Мои привычки',
    habits: result,
    categories,
    activeCategory: category || ''
  });
}

// GET /item/:id - детальная страница одной привычки по идентификатору.
function detail(req, res, next) {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    // Некорректный ID - генерируем ошибку 500 через next(err).
    return next(new Error('Идентификатор привычки должен быть числом'));
  }

  const habit = habits.find((h) => h.id === id);

  if (!habit) {
    // Привычка не найдена - показываем страницу 404.
    return res.status(404).render('404', {
      title: 'Привычка не найдена',
      url: req.originalUrl
    });
  }

  // Процент выполнения цели для прогресс-бара.
  const progress = Math.min(
    100,
    Math.round((habit.completedDays / habit.targetDays) * 100)
  );

  res.render('item', { title: habit.title, habit, progress });
}

// GET /add - форма добавления новой привычки.
function addForm(req, res) {
  res.render('add', { title: 'Добавить привычку', error: null, values: {} });
}

// POST /add - добавление привычки в массив и редирект на главную.
function create(req, res) {
  const { title, description, category, frequency, targetDays, priority } = req.body;

  // Простая валидация обязательного поля.
  if (!title || title.trim() === '') {
    return res.status(400).render('add', {
      title: 'Добавить привычку',
      error: 'Поле "Название" обязательно для заполнения',
      values: req.body
    });
  }

  const habit = {
    id: getNextId(),
    title: title.trim(),
    description: (description || '').trim(),
    category: category || 'Общее',
    frequency: frequency || 'daily',
    targetDays: parseInt(targetDays, 10) || 30,
    completedDays: 0,
    priority: priority || 'medium',
    createdAt: new Date()
  };

  habits.push(habit);

  res.redirect('/');
}

function remove(req, res) {
  const id = parseInt(req.params.id, 10);
  const idx = habits.findIndex((h) => h.id === id);

  if (idx !== -1) {
    habits.splice(idx, 1);
  }

  res.redirect('/');
}

module.exports = { list, detail, addForm, create, remove };
