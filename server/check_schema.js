const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'f:\\Nazariego\\plataforma-don-filete\\server\\.env' });

async function checkSchema() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        const [orders] = await pool.query('DESCRIBE orders');
        console.log('Orders Table:', orders.map(c => c.Field).join(', '));
        
        const [items] = await pool.query('DESCRIBE order_items');
        console.log('Order Items Table:', items.map(c => c.Field).join(', '));
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
checkSchema();
