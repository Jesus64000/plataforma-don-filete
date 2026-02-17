const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authController = require('../controllers/authController'); // Importamos Middleware de Protección

// Obtener solo clientes (Protegido solo ADMIN)
router.get('/', authController.protect, authController.adminOnly, userController.getAllUsers);

// RUTAS DE PERFIL (Cualquier usuario logueado)
router.get('/profile', authController.protect, userController.getMyProfile);
router.put('/profile', authController.protect, userController.updateProfile);

module.exports = router;

