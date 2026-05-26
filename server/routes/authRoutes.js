const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Rutas Públicas
router.post('/register', authController.register); // Ojo: Luego protegeremos esta
router.post('/login', authController.login);
router.post('/google', authController.googleLogin);

// Rutas Protegidas
router.get('/me', authController.protect, (req, res) => {
    res.json({ message: "Si ves esto, estás logueado", user: req.user });
});

// Nueva ruta para cambiar contraseña
router.post('/change-password', authController.protect, authController.changePassword);

// Rutas de Recuperación
router.post('/forgot-password', authController.forgotPassword);
router.put('/reset-password/:token', authController.resetPassword);

// Rutas de Verificación de Correo
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/resend-verification', authController.resendVerification);

module.exports = router;
