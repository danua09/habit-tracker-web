// Логирующее middleware.
// Выводит в консоль HTTP-метод, URL и время запроса, а также
// измеряет длительность обработки запроса (в миллисекундах).

function logger(req, res, next) {
  const start = Date.now();
  const time = new Date().toLocaleString('ru-RU');

  // Событие 'finish' наступает, когда ответ полностью отправлен клиенту.
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${time}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration} мс)`
    );
  });

  next(); // Передаём управление следующему middleware.
}

module.exports = logger;
