const pool = require('../config/db');

// Obtener todas las categorías (para llenar el selector)
exports.getAllCategories = async (req, res) => {
    try {
        // Las ordenamos por tu campo 'display_order' para que salgan en orden (Res primero)
        const [rows] = await pool.query('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};