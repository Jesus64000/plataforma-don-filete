const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'f:\\Nazariego\\plataforma-don-filete\\server\\.env' });

async function migrate() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        await pool.query('ALTER TABLE orders ADD COLUMN exchange_rate DECIMAL(10, 2) DEFAULT 1.00');
        console.log('Added exchange_rate');
    } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') console.log('exchange_rate exists');
        else console.error(e);
    }

    try {
        await pool.query('ALTER TABLE orders ADD COLUMN total_ves DECIMAL(10, 2) DEFAULT 0.00');
        console.log('Added total_ves');
    } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') console.log('total_ves exists');
        else console.error(e);
    }
    
    pool.end();
}

migrate();
