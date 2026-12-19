class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function notFound(req, res, next) {
  next(new ApiError(404, 'ROUTE_NOT_FOUND', 'Маршрут не найден.'));
}

function handleError(err, req, res, next) {
  if (res.headersSent) return next(err);
  let problem = err instanceof ApiError ? err : null;
  if (err.type === 'entity.parse.failed') problem = new ApiError(400, 'INVALID_JSON', 'Проверьте синтаксис JSON.');
  if (err.type === 'entity.too.large') problem = new ApiError(413, 'BODY_TOO_LARGE', 'Тело запроса превышает 8 КБ.');
  if (err.status === 415) problem = new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Нужен JSON в кодировке UTF-8.');
  if (err.code === '23503') {
    problem = req.method === 'DELETE'
      ? new ApiError(409, 'CATEGORY_IN_USE', 'В категории остались привычки.')
      : new ApiError(404, 'PARENT_NOT_FOUND', 'Связанная категория или привычка не найдена.');
  }
  if (err.code === '23505') problem = new ApiError(409, 'DUPLICATE', 'Категория с таким именем или отметка на эту дату уже существует.');
  if (['22001', '22003', '22007', '22008', '23502', '23514'].includes(err.code)) {
    problem = new ApiError(400, 'INVALID_DATA', 'Значение не соответствует ограничениям базы данных.');
  }
  if (!problem) {
    console.error('Не удалось обработать запрос.', err.code || err.name);
    problem = new ApiError(500, 'INTERNAL_ERROR', 'Сервер не смог выполнить запрос. Повторите попытку позже.');
  }
  res.status(problem.status).json({ error: { code: problem.code, message: problem.message } });
}

module.exports = { ApiError, notFound, handleError };
