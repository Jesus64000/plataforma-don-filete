const express = require('express');
const router = express.Router();
const configController = require('../controllers/configController');
const authController = require('../controllers/authController');
const multer = require('multer');
const path = require('path');

// Configuración de subida de imágenes
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, 'config_' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.get('/', configController.getConfig);

// AHORA ACEPTAMOS 3 CAMPOS DE ARCHIVOS: 'hero_image', 'promo_image', 'logo'
router.put('/', authController.protect, upload.fields([
    { name: 'hero_image', maxCount: 1 }, 
    { name: 'promo_image', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
]), configController.updateConfig);

// 🇻🇪 RUTAS DEL MOTOR BCV
router.post('/bcv/sync', authController.protect, configController.syncBcv);
router.put('/bcv', authController.protect, configController.updateBcvManual);

// ♻️ RESTABLECER A VALORES DE FÁBRICA
router.post('/reset', authController.protect, configController.resetConfigToDefault);

module.exports = router;
