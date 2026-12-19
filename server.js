require('dotenv').config({ quiet: true });
const express = require('express');
const mountResources = require('./routes/resources');
const { notFound, handleError } = require('./middleware/errors');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8kb' }));
mountResources(app);
app.use(notFound);
app.use(handleError);

if (require.main === module) {
  const port = Number(process.env.PORT || 3002);
  app.listen(port, '127.0.0.1', () => console.log(`ПЗ2 доступна на http://127.0.0.1:${port}/api/v1/categories`));
}

module.exports = app;
