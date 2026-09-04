// Маршруты приложения "Трекер привычек".

const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habitController');
const { requireAuth } = require('../middleware/auth');

// Главная страница - список привычек.
router.get('/', habitController.list);

// Форма добавления. Маршрут /add должен идти ДО /item/:id и /:id,
// иначе Express может воспринять "add" как параметр.
router.get('/add', habitController.addForm);

// Добавление новой привычки. Доступно только авторизованным
// пользователям - демонстрация middleware для конкретного маршрута.
router.post('/add', requireAuth, habitController.create);

// Детальная страница по идентификатору.
router.get('/item/:id', habitController.detail);

module.exports = router;
