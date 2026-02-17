// server/index.js
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();
const db = require('./config/db'); // Importamos la conexión
const authRoutes = require('./routes/authRoutes');

const app = express();

// Middlewares
app.use(cors()); // Permite peticiones del Frontend
app.use(express.json()); // Permite leer JSON en el body
app.use(morgan('dev')); // Logs de peticiones en consola

// HACER PÚBLICA LA CARPETA UPLOADS
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// RUTAS
app.use('/api/auth', authRoutes);
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/config', require('./routes/configRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// Ruta de Prueba
app.get('/', (req, res) => {
    res.send('API Don Filete funcionando 🥩');
});

// Ruta para probar la BD (Temporal)
app.get('/api/test-db', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM products');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Arrancar Servidor
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});