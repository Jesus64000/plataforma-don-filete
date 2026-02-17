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
            await pool.query("ALTER TABLE store_config ADD COLUMN address TEXT;");
        } catch (e) {}

        try {
            await pool.query("ALTER TABLE store_config ADD COLUMN store_phone VARCHAR(50);");
        } catch (e) {}

        try {
             await pool.query("ALTER TABLE store_config ADD COLUMN store_email VARCHAR(100);");
        } catch (e) {}

        try {
             await pool.query("ALTER TABLE store_config ADD COLUMN social_tiktok VARCHAR(255);");
        } catch (e) {}

        try {
            await pool.query("ALTER TABLE store_config ADD COLUMN hero_badge VARCHAR(255);");
        } catch (e) {}

        // New Customization Columns
        try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_subtitle_size VARCHAR(50) DEFAULT 'xl';"); } catch (e) {}
        try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_subtitle_color VARCHAR(50) DEFAULT '#9ca3af';"); } catch (e) {}
        try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_badge_size VARCHAR(50) DEFAULT 'sm';"); } catch (e) {}
        try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_badge_color VARCHAR(50) DEFAULT '#ff7043';"); } catch (e) {}
        
        try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_title_size VARCHAR(50) DEFAULT '3xl';"); } catch (e) {}
        try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_title_color VARCHAR(50) DEFAULT '#FFFFFF';"); } catch (e) {}
        try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_subtitle_size VARCHAR(50) DEFAULT 'lg';"); } catch (e) {}
        try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_subtitle_color VARCHAR(50) DEFAULT '#e5e7eb';"); } catch (e) {}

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

        // Map database columns to frontend expected props
        const config = {
            ...rows[0],
            store_address: rows[0].address, // Fix address mapping
        };

        res.json(config);
    } catch (error) {
        console.error("Error en getConfig:", error);
        res.status(500).json({ error: error.message });
    }
};

// 2. ACTUALIZAR CONFIGURACIÓN (Admin)
exports.updateConfig = async (req, res) => {
    // Asegurar columnas antes de update (Safety check)
    try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_subtitle_size VARCHAR(50) DEFAULT 'xl';"); } catch (e) {}
    try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_subtitle_color VARCHAR(50) DEFAULT '#9ca3af';"); } catch (e) {}
    try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_badge_size VARCHAR(50) DEFAULT 'sm';"); } catch (e) {}
    try { await pool.query("ALTER TABLE store_config ADD COLUMN hero_badge_color VARCHAR(50) DEFAULT '#ff7043';"); } catch (e) {}
    try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_title_size VARCHAR(50) DEFAULT '3xl';"); } catch (e) {}
    try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_title_color VARCHAR(50) DEFAULT '#FFFFFF';"); } catch (e) {}
    try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_subtitle_size VARCHAR(50) DEFAULT 'lg';"); } catch (e) {}
    try { await pool.query("ALTER TABLE store_config ADD COLUMN promo_subtitle_color VARCHAR(50) DEFAULT '#e5e7eb';"); } catch (e) {}

    // Recibimos todos los campos de texto
    const { 
        is_open, hero_title, hero_subtitle, hero_badge, hero_description, whatsapp_number, 
        promo_title, promo_subtitle, promo_category_id,
        // Nuevos campos de identidad
        hero_title_size, hero_title_color, 
        social_facebook, social_instagram, social_tiktok,
        store_address, store_phone, store_email
    } = req.body;
    
    // Procesar imágenes (Multer las pone en req.files)
    // req.files es un objeto: { hero_image: [file], promo_image: [file], logo: [file] }
    const heroFile = (req.files['hero_image'] && req.files['hero_image'][0]) || null;
    const promoFile = (req.files['promo_image'] && req.files['promo_image'][0]) || null;
    const logoFile = (req.files['logo'] && req.files['logo'][0]) || null;

    const hero_url = heroFile ? `http://localhost:3001/uploads/${heroFile.filename}` : undefined;
    const promo_url = promoFile ? `http://localhost:3001/uploads/${promoFile.filename}` : undefined;
    const logo_url = logoFile ? `http://localhost:3001/uploads/${logoFile.filename}` : undefined;

    try {
        // Construimos la query dinámica
        let query = `UPDATE store_config SET 
            is_open=?, hero_title=?, hero_subtitle=?, hero_badge=?, hero_description=?, whatsapp_number=?, 
            promo_title=?, promo_subtitle=?, promo_category_id=?,
            hero_title_size=?, hero_title_color=?, facebook_url=?, instagram_url=?, 
            address=?, store_phone=?, store_email=?, social_tiktok=?,
            hero_subtitle_size=?, hero_subtitle_color=?,
            hero_badge_size=?, hero_badge_color=?,
            promo_title_size=?, promo_title_color=?,
            promo_subtitle_size=?, promo_subtitle_color=?`;
        
        let params = [
            is_open, hero_title, hero_subtitle, hero_badge || null, hero_description || null, whatsapp_number, 
            promo_title, promo_subtitle, promo_category_id,
            hero_title_size || '5xl', hero_title_color || '#FFFFFF', 
            social_facebook, social_instagram, 
            store_address, store_phone, store_email, social_tiktok,

            // Params nuevos
            req.body.hero_subtitle_size || 'xl', req.body.hero_subtitle_color || '#9ca3af',
            req.body.hero_badge_size || 'sm', req.body.hero_badge_color || '#ff7043',
            req.body.promo_title_size || '3xl', req.body.promo_title_color || '#FFFFFF',
            req.body.promo_subtitle_size || 'lg', req.body.promo_subtitle_color || '#e5e7eb'
        ];

        if (hero_url) {
            query += ', hero_image_url=?';
            params.push(hero_url);
        }
        if (promo_url) {
            query += ', promo_image_url=?';
            params.push(promo_url);
        }
        if (logo_url) {
            query += ', logo_url=?';
            params.push(logo_url);
        }

        query += ' WHERE id=1';

        await pool.query(query, params);
        
        // Devolvemos la configuración actualizada
        const [updatedConfig] = await pool.query('SELECT * FROM store_config WHERE id=1');
        res.json({ message: 'Configuración actualizada 🏪', config: updatedConfig[0] });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
