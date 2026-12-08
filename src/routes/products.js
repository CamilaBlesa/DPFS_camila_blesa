const express = require('express');
const productsController = require('../controllers/productsController');
const { uploadMovieCover } = require('../middlewares/uploadImageMiddleware');
const { productValidations } = require('../middlewares/validateProductsMiddleware');

const router = express.Router();

// 7 RESTful CRUD routes (con validaciones express-validator en POST y PUT)
router.get('/', productsController.index);
router.get('/create', productsController.create);
router.get('/:id', productsController.detail);
router.post('/', uploadMovieCover.single('image'), productValidations, productsController.store);
router.get('/:id/edit', productsController.edit);
router.put('/:id', uploadMovieCover.single('image'), productValidations, productsController.update);
router.delete('/:id', productsController.destroy);

module.exports = router;
