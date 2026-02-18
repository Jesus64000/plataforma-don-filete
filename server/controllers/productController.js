const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

// 1. OBTENER TODOS (Para el Admin y Cliente)
exports.getAllProducts = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products ORDER BY id DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. CREAR PRODUCTO (Con Imagen)
exports.createProduct = async (req, res) => {
    const { name, description, price, category_id, unit_type, is_featured, compare_price } = req.body;
    const image_url = req.file ? `http://localhost:3001/uploads/${req.file.filename}` : null;

    try {
        const [result] = await pool.query(
            'INSERT INTO products (name, description, price, category_id, unit_type, image_url, stock_status, is_featured, compare_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, description, price, category_id || 1, unit_type || 'KG', image_url, 'AVAILABLE', is_featured ? 1 : 0, compare_price || null]
        );
        res.status(201).json({ message: 'Producto creado 🥩', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. ACTUALIZAR PRODUCTO
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, description, price, category_id, unit_type, is_featured, compare_price } = req.body;
    
    try {
        // Log para depuración
        console.log(`Updating Product ID: ${id}. featured: ${is_featured}`);

        // Si suben foto nueva, necesitamos borrar la vieja primero
        let newImageUrl = null;
        if (req.file) {
            newImageUrl = `http://localhost:3001/uploads/${req.file.filename}`;
            
            // Buscar foto vieja para borrarla
            const [rows] = await pool.query('SELECT image_url FROM products WHERE id = ?', [id]);
            if (rows.length > 0 && rows[0].image_url) {
                const oldFileName = rows[0].image_url.split('/').pop();
                const oldPath = path.join(__dirname, '../uploads', oldFileName);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath); // Borrar archivo físico
            }
        }

        // Construir Query Dinámica (solo actualiza lo que enviamos)
        let query = 'UPDATE products SET name=?, description=?, price=?, category_id=?, unit_type=?, is_featured=?, compare_price=?';
        
        // CORRECCIÓN DOCTOR: Convertir explícitamente a número para evitar problemas con booleanos o strings "false"/"true"
        // Si viene "0", "", "false" o undefined -> será 0
        // Si viene "1", "true", "on" -> será 1
        const featuredValue = (is_featured == 1 || is_featured === 'true' || is_featured === true) ? 1 : 0;
        
        let params = [name, description, price, category_id, unit_type, featuredValue, compare_price || null];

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

// 4. ELIMINAR PRODUCTO
exports.deleteProduct = async (req, res) => {
    const { id } = req.params;
    try {
        // Borrar foto física primero
        const [rows] = await pool.query('SELECT image_url FROM products WHERE id = ?', [id]);
        if (rows.length > 0 && rows[0].image_url) {
            const fileName = rows[0].image_url.split('/').pop();
            const filePath = path.join(__dirname, '../uploads', fileName);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        await pool.query('DELETE FROM products WHERE id = ?', [id]);
        res.json({ message: 'Producto eliminado 🗑️' });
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