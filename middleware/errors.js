// Middleware обработки ошибок.

// Обработчик 404 - подключается ПОСЛЕ всех маршрутов.
// Если ни один маршрут не совпал, значит страница не найдена.
function notFound(req, res) {
  res.status(404).render('404', {
    title: 'Страница не найдена',
    url: req.originalUrl
  });
}

// Обработчик 500 - error-handling middleware с ЧЕТЫРЬМЯ параметрами.
// Express распознаёт такой обработчик именно по количеству аргументов.
function serverError(err, req, res, next) {
  console.error('Ошибка сервера:', err.stack); // Логируем ошибку в консоль.
  res.status(500).render('500', {
    title: 'Ошибка сервера',
    message: err.message
  });
}

module.exports = { notFound, serverError };
