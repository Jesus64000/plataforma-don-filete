const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/', orderController.createOrder);          // Crear orden
router.get('/', orderController.getAllOrders);          // Obtener todas
router.get('/:id/items', orderController.getOrderDetails); // Items de una orden
router.patch('/:id', orderController.updateStatus);     // Actualizar estado

module.exports = router;
