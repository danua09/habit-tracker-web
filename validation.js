const { ApiError } = require('./middleware/errors');

function invalid(message) {
  throw new ApiError(400, 'INVALID_DATA', message);
}

function id(value, field = 'id') {
  if (typeof value !== 'string' || !/^[1-9]\d{0,9}$/.test(value) || Number(value) > 2147483647) {
    invalid(`Поле ${field} должно быть целым положительным числом.`);
  }
  return Number(value);
}

function dateIsValid(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readValue(field, value, rule) {
  if (rule.integer) {
    if (!Number.isInteger(value) || value < 1 || value > (rule.upper || 2147483647)) {
      invalid(`Недопустимое целое число в поле ${field}.`);
    }
    return value;
  }
  if (rule.date) {
    if (!dateIsValid(value)) invalid(`Поле ${field} должно содержать дату в формате ГГГГ-ММ-ДД.`);
    return value;
  }
  if (typeof value !== 'string' || /[\u0000\uD800-\uDFFF]/u.test(value) || [...value].length > rule.max) {
    invalid(`Поле ${field} должно содержать не более ${rule.max} символов допустимого текста.`);
  }
  const normalized = value.trim();
  if (rule.required && !normalized) invalid(`Поле ${field} обязательно.`);
  return normalized;
}

function readBody(req, fields, partial) {
  if (!req.is('application/json')) {
    throw new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Укажите Content-Type: application/json.');
  }
  const source = req.body;
  if (!source || typeof source !== 'object' || Array.isArray(source)) invalid('Ожидается объект JSON.');
  for (const key of Object.keys(source)) {
    if (!Object.hasOwn(fields, key)) invalid(`Неизвестное поле: ${key}.`);
  }
  const result = {};
  for (const [field, rule] of Object.entries(fields)) {
    if (Object.hasOwn(source, field)) result[field] = readValue(field, source[field], rule);
    else if (!partial && rule.required) invalid(`Поле ${field} обязательно.`);
    else if (!partial) result[field] = rule.default;
  }
  if (partial && Object.keys(result).length === 0) invalid('Укажите хотя бы одно поле для изменения.');
  return result;
}

module.exports = { id, readBody };
