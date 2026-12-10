const express = require('express');
const mainController = require('../controllers/mainController');

const router = express.Router();

router.get('/', mainController.home);
router.get('/cart', mainController.cart);
router.post('/cart/add/:id', mainController.addToCart);
router.post('/cart/update/:key', mainController.updateCartQty);
router.post('/cart/remove/:key', mainController.removeFromCart);
router.post('/cart/coupon', mainController.applyCoupon);
router.post('/cart/checkout', mainController.checkout);

module.exports = router;
