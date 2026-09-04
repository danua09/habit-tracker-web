// Middleware имитации авторизации.
// Проверяет наличие query-параметра ?auth=1.
//  - если параметр есть  -> пользователь считается авторизованным (Администратор);
//  - если параметра нет  -> в req.user записывается гость.
// Признак авторизации прокидывается в res.locals, чтобы быть доступным
// во всех EJS-шаблонах без явной передачи через res.render().

function auth(req, res, next) {
  if (req.query.auth === '1') {
    req.user = { name: 'Администратор', isAuthenticated: true };
  } else {
    req.user = { name: 'Гость', isAuthenticated: false };
  }

  // res.locals доступен внутри любого шаблона (в том числе в partials).
  res.locals.user = req.user;

  next();
}

// Middleware защиты отдельного маршрута.
// Если пользователь не авторизован - перенаправляем на страницу /login.
function requireAuth(req, res, next) {
  if (!req.user || !req.user.isAuthenticated) {
    return res.redirect('/login');
  }
  next();
}

module.exports = { auth, requireAuth };
