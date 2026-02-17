const express = require('express');
const router = express.Router();
const configController = require('../controllers/configController');
const multer = require('multer');
const path = require('path');

// Configuración de subida de imágenes (Igual que productos)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, 'hero_' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.get('/', configController.getConfig);
router.put('/', upload.single('image'), configController.updateConfig); // Recibe 'image' si cambian el banner

module.exports = router;
