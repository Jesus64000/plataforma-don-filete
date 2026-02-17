const pool = require('../config/db');

// 1. OBTENER CONFIGURACIÓN (Público)
exports.getConfig = async (req, res) => {
    try {
        // Asegurar que la tabla y el registro existen
        await pool.query(`
            CREATE TABLE IF NOT EXISTS store_config (
                id INT PRIMARY KEY DEFAULT 1,
                is_open BOOLEAN DEFAULT TRUE,
                hero_title VARCHAR(255) DEFAULT 'La Mejor Carne de Cabimas',
                hero_subtitle VARCHAR(255) DEFAULT 'Cortes premium directo a tu parrilla',
                hero_badge VARCHAR(255) DEFAULT 'Calidad Premium Garantizada',
                hero_description TEXT,
                hero_image_url VARCHAR(255),
                whatsapp_number VARCHAR(20) DEFAULT '584121673807'
            );
        `);

        // Intenta agregar la columna si no existe (Migración manual segura)
        try {
            await pool.query("ALTER TABLE store_config ADD COLUMN hero_description TEXT;");
        } catch (e) {}

        try {
            await pool.query("ALTER TABLE store_config ADD COLUMN hero_badge VARCHAR(255);");
        } catch (e) {}

        // Verificar si existe el registro con ID 1
        const [rows] = await pool.query('SELECT * FROM store_config WHERE id = 1');
        
        if (rows.length === 0) {
            // Si no existe, lo creamos
            const defaultConfig = {
                id: 1,
                is_open: 1,
                hero_title: 'La Mejor Carne de Cabimas',
                hero_subtitle: 'Cortes premium directo a tu parrilla',
                hero_badge: 'Calidad Premium Garantizada',
                hero_description: 'Seleccionamos lo mejor de la ganadería nacional para llevar a tu mesa sabor, terneza y frescura inigualable.',
                whatsapp_number: '584121673807'
            };
            
            await pool.query(`
                INSERT INTO store_config (id, is_open, hero_title, hero_subtitle, hero_badge, hero_description, whatsapp_number)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [defaultConfig.id, defaultConfig.is_open, defaultConfig.hero_title, defaultConfig.hero_subtitle, defaultConfig.hero_badge, defaultConfig.hero_description, defaultConfig.whatsapp_number]);
            
            return res.json(defaultConfig);
        }

        res.json(rows[0]);
    } catch (error) {
        console.error("Error en getConfig:", error);
        res.status(500).json({ error: error.message });
    }
};

// 2. ACTUALIZAR CONFIGURACIÓN (Admin)
exports.updateConfig = async (req, res) => {
    const { is_open, hero_title, hero_subtitle, hero_badge, hero_description, whatsapp_number } = req.body;
    
    // Si suben una nueva foto de portada
    const image_url = req.file ? `http://localhost:3001/uploads/${req.file.filename}` : undefined;

    try {
        let query = 'UPDATE store_config SET is_open=?, hero_title=?, hero_subtitle=?, hero_badge=?, hero_description=?, whatsapp_number=?';
        let params = [is_open, hero_title, hero_subtitle, hero_badge || null, hero_description || null, whatsapp_number];

        if (image_url) {
            query += ', hero_image_url=?';
            params.push(image_url);
        }

        query += ' WHERE id=1';

        await pool.query(query, params);

        res.json({ message: 'Tienda actualizada 🏪', newImageUrl: image_url });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
