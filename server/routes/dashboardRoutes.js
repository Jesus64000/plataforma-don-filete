const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authController = require('../controllers/authController');

// Solo el ADMIN/OWNER puede ver esto
router.get('/', authController.protect, dashboardController.getDashboardStats);

module.exports = router;