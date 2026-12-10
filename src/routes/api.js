const express = require('express');
const usersApiController = require('../controllers/api/usersApiController');
const productsApiController = require('../controllers/api/productsApiController');

const router = express.Router();

// Sprint 8 API Endpoints
router.get('/users', usersApiController.list);
router.get('/users/:id', usersApiController.detail);
router.get('/products', productsApiController.list);
router.get('/products/:id', productsApiController.detail);

module.exports = router;
