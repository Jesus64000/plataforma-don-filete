const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Rutas Públicas
router.post('/register', authController.register); // Ojo: Luego protegeremos esta
router.post('/login', authController.login);

// Ruta de Prueba Protegida
router.get('/me', authController.protect, (req, res) => {
    res.json({ message: "Si ves esto, estás logueado", user: req.user });
});

module.exports = router;
