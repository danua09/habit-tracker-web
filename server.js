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

// 1. Статические файлы (CSS, картинки) — до маршрутов.
app.use(express.static(path.join(__dirname, 'public')));

// 2. Парсинг данных HTML-форм.
app.use(express.urlencoded({ extended: true }));

// 3. Логирование каждого запроса в консоль и файл.
app.use(logger);

// 4. Имитация авторизации (?auth=1).
app.use(auth);

// --- Маршруты ---

app.get('/login', (req, res) => {
  res.render('login', { title: 'Вход в систему' });
});

app.use('/', habitRoutes);

// --- Обработка ошибок (после всех маршрутов) ---
app.use(notFound);
app.use(serverError);

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
