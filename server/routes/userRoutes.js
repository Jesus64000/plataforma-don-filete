const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');
const multer = require('multer');
const path = require('path');

// Configuración de Almacenamiento (Multer) para fotos de perfil
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Asegúrate de tener esta carpeta creada
    },
    filename: (req, file, cb) => {
        cb(null, 'avatar_' + Date.now() + path.extname(file.originalname));
    }
});

// Límite de 10MB
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } 
});

// Obtener solo clientes (Protegido solo ADMIN)
router.get('/', authController.protect, authController.adminOnly, userController.getAllUsers);

// --- RUTAS DE GESTIÓN DE EMPLEADOS (ADMIN) ---
router.get('/employees', authController.protect, authController.adminOnly, userController.getEmployees);
router.post('/employees', authController.protect, authController.adminOnly, userController.createEmployee);
router.put('/employees/:id', authController.protect, authController.adminOnly, userController.updateEmployee);
router.delete('/employees/:id', authController.protect, authController.adminOnly, userController.deleteEmployee);

// RUTAS DE PERFIL (Cualquier usuario logueado)
router.get('/profile', authController.protect, userController.getMyProfile);
router.put('/profile', authController.protect, userController.updateProfile);
router.patch('/profile/image', authController.protect, upload.single('image'), userController.uploadProfileImage);

// Obtener detalle completo de un usuario (ADMIN) - ¡Debe ir al final para evitar conflictos de rutas!
router.get('/:id', authController.protect, authController.adminOnly, userController.getUserDetails);

module.exports = router;

