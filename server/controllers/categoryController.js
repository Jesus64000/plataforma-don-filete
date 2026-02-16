const pool = require('../config/db');

// 1. OBTENER TODAS (Activas)
exports.getAllCategories = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. CREAR CATEGORÍA
exports.createCategory = async (req, res) => {
    const { name, icon } = req.body; // DOCTOR FIX: Aceptamos icon
    try {
        const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
        
        try {
            // Intentar guardar con icono
            await pool.query('INSERT INTO categories (name, slug, icon, is_active, display_order) VALUES (?, ?, ?, 1, 99)', [name, slug, icon || null]);
            res.status(201).json({ message: 'Categoría creada 📂' });
        } catch (dbError) {
             // Fallback si no existe columna 'icon'
            if (dbError.code === 'ER_BAD_FIELD_ERROR' || dbError.sqlMessage?.includes('Unknown column')) {
                await pool.query('INSERT INTO categories (name, slug, is_active, display_order) VALUES (?, ?, 1, 99)', [name, slug]);
                 res.status(201).json({ message: 'Categoría creada (Sin icono) 📂' });
            } else {
                throw dbError;
            }
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. EDITAR CATEGORÍA
exports.updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, icon } = req.body;
    try {
        try {
            await pool.query('UPDATE categories SET name = ?, icon = ? WHERE id = ?', [name, icon || null, id]);
            res.json({ message: 'Categoría actualizada ✏️' });
        } catch (dbError) {
             if (dbError.code === 'ER_BAD_FIELD_ERROR' || dbError.sqlMessage?.includes('Unknown column')) {
                await pool.query('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
                res.json({ message: 'Categoría actualizada (Sin icono) ✏️' });
            } else {
                throw dbError;
            }
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. ELIMINAR (Soft Delete)
exports.deleteCategory = async (req, res) => {
    const { id } = req.params;
    try {
        // No borramos físico, solo la desactivamos para no romper productos viejos
        await pool.query('UPDATE categories SET is_active = 0 WHERE id = ?', [id]);
        res.json({ message: 'Categoría eliminada 🗑️' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};