// Логирующее middleware.
// Записывает HTTP-метод, URL, время запроса и длительность обработки
// одновременно в консоль и в файл logs/access.log.

const fs = require('fs');
const path = require('path');

// Папка logs создаётся при первом запуске автоматически.
const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'access.log');

if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

// Поток записи: флаг 'a' - дозапись без затирания предыдущих строк.
const logStream = fs.createWriteStream(LOG_FILE, { flags: 'a' });

function logger(req, res, next) {
  const start = Date.now();
  const time = new Date().toLocaleString('ru-RU');

  // Событие 'finish' наступает, когда ответ полностью отправлен клиенту.
  res.on('finish', () => {
    const duration = Date.now() - start;
    const line = `[${time}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration} мс)\n`;
    console.log(line.trimEnd());  // Вывод в консоль.
    logStream.write(line);        // Запись в файл logs/access.log.
  });

  next(); // Передаём управление следующему middleware.
}

module.exports = logger;
