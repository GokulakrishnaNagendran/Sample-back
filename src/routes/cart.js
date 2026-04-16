const express = require('express');
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All cart routes require auth

router.get('/',                 getCart);
router.post('/',                addToCart);
router.put('/:productId',       updateCartItem);
router.delete('/clear',         clearCart);
router.delete('/:productId',    removeFromCart);

module.exports = router;
