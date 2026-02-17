const pool = require('./config/db');

async function init() {
    try {
        console.log('Creating store_config table...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS store_config (
                id INT PRIMARY KEY DEFAULT 1,
                is_open BOOLEAN DEFAULT TRUE,
                hero_title VARCHAR(255) DEFAULT 'La Mejor Carne de Cabimas',
                hero_subtitle VARCHAR(255) DEFAULT 'Cortes premium directo a tu parrilla',
                hero_image_url VARCHAR(255),
                whatsapp_number VARCHAR(20) DEFAULT '584121673807'
            );
        `);

        // Check if config exists
        const [rows] = await pool.query('SELECT * FROM store_config WHERE id = 1');
        if (rows.length === 0) {
            console.log('Inserting default config...');
            await pool.query(`
                INSERT INTO store_config (id, is_open, hero_title, hero_subtitle, whatsapp_number)
                VALUES (1, true, 'La Mejor Carne de Cabimas', 'Cortes premium directo a tu parrilla', '584121673807')
            `);
        } else {
            console.log('Config already exists.');
        }

        console.log('✅ store_config table set up successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error initializing config:', error);
        process.exit(1);
    }
}

init();