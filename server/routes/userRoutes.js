const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Obtener solo clientes
router.get('/', userController.getAllUsers);

module.exports = router;
