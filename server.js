// Практическое занятие №1. Middleware и шаблонизаторы (EJS).
// Тема: платформа управления персональными целями и привычками (трекер привычек).
// Данные хранятся в массиве в памяти, без базы данных.

const express = require('express');
const path = require('path');

const logger = require('./middleware/logger');
const { auth } = require('./middleware/auth');
const { notFound, serverError } = require('./middleware/errors');
const habitRoutes = require('./routes/habits');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Настройка шаблонизатора EJS ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Глобальные middleware (порядок важен!) ---

// 1. Отдача статических файлов (CSS) - до маршрутов.
app.use(express.static(path.join(__dirname, 'public')));

// 2. Парсинг JSON-тела запроса (для API-запросов).
app.use(express.json());

// 3. Парсинг данных HTML-форм (application/x-www-form-urlencoded).
app.use(express.urlencoded({ extended: true }));

// 4. Логирование каждого запроса.
app.use(logger);

// 5. Собственный заголовок ответа для всех запросов.
app.use((req, res, next) => {
  res.setHeader('X-Powered-By', 'Habit-Tracker/1.0');
  next();
});

// 6. Имитация авторизации (?auth=1). Прокидывает req.user и res.locals.user.
app.use(auth);

// --- Маршруты ---

// Страница входа - показывается, когда доступ требует авторизации.
app.get('/login', (req, res) => {
  res.render('login', { title: 'Вход в систему' });
});

// Демонстрационный маршрут для проверки обработчика ошибок 500.
app.get('/crash', (req, res) => {
  throw new Error('Тестовая ошибка для проверки обработчика 500');
});

// Основные маршруты трекера привычек.
app.use('/', habitRoutes);

// --- Обработка ошибок (после всех маршрутов) ---
app.use(notFound);     // 404 - ни один маршрут не совпал.
app.use(serverError);  // 500 - обработчик с четырьмя параметрами.

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
