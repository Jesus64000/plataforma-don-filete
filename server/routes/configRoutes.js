const express = require('express');
const router = express.Router();
const configController = require('../controllers/configController');
const authController = require('../controllers/authController');
const upload = require('../middlewares/upload');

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
