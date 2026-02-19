const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authController = require('../controllers/authController');

// Rutas Públicas / Cliente
router.post('/', authController.protect, orderController.createOrder); // Proteger checkout
router.get('/mine', authController.protect, orderController.getMyOrders); // NUEVA RUTA -> /orders/mine

// Rutas Admin
router.get('/', authController.protect, orderController.getAllOrders); 
router.get('/:id/items', authController.protect, orderController.getOrderDetails); 
router.patch('/:id', authController.protect, orderController.updateStatus);

module.exports = router;
