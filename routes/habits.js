// Маршруты приложения "Трекер привычек".

const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habitController');

// Главная страница - список привычек.
router.get('/', habitController.list);

// Форма добавления. Маршрут /add должен идти ДО /item/:id,
// иначе Express может воспринять "add" как параметр.
router.get('/add', habitController.addForm);

// Добавление новой привычки (доступно всем пользователям).
router.post('/add', habitController.create);

// Детальная страница по идентификатору.
router.get('/item/:id', habitController.detail);

// Удаление привычки по идентификатору.
router.post('/item/:id/delete', habitController.remove);

module.exports = router;
