const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authController = require('../controllers/authController');
const historyController = require('../controllers/historyController');

// Rutas Públicas / Cliente
router.post('/', authController.protect, orderController.createOrder); // Proteger checkout
router.get('/mine', authController.protect, orderController.getMyOrders); // NUEVA RUTA -> /orders/mine

// Rutas Admin / Gestión
router.get('/', authController.protect, orderController.getAllOrders); 
router.get('/:id/items', authController.protect, orderController.getOrderDetails); 
router.get('/:id/history', authController.protect, historyController.getOrderHistory);
router.patch('/:id', authController.protect, orderController.updateStatus);
router.patch('/:id/claim', authController.protect, orderController.claimOrder);
router.patch('/:id/release', authController.protect, orderController.releaseOrder);

module.exports = router;
