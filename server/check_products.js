const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'f:\\Nazariego\\plataforma-don-filete\\server\\.env' });

async function checkProducts() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        const [products] = await pool.query('DESCRIBE products');
        console.log('Products Table:', products.map(c => c.Field).join(', '));
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
checkProducts();
