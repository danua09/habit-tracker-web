const express = require('express');
const resources = require('../resources');
const controller = require('../controllers/crud');

function mountResources(app) {
  for (const [name, definition] of Object.entries(resources)) {
    const router = express.Router();
    const actions = controller(name, definition);
    router.get('/', actions.list);
    router.get('/:id', actions.detail);
    router.post('/', actions.create);
    router.put('/:id', actions.put);
    router.patch('/:id', actions.patch);
    router.delete('/:id', actions.remove);
    app.use('/api/v1/' + name, router);
  }
}

module.exports = mountResources;
