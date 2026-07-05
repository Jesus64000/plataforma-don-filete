const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

// 1. OBTENER TODOS (Para el Admin y Cliente)
exports.getAllProducts = async (req, res) => {
    try {
        const isAdmin = req.query.admin === 'true';
        
        let query = 'SELECT * FROM products WHERE is_deleted = 0';
        const params = [];

        // Si NO es admin, solo mostrar los activos (visibles)
        if (!isAdmin) {
            query += ' AND is_active = 1';
        }

        query += ' ORDER BY id DESC';

        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. CREAR PRODUCTO (Con Imagen)
exports.createProduct = async (req, res) => {
    const { name, description, price, category_id, is_featured, compare_price, is_active } = req.body;
    const unit_type = String(req.body.unit_type || req.body.unit || 'KG').toUpperCase();
    const image_url = req.file ? (req.file.filename.startsWith('http') ? req.file.filename : `/uploads/${req.file.filename}`) : null;

    try {
        // CORRECCIÓN DOCTOR: Asegurar que is_featured sea 0 si no se envía explícitamente "1"
        const featuredValue = (is_featured == 1 || is_featured === 'true' || is_featured === true) ? 1 : 0;
        const activeValue = (is_active === undefined || is_active == 1 || is_active === 'true' || is_active === true) ? 1 : 0; // activo por defecto si no se dice nada

        const [result] = await pool.query(
            'INSERT INTO products (name, description, price, category_id, unit_type, image_url, stock_status, is_active, is_featured, compare_price, is_deleted) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)',
            [name, description, price, category_id || 1, unit_type || 'KG', image_url, 'AVAILABLE', activeValue, featuredValue, compare_price || null]
        );
        res.status(201).json({ message: 'Producto creado 🥩', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. ACTUALIZAR PRODUCTO
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, description, price, category_id, is_featured, compare_price, is_active } = req.body;
    const unit_type = String(req.body.unit_type || req.body.unit || 'KG').toUpperCase();
    
    try {
        // Log para depuración
        console.log(`Updating Product ID: ${id}. featured: ${is_featured}`);

        // Si suben foto nueva, necesitamos borrar la vieja primero
        let newImageUrl = null;
        if (req.file) {
            newImageUrl = req.file.filename.startsWith('http') ? req.file.filename : `/uploads/${req.file.filename}`;
            
            // Buscar foto vieja para borrarla
            const [rows] = await pool.query('SELECT image_url FROM products WHERE id = ?', [id]);
            if (rows.length > 0 && rows[0].image_url) {
                const oldFileName = rows[0].image_url.split('/').pop();
                const oldPath = path.join(__dirname, '../uploads', oldFileName);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath); // Borrar archivo físico
            }
        }

        // Construir Query Dinámica
        let query = 'UPDATE products SET name=?, description=?, price=?, category_id=?, unit_type=?, is_featured=?, compare_price=?, is_active=?';
        
        // Convertir a 0 o 1 de forma segura
        const featuredValue = (is_featured == 1 || is_featured === 'true' || is_featured === true) ? 1 : 0;
        const activeValue = (is_active == 1 || is_active === 'true' || is_active === true) ? 1 : 0;
        
        let params = [name, description, price, category_id, unit_type, featuredValue, compare_price || null, activeValue];

        if (newImageUrl) {
            query += ', image_url=?';
            params.push(newImageUrl);
        }

        query += ' WHERE id=?';
        params.push(id);

        await pool.query(query, params);
        res.json({ message: 'Producto actualizado ✅' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

// 4. ELIMINAR PRODUCTO (Soft Delete)
exports.deleteProduct = async (req, res) => {
    const { id } = req.params;
    try {
        // En lugar de borrar físicamente, marcamos como eliminado
        await pool.query('UPDATE products SET is_deleted = 1 WHERE id = ?', [id]);
        res.json({ message: 'Producto eliminado correctamente 🗑️' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 5. CAMBIAR STOCK (Interruptor Rápido)
exports.toggleStock = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'AVAILABLE', 'LOW_STOCK', 'OUT_OF_STOCK'
    try {
        await pool.query('UPDATE products SET stock_status = ? WHERE id = ?', [status, id]);
        res.json({ message: 'Stock actualizado 📦' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};