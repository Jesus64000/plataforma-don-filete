const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const upload = require('../middlewares/upload');

// RUTAS
router.get('/', productController.getAllProducts);
router.post('/', upload.single('image'), productController.createProduct); // 'image' es el nombre del campo del form
router.put('/:id', upload.single('image'), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);
router.patch('/:id/stock', productController.toggleStock);

module.exports = router;